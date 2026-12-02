# One Quiet Sunset

A small browser game for DBAs and everyone who works with them.

Pixel, a small white goat, is on call. Pixel climbs a mountain by fixing real production incidents, and the climb ends on the summit with one quiet sunset. On the way up are seven camps: Linux Valley, Network Bridge, MySQL Lake, Mongo Forest, Postgres Cliffs, Valkey Ridge and Cloud Pass.

**Play it:** https://evgeniypatlan.github.io/one-quiet-sunset/

No login, no tracking. It works on laptops and phones.

## What is in it

- **294 incidents, 42 per camp.** Every climb draws a fresh route, and you choose its length and which camps to visit.
- **Several kinds of question.** You pick the fix, build a command from pieces, put steps in order, match pairs, or type the answer.
- **Real SQL at Postgres Cliffs.** You write SQL and it runs on a real Postgres inside your browser ([PGlite](https://pglite.dev/)). Every climb over the cliffs has at least one such level.
- **Wrong answers end in a small, funny disaster,** followed by a short explanation of why.
- **Hay for hints.** Each level has three bales, and the third one shows the answer but costs a life.
- **Lives, and Panic levels with a clock.**
- **Mini-games between camps, and sound.**
- **Your progress is kept,** so a closed tab can be continued.

Every question was checked in a technical review, many of them against real MySQL, Postgres, MongoDB, Valkey and Linux tools.

## Run it yourself

You need Node 18 or newer.

```sh
git clone https://github.com/EvgeniyPatlan/one-quiet-sunset
cd one-quiet-sunset
npm ci
npm run dev
```

Open the address it prints, usually http://localhost:5173.

These commands are also available:

| Command | What it does |
|---|---|
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm test` | Runs the unit tests with coverage (Vitest) |
| `npm run e2e` | Runs the browser tests (Playwright, using an installed Chrome) |

## How it is built

The game is TypeScript and Vite with no UI framework. Game logic is a pure, immutable reducer, and a thin layer draws it into the DOM. The art is inline SVG, the sound is Web Audio, and Postgres runs in a Web Worker. Every change to `main` is tested and published to GitHub Pages.

The scenario, rules and every level text are in [`docs/scenario.md`](docs/scenario.md).

## Made with

The game was designed and built with [Claude Code](https://claude.com/claude-code). Claude worked out the story and rules together with the author, wrote the code test-first, and wrote the incident questions. Separate Claude agents reviewed the questions for technical correctness and reviewed the code after each change. The game itself uses no AI while you play.
