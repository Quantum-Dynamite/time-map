// The Time Map menu: what the owner taps from.
//
// `base` is the starting rating of how well this kind of work usually suits AI,
// before the owner's answers adjust it:
//   2 = usually suits handing off
//   1 = usually suits "AI drafts, you approve"
//   0 = usually people work
//
// Bump MENU_VERSION whenever a task is added, removed or re-rated, so older
// saved maps can still be read against the menu they were made with.

export const MENU_VERSION = 2;

export const groups = [
  { id: 'customers', name: 'Customers' },
  { id: 'money', name: 'Money' },
  { id: 'day', name: 'Running the day' },
  { id: 'word', name: 'Getting the word out' },
  { id: 'paperwork', name: 'Paperwork' },
  { id: 'team', name: 'Your team' },
];

export const tasks = [
  // Customers
  { id: 'customer-questions', group: 'customers', base: 1, name: 'Answering routine customer questions', example: 'Hours, prices, "where is my order", by phone, email or text' },
  { id: 'lead-follow-up', group: 'customers', base: 1, name: 'Following up with leads', example: 'Checking back with people who asked for a price and went quiet' },
  { id: 'quotes', group: 'customers', base: 1, name: 'Writing quotes and estimates', example: 'Pricing a job and writing it up for the customer' },
  { id: 'booking', group: 'customers', base: 2, name: 'Booking appointments and sending reminders', example: 'Finding a time, confirming it, moving it when plans change' },
  { id: 'complaints', group: 'customers', base: 0, name: 'Handling complaints and difficult conversations', example: 'An unhappy customer, a refund, a job that went wrong' },
  { id: 'reviews', group: 'customers', base: 1, name: 'Asking for and replying to reviews', example: 'Google, Yelp and the like' },

  // Money
  { id: 'invoicing', group: 'money', base: 2, name: 'Sending invoices', example: 'Writing up the bill once the work is done' },
  { id: 'late-payments', group: 'money', base: 1, name: 'Chasing late payments', example: 'Reminders, statements and awkward phone calls' },
  { id: 'receipts', group: 'money', base: 2, name: 'Entering receipts, bills and expenses', example: 'Getting paper and emails into the books' },
  { id: 'payroll', group: 'money', base: 1, name: 'Running payroll and tracking hours', example: 'Timesheets, tips, mileage, pay runs' },
  { id: 'reports', group: 'money', base: 2, name: 'Pulling together numbers and reports', example: 'Weekly sales, job costs, what changed this month' },

  // Running the day
  { id: 'staff-scheduling', group: 'day', base: 1, name: 'Scheduling staff, jobs or shifts', example: 'Who goes where, and what happens when someone calls in sick' },
  { id: 'ordering', group: 'day', base: 1, name: 'Ordering supplies and tracking stock', example: 'Knowing what is running low and getting more' },
  { id: 'retyping', group: 'day', base: 2, name: 'Copying information from one place to another', example: 'Retyping from a form or an email into a spreadsheet or system' },
  { id: 'inbox', group: 'day', base: 1, name: 'Sorting and answering email', example: 'Clearing the inbox and replying to the routine ones' },

  // Getting the word out
  { id: 'posts', group: 'word', base: 1, name: 'Writing posts, newsletters and ads', example: 'Social media, the email list, a flyer' },
  { id: 'listings', group: 'word', base: 1, name: 'Updating the website, listings or menus', example: 'New prices, new photos, holiday hours' },

  // Paperwork
  { id: 'forms', group: 'paperwork', base: 1, name: 'Filling in forms, applications or permits', example: 'Insurance, licenses, supplier and bank forms' },
  { id: 'documents', group: 'paperwork', base: 1, name: 'Preparing contracts and standard letters', example: 'The same agreement with different names and numbers' },
  { id: 'filing', group: 'paperwork', base: 2, name: 'Filing, naming and finding documents', example: 'Knowing where the signed copy went' },
  { id: 'notes', group: 'paperwork', base: 2, name: 'Writing up notes after calls, meetings or jobs', example: 'What was said, what was done, what happens next' },

  // Your team
  { id: 'hiring', group: 'team', base: 1, name: 'Hiring', example: 'Writing the ad, sorting applicants, setting up interviews' },
  { id: 'training', group: 'team', base: 1, name: 'Training new people and answering "how do I" questions', example: 'Explaining the same steps again' },
  { id: 'people', group: 'team', base: 0, name: 'Feedback, one-to-ones and people problems', example: 'The conversations only a manager can have' },
];

// A task the owner typed in starts from the middle rating.
export const TYPED_BASE = 1;

// The answer choices. `hours` is the figure the sums use for each range.
export const who = [
  { id: 'me', label: 'Me' },
  { id: 'team', label: 'Someone on my team' },
  { id: 'both', label: 'Me and my team' },
];

export const hours = [
  { id: 'monthly', label: 'A few hours a month', hours: 0.75 },
  { id: 'under1', label: 'Under 1 hour a week', hours: 0.5 },
  { id: '1to2', label: '1 to 2 hours a week', hours: 1.5 },
  { id: '3to5', label: '3 to 5 hours a week', hours: 4 },
  { id: '6to10', label: '6 to 10 hours a week', hours: 8 },
  { id: '11to20', label: '11 to 20 hours a week', hours: 15 },
  { id: 'over20', label: 'More than 20 hours a week', hours: 25 },
];

export const sameWay = {
  question: 'Is it done much the same way each time?',
  choices: [
    { id: 'same', label: 'Mostly the same' },
    { id: 'varies', label: 'It varies' },
    { id: 'different', label: 'Different every time' },
  ],
};

export const mistake = {
  question: 'If a small mistake slipped through, how bad would that be?',
  choices: [
    { id: 'fixed', label: 'Easily fixed' },
    { id: 'awkward', label: 'Awkward' },
    { id: 'serious', label: 'Serious' },
  ],
};

export const waiting = {
  question: 'Does it ever sit waiting on someone, or get redone?',
  choices: [
    { id: 'rarely', label: 'Rarely' },
    { id: 'sometimes', label: 'Sometimes' },
    { id: 'often', label: 'Often' },
  ],
};

export const businessKinds = [
  'Home and trade services',
  'Health and wellness',
  'Professional services',
  'Shop or online store',
  'Food and drink',
  'Property and real estate',
  'Something else',
];

// Size is asked as full-time equivalents, in plain words, so part-timers are counted fairly.
export const fteQuestion = {
  question: 'How many full-time people does the work add up to, including you?',
  hint: 'Count two half-timers as one. A rough number is fine.',
  min: 0.5,
  max: 200,
};

// How many tasks one map can hold.
export const MAX_TASKS = 8;

// The questions asked about each picked task, in order.
export const taskQuestions = [
  { key: 'who', question: 'Who mostly does it?', choices: who },
  { key: 'hours', question: 'About how much time does it take?', choices: hours },
  { key: 'sameWay', ...sameWay },
  { key: 'mistake', ...mistake },
  { key: 'waiting', ...waiting },
];

export const taskById = Object.fromEntries(tasks.map((t) => [t.id, t]));
