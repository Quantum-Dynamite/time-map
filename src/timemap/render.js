// Draws a Time Map (and its report) into the page from saved answers.
// Runs in the browser. Everything shown is worked out by rules.js.

import { summarize, DEFAULT_RATES, RATE_LIMITS, WEEKS_PER_YEAR, HOURS_PER_WORKING_WEEK } from './rules.js';
import { verdicts, whoLabels, reasonFor, reportFor } from './wording.js';

const VERDICT_ORDER = ['handoff', 'draft', 'keep'];

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const money = (amount) => {
  const step = amount >= 1000 ? 100 : 10;
  return '$' + new Intl.NumberFormat('en-US').format(Math.round(amount / step) * step);
};
const plural = (count, word) => `${number.format(count)} ${word}${count === 1 ? '' : 's'}`;
const hoursAWeek = (h) => (h < 1 ? 'under an hour a week' : `about ${plural(h, 'hour')} a week`);
const wholeWeeks = (weeks) => (weeks > 0 && weeks < 1 ? 'less than 1' : String(Math.round(weeks)));
const countWord = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
const joinNames = (names) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

const FLAG_ICON =
  '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 1.5h8M4 14.5h8M5 1.5v2.6c0 1 .5 1.9 1.3 2.5L8 8l1.7-1.4c.8-.6 1.3-1.5 1.3-2.5V1.5M5 14.5v-2.6c0-1 .5-1.9 1.3-2.5L8 8l1.7 1.4c.8.6 1.3 1.5 1.3 2.5v2.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function verdictChip(verdict) {
  return `<span class="tm-chip"><span class="tm-swatch tm-${verdict}"></span>${esc(verdicts[verdict].label)}</span>`;
}

function slider(key, label, value) {
  const limits = RATE_LIMITS[key];
  return `
    <label class="tm-rate">
      <span class="tm-rate-label">${esc(label)}</span>
      <span class="tm-rate-value"><output data-rate-out="${key}">$${value}</output> an hour</span>
      <input type="range" data-rate="${key}" min="${limits.min}" max="${limits.max}" step="${limits.step}" value="${value}" />
    </label>`;
}

function heroHtml(summary) {
  if (!summary.suitedCount) {
    return `
      <h1 class="tm-headline tm-headline-plain">Most of what you listed is people work.</h1>
      <p class="tm-dollars">None of these tasks looks like an easy one to hand to a tool. That is useful to know too.</p>`;
  }
  const weeks = wholeWeeks(summary.suitedWeeksPerYear);
  const solo = summary.fte !== null && summary.fte <= 1;
  const team = summary.suitedIncludesTeam && !solo;
  const percent = summary.suitedShare === null ? null : summary.suitedShare < 0.01 ? 'less than 1%' : `${Math.round(summary.suitedShare * 100)}%`;
  const share = percent ? `That is up to <strong>${percent}</strong> of ${solo ? 'your' : 'your team’s'} working hours. ` : '';
  return `
    <h1 class="tm-headline">
      <span class="tm-upto">Up to</span>
      <span class="tm-figure"><span class="tm-figure-num">${weeks}</span> working week${weeks === '1' ? '' : 's'}</span>
      <span class="tm-rest">a year${team ? ', across your team,' : ''} go into work that could come off your plate.</span>
    </h1>
    <p class="tm-dollars">${share}At your rates, ${share ? 'it' : 'that'} is up to <strong data-fig="suitedCost"></strong> a year.</p>`;
}

function mapHtml(map, summary, rates) {
  const { rows } = summary;
  const date = new Date(`${map.createdAt}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // The map itself: one bar per task on a shared scale, grouped by verdict.
  const longest = Math.max(...rows.map((row) => row.hoursPerWeek));
  const present = VERDICT_ORDER.filter((v) => summary.byVerdict[v].count);
  const groupHours = (v) => `${plural(summary.byVerdict[v].hoursPerWeek, 'hour')} a week`;

  const split = present
    .map((v) => `<span class="tm-split-seg tm-${v}" style="flex-grow:${summary.byVerdict[v].hoursPerWeek}"></span>`)
    .join('');
  const splitLabel = present.map((v) => `${verdicts[v].label}: ${groupHours(v)}`).join('. ');

  const groups = present
    .map((v) => {
      const tasks = rows
        .filter((row) => row.verdict === v)
        .map(
          (row) => `
          <li class="tm-task">
            <span class="tm-num tm-${v}">${row.number}</span>
            <p class="tm-task-name">${esc(row.name)}</p>
            <span class="tm-track"><span class="tm-fill tm-${v}" style="width:${(row.hoursPerWeek / longest) * 100}%"></span></span>
            <span class="tm-task-hours">${number.format(row.hoursPerWeek)} hrs</span>
            <div class="tm-task-notes">
              <p>${esc(whoLabels[row.who])}. ${esc(reasonFor(row))}</p>
              ${row.flagged ? `<p class="tm-task-flag">${FLAG_ICON} Often waits or gets redone. Worth a closer look.</p>` : ''}
            </div>
          </li>`,
        )
        .join('');
      return `
        <div class="tm-group">
          <p class="tm-group-title">
            <span class="tm-swatch tm-${v}"></span>
            <strong>${esc(verdicts[v].label)}</strong>
            <span>${groupHours(v)}</span>
          </p>
          <p class="tm-group-blurb">${esc(verdicts[v].blurb)}</p>
          <ol class="tm-tasklist">${tasks}</ol>
        </div>`;
    })
    .join('');

  const sum = `${number.format(summary.suitedHoursPerWeek)} hours a week × ${WEEKS_PER_YEAR} weeks ÷ ${HOURS_PER_WORKING_WEEK} hours in a working week`;

  return `
    <header class="tm-head">
      <a class="tm-brand" href="/">
        <img src="/logo-mark-small.svg" alt="" width="40" height="40" />
        <span>Quantum Dynamite</span>
      </a>
      <p class="tm-meta"><strong>Time Map</strong> ${esc(map.label ?? map.kind ?? 'Your business')}, ${esc(date)}</p>
    </header>

    <section class="tm-hero">
      ${heroHtml(summary)}
      <div class="tm-rates">
        ${slider('owner', 'An hour of your time', rates.owner)}
        ${slider('team', 'An hour of your team’s time', rates.team)}
      </div>
      ${
        summary.suitedCount
          ? `<p class="tm-fine">This is your own estimate of the time now spent on the ${countWord(summary.suitedCount)} tasks marked
             “${esc(verdicts.handoff.label.toLowerCase())}” or “${esc(verdicts.draft.label)}”. It shows where the time is. It is not a
             promise of what comes back. The sum: ${sum}.${
               summary.suitedShare === null
                 ? ''
                 : ` The percentage counts ${summary.fte === 1 ? 'one full-time person' : `${countWord(summary.fte)} full-time people`} at ${HOURS_PER_WORKING_WEEK} hours a week.`
             }</p>`
          : ''
      }
    </section>

    <section class="tm-plan">
      <div class="tm-section-head">
        <h2>Where the week goes</h2>
        <p>${plural(summary.totalHoursPerWeek, 'hour')} a week across ${countWord(rows.length)} tasks. The longer the bar, the more hours it takes.</p>
      </div>
      <div class="tm-split" role="img" aria-label="${esc(splitLabel)}">${split}</div>
      ${groups}
    </section>

    <section class="tm-totals">
      <div class="tm-stat">
        <p class="tm-stat-label">Of which, your own time</p>
        <p class="tm-stat-value">${number.format(summary.ownerHoursPerWeek)} <span>hours a week</span></p>
      </div>
      <div class="tm-stat">
        <p class="tm-stat-label">All ${countWord(rows.length)} tasks together</p>
        <p class="tm-stat-value">${number.format(summary.totalHoursPerYear)} <span>hours a year</span></p>
      </div>
      <div class="tm-stat">
        <p class="tm-stat-label">What all of that time costs</p>
        <p class="tm-stat-value"><span data-fig="totalCost" class="tm-stat-fig"></span> <span>a year</span></p>
      </div>
    </section>`;
}

function reportHtml(summary) {
  const { rows, startHere, flagged } = summary;

  const starts = startHere
    .map((row) => {
      const words = reportFor(row);
      return `
      <li class="tm-start">
        <p class="tm-start-name">${esc(row.name)}</p>
        <p class="tm-start-meta">${verdictChip(row.verdict)} <span>${hoursAWeek(row.hoursPerWeek)}, <span data-cost="${row.number}"></span> a year</span></p>
        <p>${esc(words.handoff)}</p>
      </li>`;
    })
    .join('');

  const first = startHere[0];
  const tryThis = first
    ? `
    <section class="tm-try">
      <h3>One thing to try this week</h3>
      <p><strong>${esc(first.name)}.</strong> ${esc(reportFor(first).tryThis)}</p>
      <p class="tm-quiet">It costs nothing, needs no software, and tells you more than any estimate.</p>
    </section>`
    : '';

  const details = rows
    .map((row) => {
      const words = reportFor(row);
      const body =
        row.verdict === 'keep'
          ? `<p>${esc(words.keep)}</p>`
          : `<p><strong>What it could look like.</strong> ${esc(words.handoff)}</p>
             <p><strong>What stays with a person.</strong> ${esc(words.stays)}</p>`;
      return `
      <li class="tm-detail">
        <p class="tm-detail-name"><span class="tm-num tm-${row.verdict}">${row.number}</span> ${esc(row.name)}</p>
        <p class="tm-detail-verdict">${verdictChip(row.verdict)}</p>
        ${body}
      </li>`;
    })
    .join('');

  const tableRows = rows
    .map(
      (row) => `
      <tr>
        <th scope="row">${esc(row.name)}</th>
        <td>${esc(whoLabels[row.who])}</td>
        <td class="tm-n">${number.format(row.hoursPerWeek)}</td>
        <td class="tm-n" data-cost="${row.number}"></td>
      </tr>`,
    )
    .join('');

  const visitFlags = flagged.length
    ? `<p>You said ${flagged.length === 1 ? 'this task' : 'these tasks'} often ${flagged.length === 1 ? 'waits or gets' : 'wait or get'} redone:
       <strong>${esc(joinNames(flagged.map((row) => row.name.toLowerCase())))}</strong>. That is where we would look first, because
       time spent waiting rarely shows up in anyone’s estimate.</p>`
    : '';

  return `
    <section class="tm-report" data-report>
      <div class="tm-section-head tm-report-head">
        <p class="eyebrow">Your report</p>
        <h2>What to do with this map</h2>
      </div>

      ${
        startHere.length
          ? `<section>
               <h3>${startHere.length === 1 ? 'The best place to start' : `The ${countWord(startHere.length)} best places to start`}</h3>
               <p class="tm-quiet">Ranked by how many hours they take and how easy the change is.</p>
               <ol class="tm-starts">${starts}</ol>
             </section>`
          : ''
      }

      ${tryThis}

      <section>
        <h3>Task by task</h3>
        <ol class="tm-details">${details}</ol>
      </section>

      <section>
        <h3>What the time costs</h3>
        <div class="tm-table-wrap">
          <table class="tm-table">
            <thead>
              <tr><th scope="col">Task</th><th scope="col">Who</th><th scope="col" class="tm-n">Hours a week</th><th scope="col" class="tm-n">Cost a year</th></tr>
            </thead>
            <tbody>${tableRows}</tbody>
            <tfoot>
              <tr><th scope="row">All tasks</th><td></td><td class="tm-n">${number.format(summary.totalHoursPerWeek)}</td><td class="tm-n" data-fig="totalCost"></td></tr>
            </tfoot>
          </table>
        </div>
        <p class="tm-quiet">At <span data-rate-text="owner"></span> an hour for your time and <span data-rate-text="team"></span> an hour for your team’s, over ${WEEKS_PER_YEAR} weeks.</p>
      </section>

      <section class="tm-visit">
        <h3>What a visit would check</h3>
        <p>Every figure here is your own estimate. Most people overestimate the time they spend on work they think of as important, and underestimate the time things spend waiting. In a half day visit we watch the real thing and time it.</p>
        ${visitFlags}
        <p class="no-print"><a class="btn btn-outline" href="/contact">Talk to us about a visit</a></p>
      </section>
    </section>`;
}

/**
 * @param root     the element to draw into
 * @param map      saved answers (see sample.js for the shape)
 * @param options  { rates, onRates(rates) }
 */
export function renderTimeMap(root, map, options = {}) {
  const rates = { ...DEFAULT_RATES, ...(map.rates ?? {}), ...(options.rates ?? {}) };
  let summary = summarize(map, rates);

  root.innerHTML = `
    <article class="tm">
      ${mapHtml(map, summary, rates)}
      ${reportHtml(summary)}
      <footer class="tm-foot">
        <p>Made with the Time Map by Quantum Dynamite. quantumdynamite.com</p>
        <p>Estimates only, based on the answers given. No AI was used to make this page: it is arithmetic you can check.</p>
      </footer>
    </article>`;

  const all = (selector) => root.querySelectorAll(selector);

  // Figures that depend on the two hourly rates.
  const paintMoney = () => {
    summary = summarize(map, rates);
    all('[data-fig="suitedCost"]').forEach((el) => (el.textContent = money(summary.suitedCostPerYear)));
    all('[data-fig="totalCost"]').forEach((el) => (el.textContent = money(summary.totalCostPerYear)));
    all('[data-cost]').forEach((el) => (el.textContent = money(summary.rows[Number(el.dataset.cost) - 1].costPerYear)));
    for (const key of ['owner', 'team']) {
      all(`[data-rate-out="${key}"]`).forEach((el) => (el.textContent = `$${rates[key]}`));
      all(`[data-rate-text="${key}"]`).forEach((el) => (el.textContent = `$${rates[key]}`));
    }
  };
  all('[data-rate]').forEach((input) =>
    input.addEventListener('input', () => {
      rates[input.dataset.rate] = Number(input.value);
      paintMoney();
      options.onRates?.({ ...rates });
    }),
  );
  paintMoney();
}
