// The words on the map and in the report. All written in advance: no AI.
//
// Every menu task has its own report wording; a task the owner typed in falls
// back to `generic`.

export const verdicts = {
  handoff: { label: 'Hand it off', blurb: 'A tool could do this start to finish, with a person spot-checking.' },
  draft: { label: 'AI drafts, you approve', blurb: 'A tool does the first pass. A person checks it and sends it.' },
  keep: { label: 'Keep it yours', blurb: 'This needs a person. A tool can help around the edges at most.' },
};

export const whoLabels = { me: 'You', team: 'Your team', both: 'You and your team' };

/** The one-line reason shown next to each task on the map. */
export function reasonFor(row) {
  if (row.verdict === 'handoff') return 'Done much the same way each time, and a small mistake is easy to fix.';
  if (row.verdict === 'draft') {
    if (row.sameWay === 'same') return 'Done much the same way each time, but worth a person’s check before it goes out.';
    if (row.mistake === 'fixed') return 'It changes from one time to the next, so a tool starts it and a person finishes it.';
    return 'It changes from one time to the next and mistakes matter, so a person has the last word.';
  }
  if (row.mistake === 'serious') return 'A mistake here would be serious, and it is not the same each time. It needs a person.';
  return 'It is different every time. This is judgment work.';
}

// Report wording per menu task.
//   handoff: what handing it off (or having it drafted) would look like
//   stays:   what stays with a person
//   tryThis: one thing the owner could do this week, on their own
//   keep:    used when the verdict is "keep it yours"
export const perTask = {
  'customer-questions': {
    handoff:
      'An assistant answers the questions you hear every week (hours, prices, service area, "when can someone come out") from answers you have approved. It works by text, email or web chat, at any hour.',
    stays: 'Anything unusual, upset or expensive goes straight to a person, with the conversation so far attached.',
    tryThis: 'For one week, keep a tally of every question that comes in more than once. The top ten are your first script.',
    keep: 'If your customers’ questions really are different every time, they are better answered by someone who knows the work. A tool can still take messages after hours.',
  },
  quotes: {
    handoff: 'You say or type the job details. A first draft of the quote comes back in your format, priced from your own price list.',
    stays: 'You check the price and the scope, then press send. The call on an unusual job stays with you.',
    tryThis: 'Pull up your last ten quotes and mark the lines that were the same in every one. That is the part a tool can write for you.',
    keep: 'Pricing work like yours is judgment. A tool can still turn your notes into a tidy document once you have decided the number.',
  },
  booking: {
    handoff: 'Customers pick a time from your real calendar. Confirmations and reminders go out on their own, and moving a booking does not need a phone call.',
    stays: 'Emergencies, and any job where someone has to decide who is the right person to send.',
    tryThis: 'Count how many calls this week were only about booking or moving a time.',
    keep: 'Bookings that depend on a conversation are best left with a person. Reminders can still go out on their own.',
  },
  invoicing: {
    handoff: 'When a job is marked done, the invoice is written from the job details and waits for a quick check.',
    stays: 'A person approves each invoice before it goes out, at least until you trust it.',
    tryThis: 'For five invoices, note how long each waited between the work finishing and the bill going out, and what it was waiting for.',
    keep: 'If every invoice is a one-off, a person should write it. A tool can still check the sums.',
  },
  'late-payments': {
    handoff: 'Polite reminders go out on a schedule you set, in your words, and stop the moment the payment lands.',
    stays: 'The phone call to a good customer who is two months late.',
    tryThis: 'Write the three reminders you would be happy to send at 7, 14 and 30 days overdue.',
    keep: 'Where every late payer is a relationship, the chasing stays with you. A weekly list of who owes what can still be automatic.',
  },
  receipts: {
    handoff: 'Receipts and bills are read from a photo or an email, sorted into the right category and entered in your books.',
    stays: 'A monthly look over anything the tool was unsure about.',
    tryThis: 'Photograph every receipt for one week and keep them in one folder. That folder is the raw material.',
    keep: 'If your books need a judgment on each entry, keep a person on it. A tool can still gather the paperwork in one place.',
  },
  'staff-scheduling': {
    handoff: 'A tool lays out the week from who is available and what is booked, and flags the gaps.',
    stays: 'You make the final call and handle the day someone calls in sick.',
    tryThis: 'Write down the rules you use in your head when you build the schedule. Most owners find five or six.',
    keep: 'Who goes where changes every day, and a wrong call costs you. A tool can lay out jobs, drive times and who is free, and you decide.',
  },
  complaints: {
    handoff: 'A tool drafts a calm first reply for you to rewrite.',
    stays: 'The conversation itself. People want to hear from a person, and usually from you.',
    tryThis: 'Note what each complaint this month was really about. Patterns point at a step somewhere else on this map.',
    keep: 'This is relationship work, and people want to hear from you. If you ever want it, a tool can draft a calm first reply for you to rewrite.',
  },
  'lead-follow-up': {
    handoff: 'When someone asks for a price and goes quiet, a short check-in in your words is ready a few days later, and a second one a week after that. Anyone who writes back comes straight to you.',
    stays: 'You read each message before it goes, and you take over as soon as a lead replies.',
    tryThis: 'List everyone who asked for a price in the last month and did not book. Count how many heard from you again.',
    keep: 'If every lead needs a conversation only you can have, keep the follow-up yours. A tool can still remind you who is waiting to hear back.',
  },
  reviews: {
    handoff: 'A review request goes out the day after each finished job. A reply to each new review is drafted in your voice for you to approve.',
    stays: 'You read every reply before it is posted, and you answer bad reviews yourself.',
    tryThis: 'Look at your last ten reviews. Note how many got a reply, and how long each reply took.',
    keep: 'If every review needs a careful personal answer, write them yourself. A tool can still send the request after each job.',
  },
  payroll: {
    handoff: 'Hours come in from timesheets or a clock-in app, are checked against the schedule, and the pay run is prepared for you to approve.',
    stays: 'You approve every pay run, and a person sorts out any hours that do not match.',
    tryThis: 'For the next pay run, note every time you had to chase someone or fix their hours.',
    keep: 'Mistakes in pay are serious, so a person should run it. A tool can still flag hours that look wrong before you start.',
  },
  reports: {
    handoff: 'The numbers you check every week are pulled from your books and systems into one short summary that arrives on the same day each week.',
    stays: 'Deciding what the numbers mean and what to do about them.',
    tryThis: 'Write down the three numbers you most want to see every Monday, and where each one comes from now.',
    keep: 'If each report answers a new question, a person should put it together. A tool can still gather the raw numbers in one place.',
  },
  ordering: {
    handoff: 'Stock is tracked as things are used or sold. When something runs low, an order to your usual supplier is drafted for you to check.',
    stays: 'You approve each order, and you decide when to change suppliers or try something new.',
    tryThis: 'List the ten things you run out of most often, and how much you usually order of each.',
    keep: 'If ordering depends on what you see on the shelf each day, keep a person on it. A tool can still keep a record of what you ordered and when.',
  },
  retyping: {
    handoff: 'Details from forms and emails are read and entered into your spreadsheet or system, so nobody types them a second time.',
    stays: 'A person checks anything the tool could not read clearly.',
    tryThis: 'For one week, note every time someone types the same information into a second place, and where it came from.',
    keep: 'If the information needs a judgment before it goes in, keep a person on it. A tool can still pull out the details for them to check.',
  },
  inbox: {
    handoff: 'Incoming email is sorted by what it needs. Routine replies are drafted for you to check and send, and the rest is flagged for you.',
    stays: 'You read anything personal, unusual or important, and you approve each reply.',
    tryThis: 'Sort one day of email into three piles: needs me, needs a standard answer, needs nothing. Count each pile.',
    keep: 'If most of your email needs your own thinking, answer it yourself. A tool can still clear out the mail that needs nothing.',
  },
  posts: {
    handoff: 'You jot down a few notes on what is new. A post, newsletter or ad comes back in your voice, ready for you to edit.',
    stays: 'You decide what to say, and you check every word before it goes out under your name.',
    tryThis: 'Write down five things customers often ask about or are surprised by. Each one is a post.',
    keep: 'If what you post depends on you being there, keep writing it yourself. A tool can still tidy the wording or resize a photo.',
  },
  listings: {
    handoff: 'You make a change once, in one place, and it is copied to your website, your Google listing and anywhere else your details appear.',
    stays: 'You decide what changes, and you look over your listings after a big update.',
    tryThis: 'List every place your hours, prices or menu appear online. Most owners find more than they expected.',
    keep: 'If each update needs a decision about how it looks, keep a person on it. A tool can still check that your listings all say the same thing.',
  },
  forms: {
    handoff: 'The details every form asks for (business name, license numbers, insurance, bank details) are filled in from one saved record. You check and sign.',
    stays: 'You read every form before you sign it, and you answer any question that is new.',
    tryThis: 'Gather the details you typed into your last three forms. The ones that repeat belong in one saved record.',
    keep: 'Forms like these carry legal or financial weight, so a person should fill them in. A tool can still keep your standard details in one place to copy from.',
  },
  documents: {
    handoff: 'You give the names, dates and amounts. The contract or letter comes back from your own template, filled in and ready to read.',
    stays: 'You read each one before it goes out. Anything unusual goes to you, or to your lawyer.',
    tryThis: 'Find the three documents you send most often and mark the parts that change each time.',
    keep: 'If each contract is written from scratch, keep a person, and your lawyer, on it. A tool can still keep your standard wording in one place.',
  },
  filing: {
    handoff: 'Documents are named, sorted into the right folder and made searchable as they arrive, so the signed copy is always where you expect it.',
    stays: 'You decide how things are organized. A person checks anything the tool was unsure about.',
    tryThis: 'The next time you look for a document, time how long it takes to find.',
    keep: 'If filing depends on knowing each client, keep a person on it. A tool can still make your existing folders searchable.',
  },
  notes: {
    handoff: 'A call is recorded with permission, or you talk through a job for a minute afterwards. A written summary with next steps comes back for you to check.',
    stays: 'You check the summary and decide who does what next.',
    tryThis: 'After your next three calls or jobs, note how long the write-up took, or whether it happened at all.',
    keep: 'If your notes hold sensitive details, keep them with a person. A tool can still turn your spoken notes into tidy text.',
  },
  hiring: {
    handoff: 'The job ad is drafted from your notes. Applications are sorted against what you asked for, and interviews are booked into your calendar.',
    stays: 'Reading the shortlist, holding the interviews and making the decision.',
    tryThis: 'Write down the three things that made your best hire a good one. That is your first screen for applicants.',
    keep: 'Hiring is judgment, and a bad hire is expensive. A tool can still write the ad and book the interviews.',
  },
  training: {
    handoff: 'Your steps are written down once. New people ask a tool "how do I" and get your answer at any hour, without interrupting you.',
    stays: 'Showing people the work in person, and updating the steps when the way you work changes.',
    tryThis: 'For one week, write down every "how do I" question someone asks you. Those are the first pages of your guide.',
    keep: 'If training means standing next to someone, keep it with a person. A tool can still keep your written steps in one place.',
  },
  people: {
    handoff: 'A tool turns what you jot down beforehand into notes and an outline for the conversation.',
    stays: 'The conversation itself, and every decision about a person.',
    tryThis: 'Keep a short running note for each person of what went well and what did not. The next conversation gets easier.',
    keep: 'These are conversations only a manager can have. If you want, a tool can help you prepare notes beforehand.',
  },
};

export const generic = {
  handoff: 'A tool takes this on from start to finish, following the steps you follow now.',
  draftHandoff: 'A tool does the first pass, following the steps you follow now.',
  stays: 'A person checks the result, and handles anything out of the ordinary.',
  tryThis: 'The next three times this task comes up, write down each step and how long it took.',
  keep: 'This one needs a person. A tool can help with the preparation around it at most.',
};

export function reportFor(row) {
  const own = row.menuId ? perTask[row.menuId] : null;
  if (row.verdict === 'keep') return { keep: own?.keep ?? generic.keep };
  return {
    handoff: own?.handoff ?? (row.verdict === 'draft' ? generic.draftHandoff : generic.handoff),
    stays: own?.stays ?? generic.stays,
    tryThis: own?.tryThis ?? generic.tryThis,
  };
}
