// Checks on the Time Map rules and sums. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';

import { verdictFor, summarize, DEFAULT_RATES } from '../src/timemap/rules.js';
import { tasks, sameWay, mistake } from '../src/timemap/menu.js';
import { sampleMap, sampleLargeMap } from '../src/timemap/sample.js';
import { reportFor, reasonFor } from '../src/timemap/wording.js';
import { buildMap, emptyState, isAnswered, questionsFor, keyOf } from '../src/timemap/form.js';

const task = (menuId, same, bad, extra = {}) => ({ menuId, who: 'team', hours: '3to5', sameWay: same, mistake: bad, waiting: 'rarely', ...extra });

test('a well-suited task done the same way with cheap mistakes is handed off', () => {
  assert.equal(verdictFor(task('invoicing', 'same', 'fixed')), 'handoff');
});

test('an awkward mistake always gets a person’s check', () => {
  assert.equal(verdictFor(task('invoicing', 'same', 'awkward')), 'draft');
  assert.equal(verdictFor(task('quotes', 'varies', 'awkward')), 'draft');
});

test('a serious mistake on a task that varies stays with a person', () => {
  assert.equal(verdictFor(task('invoicing', 'varies', 'serious')), 'keep');
  assert.equal(verdictFor(task('staff-scheduling', 'varies', 'serious')), 'keep');
});

test('a serious mistake on well-suited work done the same way is drafted, not handed off', () => {
  assert.equal(verdictFor(task('invoicing', 'same', 'serious')), 'draft');
});

test('people work that is different every time is kept', () => {
  assert.equal(verdictFor(task('complaints', 'different', 'fixed')), 'keep');
});

test('a typed-in task starts from the middle rating', () => {
  const typed = { name: 'Chasing permit paperwork', who: 'me', hours: '1to2', sameWay: 'same', mistake: 'fixed', waiting: 'often' };
  assert.equal(verdictFor(typed), 'handoff');
  assert.equal(verdictFor({ ...typed, sameWay: 'varies' }), 'draft');
  assert.equal(verdictFor({ ...typed, sameWay: 'different' }), 'keep');
});

test('every menu task gets a verdict and wording for every combination of answers', () => {
  for (const item of tasks) {
    for (const same of sameWay.choices) {
      for (const bad of mistake.choices) {
        const row = task(item.id, same.id, bad.id);
        const verdict = verdictFor(row);
        assert.ok(['handoff', 'draft', 'keep'].includes(verdict));
        const words = reportFor({ ...row, verdict });
        assert.ok(verdict === 'keep' ? words.keep : words.handoff && words.stays && words.tryThis);
        assert.ok(reasonFor({ ...row, verdict }));
      }
    }
  }
});

test('menu task ids are unique', () => {
  assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length);
});

test('the sample map adds up', () => {
  const s = summarize(sampleMap, DEFAULT_RATES);
  assert.equal(s.totalHoursPerWeek, 39);
  assert.equal(s.suitedHoursPerWeek, 29.5);
  assert.equal(s.suitedCount, 6);
  assert.equal(s.suitedWeeksPerYear, (29.5 * 50) / 40);
  // team 20h at $32, owner 5.5h at $75, shared 4h split evenly
  assert.equal(s.suitedCostPerYear, (20 * 32 + 5.5 * 75 + 2 * 75 + 2 * 32) * 50);
  assert.equal(s.ownerHoursPerWeek, 4 + 1.5 + 8 + 1.5 + 2);
  assert.equal(s.totalHoursPerYear, 1950);
  assert.deepEqual(s.flagged.map((r) => r.menuId), ['quotes', 'invoicing']);
  assert.equal(s.startHere.length, 3);
  assert.ok(s.startHere.every((r) => r.verdict !== 'keep'));
});

test('the share of working hours uses full-time equivalents, and is left out without them', () => {
  assert.equal(summarize(sampleMap).suitedShare, 29.5 / (9 * 40));
  assert.equal(summarize(sampleLargeMap).suitedShare, 88.5 / (40 * 40));
  assert.equal(summarize({ ...sampleMap, fte: undefined }).suitedShare, null);
  assert.equal(summarize({ ...sampleMap, fte: 1 }).suitedShare, 29.5 / 40);
  assert.equal(summarize({ ...sampleMap, fte: 4.5 }).suitedShare, 29.5 / (4.5 * 40));
  assert.equal(summarize(sampleMap).suitedIncludesTeam, true);
});

test('raising a rate raises the cost and leaves the hours alone', () => {
  const low = summarize(sampleMap, { owner: 50, team: 20 });
  const high = summarize(sampleMap, { owner: 150, team: 40 });
  assert.ok(high.suitedCostPerYear > low.suitedCostPerYear);
  assert.equal(high.suitedWeeksPerYear, low.suitedWeeksPerYear);
});

test('tasks are listed by verdict, longest first, and numbered in that order', () => {
  const { rows } = summarize(sampleMap);
  assert.deepEqual(rows.map((r) => r.number), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(rows.map((r) => r.verdict), ['handoff', 'handoff', 'handoff', 'draft', 'draft', 'draft', 'keep', 'keep']);
  assert.deepEqual(rows.map((r) => r.hoursPerWeek), [8, 8, 4, 4, 4, 1.5, 8, 1.5]);
});

// ---- the form

const filled = (fte) => ({
  ...emptyState(),
  kind: 'Food and drink',
  fte,
  picked: [{ menuId: 'invoicing' }, { name: 'Chasing permit paperwork' }],
  answers: {
    invoicing: { who: 'team', hours: '3to5', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' },
    'typed:Chasing permit paperwork': { who: 'both', hours: '1to2', sameWay: 'varies', mistake: 'awkward', waiting: 'often' },
  },
});

test('the form hands over answers in the shape the map is drawn from', () => {
  const map = buildMap(filled('4.5'), { tag: 'joes-diner', today: new Date(2026, 10, 17) });
  assert.equal(map.fte, 4.5);
  assert.equal(map.tag, 'joes-diner');
  assert.equal(map.createdAt, '2026-11-17');
  assert.deepEqual(map.tasks[0], { menuId: 'invoicing', who: 'team', hours: '3to5', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' });
  assert.deepEqual(map.tasks[1], { name: 'Chasing permit paperwork', who: 'both', hours: '1to2', sameWay: 'varies', mistake: 'awkward', waiting: 'often' });
  const s = summarize(map);
  assert.equal(s.rows.length, 2);
  assert.equal(s.rows.find((r) => !r.menuId).name, 'Chasing permit paperwork');
});

test('a one-person business is not asked who does the work, and it is counted as the owner', () => {
  const state = filled('1');
  assert.ok(!questionsFor(state).some((q) => q.key === 'who'));
  delete state.answers.invoicing.who;
  assert.ok(isAnswered(state, state.picked[0]));
  assert.equal(buildMap(state).tasks[0].who, 'me');
});

test('a task is not finished until every question has an answer', () => {
  const state = filled('6');
  delete state.answers[keyOf(state.picked[1])].waiting;
  assert.ok(isAnswered(state, state.picked[0]));
  assert.ok(!isAnswered(state, state.picked[1]));
});
