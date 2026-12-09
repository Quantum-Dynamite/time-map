// The Time Map form: three short steps, built for a phone. Runs in the browser.
//   1. the business   2. pick up to eight tasks   3. a few taps on each task
// When the owner finishes, the answers are handed over in the shape render.js draws.

import { MENU_VERSION, MAX_TASKS, groups, tasks, taskById, taskQuestions, businessKinds, fteQuestion } from './menu.js';
import { RULES_VERSION } from './rules.js';

const DRAFT_KEY = 'time-map-draft-v1';

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const keyOf = (picked) => picked.menuId ?? `typed:${picked.name}`;
const nameOf = (picked) => (picked.menuId ? taskById[picked.menuId].name : picked.name);

/** A business of one person has nobody else to do the work, so "who" is not asked. */
export const questionsFor = (state) => (Number(state.fte) <= 1 ? taskQuestions.filter((q) => q.key !== 'who') : taskQuestions);

export const isAnswered = (state, picked) => {
  const answers = state.answers[keyOf(picked)] ?? {};
  return questionsFor(state).every((q) => answers[q.key]);
};

export const emptyState = () => ({ step: 'business', kind: '', fte: '', picked: [], answers: {}, taskIndex: 0 });

/** The finished answers, in the shape the map is drawn from and (later) saved in. */
export function buildMap(state, { tag = null, today = new Date() } = {}) {
  const solo = Number(state.fte) <= 1;
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return {
    menuVersion: MENU_VERSION,
    rulesVersion: RULES_VERSION,
    kind: state.kind,
    fte: Number(state.fte),
    label: state.kind,
    tag,
    createdAt: date,
    tasks: state.picked.map((picked) => {
      const answers = state.answers[keyOf(picked)];
      return {
        ...(picked.menuId ? { menuId: picked.menuId } : { name: picked.name }),
        who: solo ? 'me' : answers.who,
        hours: answers.hours,
        sameWay: answers.sameWay,
        mistake: answers.mistake,
        waiting: answers.waiting,
      };
    }),
  };
}

function loadDraft() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    if (saved && Array.isArray(saved.picked)) {
      // Drop anything that no longer matches the menu.
      saved.picked = saved.picked.filter((p) => (p.menuId ? taskById[p.menuId] : p.name)).slice(0, MAX_TASKS);
      return { ...emptyState(), ...saved };
    }
  } catch {
    // Private windows and blocked storage: start fresh.
  }
  return emptyState();
}

function saveDraft(state) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {
    // Not being able to keep a draft should never stop the form.
  }
}

const progress = (step, label) => `
  <div class="tmf-progress">
    <p>${esc(label)}</p>
    <div class="tmf-progress-track" aria-hidden="true"><span style="width:${(step / 3) * 100}%"></span></div>
  </div>`;

const chips = (name, choices, current) =>
  choices
    .map((choice) => {
      const value = choice.id ?? choice;
      const label = choice.label ?? choice;
      return `
        <label class="tmf-chip">
          <input type="radio" name="${esc(name)}" value="${esc(value)}" ${current === value ? 'checked' : ''} />
          <span>${esc(label)}</span>
        </label>`;
    })
    .join('');

function businessStep(state) {
  return `
    ${progress(1, 'Step 1 of 3')}
    <h1>Where do your hours go?</h1>
    <p class="tmf-lede">Tell us about the jobs that come round again and again in your business. You get back a one page map of where the time goes and which jobs a tool could take on. It takes about four minutes.</p>

    <fieldset class="tmf-q">
      <legend>What kind of business is it?</legend>
      <div class="tmf-chips">${chips('kind', businessKinds, state.kind)}</div>
    </fieldset>

    <div class="tmf-q">
      <label class="tmf-label" for="tmf-fte">${esc(fteQuestion.question)}</label>
      <p class="tmf-hint">${esc(fteQuestion.hint)}</p>
      <div class="tmf-stepper">
        <button type="button" data-fte-step="-1" aria-label="One fewer">&minus;</button>
        <input id="tmf-fte" name="fte" type="number" inputmode="decimal" min="${fteQuestion.min}" max="${fteQuestion.max}" step="0.5" value="${esc(state.fte)}" placeholder="0" />
        <button type="button" data-fte-step="1" aria-label="One more">+</button>
      </div>
    </div>

    <p class="tmf-privacy">No login, and nothing connects to your software. We save your answers so you can come back to your map, and so we can learn which jobs come up across businesses.</p>

    <div class="tmf-actions">
      <button type="button" class="btn btn-primary" data-go="pick">Next: pick your tasks</button>
    </div>`;
}

function pickStep(state) {
  const pickedIds = new Set(state.picked.filter((p) => p.menuId).map((p) => p.menuId));
  const full = state.picked.length >= MAX_TASKS;

  const groupHtml = groups
    .map((group) => {
      const items = tasks
        .filter((task) => task.group === group.id)
        .map(
          (task) => `
          <label class="tmf-pick">
            <input type="checkbox" name="task" value="${task.id}" ${pickedIds.has(task.id) ? 'checked' : ''} ${!pickedIds.has(task.id) && full ? 'disabled' : ''} />
            <span class="tmf-pick-body">
              <strong>${esc(task.name)}</strong>
              <span>${esc(task.example)}</span>
            </span>
          </label>`,
        )
        .join('');
      return `<fieldset class="tmf-group"><legend>${esc(group.name)}</legend>${items}</fieldset>`;
    })
    .join('');

  return `
    ${progress(2, 'Step 2 of 3')}
    <h1>Which of these take up time?</h1>
    <p class="tmf-lede">Pick up to eight. Go for the ones that take the most time, or wear you down the most.</p>

    ${groupHtml}

    <div class="tmf-q tmf-own">
      <label class="tmf-label" for="tmf-own">Something that is not on the list?</label>
      <div class="tmf-own-row">
        <input id="tmf-own" type="text" maxlength="80" autocomplete="off" placeholder="Type it in your own words" />
        <button type="button" class="btn btn-outline" data-add-own>Add</button>
      </div>
      <ul class="tmf-own-list" data-own-list></ul>
    </div>

    <div class="tmf-bar">
      <p data-count></p>
      <div class="tmf-actions">
        <button type="button" class="btn btn-outline" data-go="business">Back</button>
        <button type="button" class="btn btn-primary" data-go="tasks">Next</button>
      </div>
    </div>`;
}

function taskStep(state) {
  const picked = state.picked[state.taskIndex];
  const menuTask = picked.menuId ? taskById[picked.menuId] : null;
  const answers = state.answers[keyOf(picked)] ?? {};
  const last = state.taskIndex === state.picked.length - 1;

  const questions = questionsFor(state)
    .map(
      (q) => `
      <fieldset class="tmf-q">
        <legend>${esc(q.question)}</legend>
        <div class="tmf-chips">${chips(q.key, q.choices, answers[q.key])}</div>
      </fieldset>`,
    )
    .join('');

  return `
    ${progress(3, `Step 3 of 3: task ${state.taskIndex + 1} of ${state.picked.length}`)}
    <h1>${esc(nameOf(picked))}</h1>
    ${menuTask ? `<p class="tmf-lede">${esc(menuTask.example)}</p>` : ''}

    ${questions}

    <p class="tmf-hint" data-missing hidden>Answer each question to go on. A best guess is fine.</p>
    <div class="tmf-actions">
      <button type="button" class="btn btn-outline" data-task-back>Back</button>
      <button type="button" class="btn btn-primary" data-task-next>${last ? 'Show my map' : 'Next task'}</button>
    </div>`;
}

/**
 * @param root     the element to draw the form into
 * @param options  { tag, onDone(map) }
 * @returns { edit() } to come back to the form from the map
 */
export function mountTimeMapForm(root, options = {}) {
  let state = loadDraft();

  const draw = (scroll = true) => {
    const html = state.step === 'pick' ? pickStep(state) : state.step === 'tasks' ? taskStep(state) : businessStep(state);
    root.innerHTML = `<form class="tmf" novalidate>${html}</form>`;
    if (state.step === 'business') syncBusiness();
    if (state.step === 'pick') syncPick();
    saveDraft(state);
    if (scroll) window.scrollTo({ top: 0 });
  };

  const businessReady = () => Boolean(state.kind) && Number(state.fte) >= fteQuestion.min;

  const syncBusiness = () => {
    root.querySelector('[data-go="pick"]').disabled = !businessReady();
  };

  const syncPick = () => {
    const count = state.picked.length;
    const full = count >= MAX_TASKS;
    root.querySelector('[data-count]').textContent = full ? `${count} of ${MAX_TASKS} picked. That is the most one map holds.` : `${count} of ${MAX_TASKS} picked`;
    root.querySelector('[data-go="tasks"]').disabled = count === 0;
    root.querySelectorAll('input[name="task"]').forEach((box) => (box.disabled = full && !box.checked));
    root.querySelector('#tmf-own').disabled = full;
    root.querySelector('[data-add-own]').disabled = full;
    root.querySelector('[data-own-list]').innerHTML = state.picked
      .filter((p) => !p.menuId)
      .map((p) => `<li><span>${esc(p.name)}</span><button type="button" data-remove-own="${esc(p.name)}" aria-label="Remove ${esc(p.name)}">Remove</button></li>`)
      .join('');
    saveDraft(state);
  };

  const addOwn = () => {
    const input = root.querySelector('#tmf-own');
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!name || state.picked.length >= MAX_TASKS) return;
    if (!state.picked.some((p) => nameOf(p).toLowerCase() === name.toLowerCase())) state.picked.push({ name });
    input.value = '';
    syncPick();
    input.focus();
  };

  const go = (step) => {
    if (step === 'pick' && !businessReady()) return;
    if (step === 'tasks') {
      if (!state.picked.length) return;
      // Start at the first task that still needs answers.
      const firstOpen = state.picked.findIndex((p) => !isAnswered(state, p));
      state.taskIndex = firstOpen === -1 ? 0 : firstOpen;
    }
    state.step = step;
    draw();
  };

  root.addEventListener('submit', (event) => event.preventDefault());

  root.addEventListener('change', (event) => {
    const input = event.target;
    if (state.step === 'business' && input.name === 'kind') {
      state.kind = input.value;
      syncBusiness();
    } else if (state.step === 'pick' && input.name === 'task') {
      state.picked = input.checked
        ? [...state.picked, { menuId: input.value }].slice(0, MAX_TASKS)
        : state.picked.filter((p) => p.menuId !== input.value);
      syncPick();
    } else if (state.step === 'tasks' && input.type === 'radio') {
      const key = keyOf(state.picked[state.taskIndex]);
      state.answers[key] = { ...state.answers[key], [input.name]: input.value };
      root.querySelector('[data-missing]').hidden = true;
    }
    saveDraft(state);
  });

  root.addEventListener('input', (event) => {
    if (event.target.name === 'fte') {
      state.fte = event.target.value;
      syncBusiness();
      saveDraft(state);
    }
  });

  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') return;
    event.preventDefault();
    if (event.target.id === 'tmf-own') addOwn();
  });

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.fteStep) {
      const current = Number(state.fte) || 0;
      const next = Math.min(fteQuestion.max, Math.max(fteQuestion.min, Math.round(current + Number(button.dataset.fteStep))));
      state.fte = String(next);
      root.querySelector('#tmf-fte').value = state.fte;
      syncBusiness();
      saveDraft(state);
    } else if (button.dataset.go) {
      go(button.dataset.go);
    } else if ('addOwn' in button.dataset) {
      addOwn();
    } else if (button.dataset.removeOwn) {
      state.picked = state.picked.filter((p) => p.menuId || p.name !== button.dataset.removeOwn);
      syncPick();
    } else if ('taskBack' in button.dataset) {
      if (state.taskIndex === 0) go('pick');
      else {
        state.taskIndex -= 1;
        draw();
      }
    } else if ('taskNext' in button.dataset) {
      if (!isAnswered(state, state.picked[state.taskIndex])) {
        const missing = root.querySelector('[data-missing]');
        missing.hidden = false;
        missing.scrollIntoView({ block: 'center' });
        return;
      }
      if (state.taskIndex < state.picked.length - 1) {
        state.taskIndex += 1;
        draw();
      } else {
        saveDraft(state);
        options.onDone?.(buildMap(state, { tag: options.tag ?? null }));
      }
    }
  });

  draw(false);

  return {
    /** Come back from the map to change answers, starting at the task list. */
    edit() {
      state.step = 'pick';
      draw();
    },
  };
}
