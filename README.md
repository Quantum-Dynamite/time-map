# Time Map

A small business owner picks up to eight recurring tasks, answers five quick
questions about each, and gets a one page map: where the hours go, which tasks
suit AI or automation, and what that time costs a year.

The live version is at [quantumdynamite.com/time-map](https://quantumdynamite.com/time-map).

![A sample Time Map for a made-up nine-person plumbing company: up to 37 working weeks a year in tasks that could come off the owner's plate, with a bar for each task grouped by verdict](docs/sample-map.png)

This repository is the calculator on its own. It runs entirely in the browser:
your answers are never saved or sent anywhere, and there is no AI inside it. Every verdict
comes from a fixed menu and fixed rules you can read in `src/timemap/`.

## Run it

Needs [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # checks on the rules, sums and form
npm run build    # writes a static site to dist/
```

`/sample` shows a made-up 9 person business (`?size=large` for 40 people).

## How a task gets its verdict

Each menu task starts with a rating of how well that kind of work usually suits
AI (2, 1 or 0, in `menu.js`). The owner's answers move it:

- Is it done the same way each time?
- What does a small mistake cost?
- How much of it is waiting or redoing?

The result is one of three verdicts: **Hand it off**, **AI drafts, you
approve**, or **Keep it yours**. The rules are in `rules.js`, and the tests in
`tests/timemap-rules.test.js` spell out each case.

The hours become working weeks and a cost per year at two hourly rates, one for
the owner and one for the team, which the owner sets with sliders on the map.

## Where things are

- `src/timemap/menu.js`: the task menu, starting ratings and questions.
- `src/timemap/rules.js`: verdicts and the arithmetic.
- `src/timemap/wording.js`: every sentence on the map and in the report.
- `src/timemap/form.js`: the three step form.
- `src/timemap/render.js`: draws the map and report.
- `src/timemap/sample.js`: the made-up sample businesses.

## License

MIT. See [LICENSE](LICENSE).
