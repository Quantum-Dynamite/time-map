// A made-up business, in the same shape the form will save.
// Used only by the sample page at /sample.

import { MENU_VERSION } from './menu.js';
import { RULES_VERSION } from './rules.js';

export const sampleMap = {
  menuVersion: MENU_VERSION,
  rulesVersion: RULES_VERSION,
  sample: true,
  label: 'A nine-person plumbing company',
  kind: 'Home and trade services',
  fte: 9,
  createdAt: '2026-11-17',
  tasks: [
    { menuId: 'customer-questions', who: 'team', hours: '6to10', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' },
    { menuId: 'quotes', who: 'me', hours: '3to5', sameWay: 'varies', mistake: 'awkward', waiting: 'often' },
    { menuId: 'booking', who: 'team', hours: '6to10', sameWay: 'same', mistake: 'fixed', waiting: 'sometimes' },
    { menuId: 'invoicing', who: 'team', hours: '3to5', sameWay: 'same', mistake: 'awkward', waiting: 'often' },
    { menuId: 'late-payments', who: 'me', hours: '1to2', sameWay: 'same', mistake: 'awkward', waiting: 'rarely' },
    { menuId: 'receipts', who: 'both', hours: '3to5', sameWay: 'same', mistake: 'fixed', waiting: 'sometimes' },
    { menuId: 'staff-scheduling', who: 'me', hours: '6to10', sameWay: 'varies', mistake: 'serious', waiting: 'sometimes' },
    { menuId: 'complaints', who: 'me', hours: '1to2', sameWay: 'different', mistake: 'serious', waiting: 'rarely' },
  ],
};

// A larger made-up business, to see how the map holds up with many more hours
// and a wide spread between the biggest and smallest task.
export const sampleLargeMap = {
  menuVersion: MENU_VERSION,
  rulesVersion: RULES_VERSION,
  sample: true,
  label: 'A forty-person property management office',
  kind: 'Property and real estate',
  fte: 40,
  createdAt: '2026-11-17',
  tasks: [
    { menuId: 'customer-questions', who: 'team', hours: 'over20', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' },
    { menuId: 'retyping', who: 'team', hours: 'over20', sameWay: 'same', mistake: 'fixed', waiting: 'often' },
    { menuId: 'invoicing', who: 'team', hours: '11to20', sameWay: 'same', mistake: 'awkward', waiting: 'often' },
    { menuId: 'inbox', who: 'both', hours: '11to20', sameWay: 'varies', mistake: 'awkward', waiting: 'sometimes' },
    { menuId: 'staff-scheduling', who: 'team', hours: '11to20', sameWay: 'varies', mistake: 'serious', waiting: 'sometimes' },
    { menuId: 'reports', who: 'both', hours: '6to10', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' },
    { menuId: 'people', who: 'me', hours: '1to2', sameWay: 'different', mistake: 'serious', waiting: 'rarely' },
    { menuId: 'filing', who: 'team', hours: 'under1', sameWay: 'same', mistake: 'fixed', waiting: 'rarely' },
  ],
};
