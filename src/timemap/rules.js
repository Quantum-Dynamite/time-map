// How answers become verdicts and numbers. No AI: fixed rules and arithmetic.
// Bump RULES_VERSION when a rule or a constant changes.

import { taskById, hours as hourChoices, TYPED_BASE } from './menu.js';

export const RULES_VERSION = 1;

export const WEEKS_PER_YEAR = 50;
export const HOURS_PER_WORKING_WEEK = 40;
export const DEFAULT_RATES = { owner: 75, team: 32 };
export const RATE_LIMITS = {
  owner: { min: 25, max: 250, step: 5 },
  team: { min: 15, max: 80, step: 1 },
};

const SAME_WAY_SHIFT = { same: 1, varies: 0, different: -1 };
const HOURS = Object.fromEntries(hourChoices.map((h) => [h.id, h.hours]));

// How much of an "AI drafts, you approve" task counts when ranking where to start.
const EASE = { handoff: 1, draft: 0.6, keep: 0 };
const VERDICT_RANK = { handoff: 0, draft: 1, keep: 2 };

/**
 * The verdict for one task: 'handoff', 'draft' or 'keep'.
 *
 * Start from the menu task's preset rating. "Same way each time" moves it up or
 * down a step. The cost of a small mistake then decides how far it can go:
 * easily fixed can be handed off, awkward gets a person's check, and serious
 * stays with a person unless the work is the same every time.
 */
export function verdictFor(task) {
  const base = task.menuId ? taskById[task.menuId]?.base ?? TYPED_BASE : TYPED_BASE;
  const score = base + (SAME_WAY_SHIFT[task.sameWay] ?? 0);

  if (score <= 0) return 'keep';
  if (task.mistake === 'serious') return task.sameWay === 'same' && score >= 2 ? 'draft' : 'keep';
  if (task.mistake === 'awkward') return 'draft';
  return score >= 2 ? 'handoff' : 'draft';
}

export function hoursPerWeek(task) {
  return HOURS[task.hours] ?? 0;
}

/** Hours a week split into the owner's share and the team's share. */
export function splitHours(task) {
  const h = hoursPerWeek(task);
  if (task.who === 'me') return { owner: h, team: 0 };
  if (task.who === 'both') return { owner: h / 2, team: h / 2 };
  return { owner: 0, team: h };
}

export function costPerWeek(task, rates) {
  const split = splitHours(task);
  return split.owner * rates.owner + split.team * rates.team;
}

/** Everything the map and report show, worked out from the saved answers. */
export function summarize(map, rates = DEFAULT_RATES) {
  const rows = map.tasks.map((task) => {
    const verdict = verdictFor(task);
    const perWeek = hoursPerWeek(task);
    return {
      ...task,
      name: task.menuId ? taskById[task.menuId]?.name ?? task.name : task.name,
      verdict,
      hoursPerWeek: perWeek,
      hoursPerYear: perWeek * WEEKS_PER_YEAR,
      ownerHoursPerWeek: splitHours(task).owner,
      costPerYear: costPerWeek(task, rates) * WEEKS_PER_YEAR,
      flagged: task.waiting === 'often',
    };
  });

  // The map lists tasks by verdict, longest first, and numbers them in that order.
  rows.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || b.hoursPerWeek - a.hoursPerWeek);
  rows.forEach((row, i) => (row.number = i + 1));

  const sum = (list, key) => list.reduce((total, row) => total + row[key], 0);
  const suited = rows.filter((row) => row.verdict !== 'keep');

  // With the number of full-time equivalents (two half-timers count as one), the suited
  // hours can be shown as a share of everyone's working hours.
  const fte = Number(map.fte) > 0 ? Number(map.fte) : null;
  const capacityPerWeek = fte ? fte * HOURS_PER_WORKING_WEEK : null;

  const byVerdict = {};
  for (const verdict of ['handoff', 'draft', 'keep']) {
    const list = rows.filter((row) => row.verdict === verdict);
    byVerdict[verdict] = { count: list.length, hoursPerWeek: sum(list, 'hoursPerWeek') };
  }

  const startHere = [...suited]
    .sort((a, b) => b.hoursPerWeek * EASE[b.verdict] - a.hoursPerWeek * EASE[a.verdict])
    .slice(0, 3);

  return {
    rows,
    byVerdict,
    startHere,
    suitedCount: suited.length,
    suitedHoursPerWeek: sum(suited, 'hoursPerWeek'),
    suitedWeeksPerYear: (sum(suited, 'hoursPerWeek') * WEEKS_PER_YEAR) / HOURS_PER_WORKING_WEEK,
    suitedCostPerYear: sum(suited, 'costPerYear'),
    suitedShare: capacityPerWeek ? Math.min(1, sum(suited, 'hoursPerWeek') / capacityPerWeek) : null,
    suitedIncludesTeam: suited.some((row) => row.who !== 'me'),
    fte,
    totalHoursPerWeek: sum(rows, 'hoursPerWeek'),
    totalHoursPerYear: sum(rows, 'hoursPerYear'),
    totalCostPerYear: sum(rows, 'costPerYear'),
    ownerHoursPerWeek: sum(rows, 'ownerHoursPerWeek'),
    flagged: rows.filter((row) => row.flagged),
  };
}
