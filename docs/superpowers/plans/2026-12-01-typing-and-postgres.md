# Typing, Order, Match and Postgres Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the three missing answer types and real SQL, and make Postgres Cliffs the second playable camp.

**Architecture:** Each new answer is a variant of the existing `Answer` union, with a pure checker and one small view. Typed commands are parsed into options, never string-compared. SQL runs in a Web Worker holding a fresh in-browser Postgres; the main thread stops the worker when the query takes too long, and a pure judge turns the outcome into a verdict.

**Tech Stack:** As plan 1, plus `@electric-sql/pglite` 0.5.16 (Apache-2.0, pinned exactly).

**Spec:** `docs/scenario.md` sections 3, 5 and 6.

**Branch:** `feat/typing-and-postgres`, cut from `feat/playable-slice` (PR #1). Retarget to `main` once PR #1 merges.

## Measured before planning (Chrome, Vite 5.4.21 production build, scratch folder)

| Question | Result |
|---|---|
| Download for Postgres levels | about 5.2 MB gzipped, about 15.7 MB if the host does not compress |
| Start of a fresh sandbox | 1.0–1.2 s on this machine |
| Outside requests | none |
| `statement_timeout` (tried on 0.5.17 under Node) | not honoured, so the worker must be terminated |
| `generate_series` of 2 billion rows, `pg_sleep(60)`, endless recursion | worker terminated at 3 s each time |
| P1, P3, P5 references | correct rows, including the pretend `pg_stat_activity` |
| Two statements at once | rejected with a real Postgres error |

## Scope

In: the items in the goal; the nine other typing, order and match levels as content (L2, L5, N1, N4, G2, V2, V5, C3, C5), reachable in development through `?levels=` until plan 3 completes their camps.

Out: the other camps, whole-climb variety and last-climb rules, saving (plan 3); Crag's drawing and full camp art, Pager lines, sound (plan 4). Postgres Cliffs gets a plain paper backdrop from `docs/art/Camps.dc.html`.

## Proposed calls for approval

1. **Extra columns are "try again".** If a query has the right rows plus extra columns, the game says so instead of playing the disaster. The scenario says any other mismatch is a disaster; calling a correct filter wrong would feel unfair.
2. **A statement that returns no columns** (such as `UPDATE`) is "try again": there are no rows to check.
3. **If Postgres cannot start** (old browser, lost connection, 30 s limit), the level accepts its reference answer by text and otherwise says "try again", so nobody gets stuck.
4. **Every climb here has at least one real SQL level.** This is the first piece of plan 3's variety rule.
5. **`nc` without `-v` passes** on N4: it still tests the port.

## Global Constraints

- All plan 1 constraints stay in force, including verbatim level copy, immutable state, files under 400 lines, functions under 50, coverage at least 80%.
- "Try again" is neutral: no disaster, no tumble, no reason, not counted as a stumble, and the typed text stays.
- Postgres files are served with the game and loaded only when the drawn climb contains a SQL level. No outside requests.
- Player text is never inserted as markup and never evaluated outside the worker's database.
- Only a fresh sandbox ever runs a query; a used worker is always terminated.
- Every `switch` or `if` over `answer.kind` must handle all six kinds and fail type-checking if one is missing.

## Review Focus

1. **Typing while anything else redraws the panel** (such as eating hay): text and caret survive. (Task 3)
2. **A result arriving late**, after the player has moved on or started again: ignored. (Task 5)
3. **Double press on "Try the fix" while Postgres runs**: one query, one verdict. (Task 5)
4. **Phone keyboards**: curly quotes, long dashes, capitalised first letters on command words. (Task 1)
5. **Correct SQL written differently** (comments, several lines, trailing `;`, other column names): passes. (Task 4)

## File Structure

| File | Responsibility |
|---|---|
| `src/game/types.ts`, `check.ts`, `state.ts`, `draw.ts` | Extend with the new kinds, `checking` phase, climb drawing |
| `src/game/text.ts` | Typed-text clean-up and tokenizing |
| `src/game/commands.ts` | One parser per command level |
| `src/game/sqlJudge.ts` | SQL outcome to verdict (pure) |
| `src/sql/protocol.ts`, `worker.ts`, `runner.ts`, `seed.ts` | Worker messages, worker, main-thread runner, Postgres seed |
| `src/ui/draft.ts` | `Draft`, `newDraft`, `solvedDraft`, `submissionOf`, moved out of `app.ts` and `levelView.ts` |
| `src/ui/typing.ts`, `match.ts`; `pieces.ts` | Views; `pieces.ts` gains a vertical layout for Order |
| `src/content/{linux,network,mongo,postgres,valkey,cloud}.ts`, `index.ts` | Levels; `index.ts` collects the pool |
| `src/art/scenes.ts`, `src/ui/stage.ts` | Cliffs backdrop and camp switch |
| `tests/unit/*.test.ts`, `tests/e2e/answers.spec.ts` | Tests |

---

### Task 1: Typed text and commands

**Files:** Create `src/game/text.ts`, `src/game/commands.ts`; test `tests/unit/commands.test.ts`

**Interfaces — Produces:**

```ts
export function plainText(raw: string): string;    // curly quotes to ' and ", em dash to --, en dash to -, NBSP to space
export function commandText(raw: string): string;  // plainText, trim, collapse whitespace, drop one trailing ;
export function tokens(text: string): readonly (readonly string[])[] | undefined; // pipeline stages; undefined on an unclosed quote
export type CommandResult = 'right' | 'wrong' | 'unknown';
export type CommandCheck = (raw: string) => CommandResult;
export const ghostLog: CommandCheck, knock: CommandCheck, hungryGoats: CommandCheck,
  thirtyMinutes: CommandCheck, lastWords: CommandCheck; // L2, N4, G2, V2, C3
```

`plainText` keeps line breaks, because SQL uses it and `--` comments end at a line break. A leading `sudo` is ignored everywhere. Short options may be joined (`-zv`).

- [ ] **Step 1: Write failing table tests** (`test.each`) with exactly these rows:

| Check | right | wrong | unknown |
|---|---|---|---|
| ghostLog | `lsof +L1`; `sudo lsof +L1`; `lsof -nP +L1`; `lsof \| grep deleted`; `lsof \| grep -i '(deleted)'`; `ls -l /proc/*/fd \| grep deleted`; `sudo ls -la /proc/*/fd \| grep deleted` | `df -h`; `du -sh /var/log`; `rm -rf /var/log` | `lsof`; `lsof \| grep log`; `hello`; empty |
| knock | all nine scenario answers; `nc -z db.goat 5432`; `nc -v db.goat 5432`; `nc -zv -w 3 db.goat 5432`; `nmap -p5432 db.goat`; `nmap -Pn -p 5432 db.goat`; `pg_isready --host=db.goat --port=5432` | `nc -zv db.goat 5433`; `telnet db.goat 3306`; `pg_isready -h db.goat -p 5433`; `nc -zuv db.goat 5432`; `ping db.goat` | `nc -zv db.goat`; `nc -zv other 5432`; `pg_isready`; `nmap db.goat` |
| hungryGoats | `db.goats.find({hay: {$gt: 10}})`; same without spaces; keys in `"` or `'`; `.pretty()` or `.toArray()` after it; `db.getCollection('goats').find({hay:{$gt:10}})` | `$gte`, `$lt`, `$lte`, `$eq` in place of `$gt`; `{hay:10}`; `{hay:{$gt:"10"}}`; `{hay:{$gt:100}}`; `{name:{$gt:10}}`; `findOne` with the right filter | `db.moose.find({hay:{$gt:10}})`; `db.goats.find()`; `SELECT * FROM goats` |
| thirtyMinutes | `SET session:goat hay EX 1800`; `set session:goat "hay" px 1800000`; `SET session:goat hay GET EX 1800`; `SETEX session:goat 1800 hay`; `PSETEX session:goat 1800000 hay`; `valkey-cli SET session:goat hay EX 1800`; `redis-cli SETEX session:goat 1800 hay` | `SET session:goat hay`; `SET session:goat hay EX 30`; `SET session:goat hay EX 1800000`; `SET session:goat hay PX 1800`; `SETEX session:goat 30 hay` | `SET session:goat hay NX EX 1800`; `SET session:goat hay EX 1800 PX 1800000`; `SETEX session:goat hay 1800`; `SET Session:goat hay EX 1800` |
| lastWords | all four scenario answers; `kubectl logs pod/goat-db-0 -p`; `kubectl logs pods/goat-db-0 --previous=true`; `kubectl -n herd logs goat-db-0 -c db --previous`; `kubectl logs --namespace=herd --container=db goat-db-0 -p --tail=50 --timestamps`; `k logs -p goat-db-0` | `kubectl logs goat-db-0`; `kubectl logs goat-db-0 --previous=false`; `kubectl delete pod goat-db-0` | `kubectl logs -p goat-db-1`; `kubectl describe pod goat-db-0`; `kubectl logs -p` |

Plus: `kubectl logs goat-db-0 —previous` (em dash) and `nc –zv db.goat 5432` (en dash) are right; `set session:goat “hay” ex 1800;` (curly quotes, trailing `;`) is right; `Lsof +L1` and `Kubectl logs -p goat-db-0` (phone capitals on the first word) are right; `nc 'db.goat 5432` (unclosed quote) is unknown and throws nothing.

- [ ] **Step 2:** `npx vitest run tests/unit/commands.test.ts` → FAIL, modules not found
- [ ] **Step 3:** Implement. Only the first word of a command ignores case, except Valkey words, which all do. Reject unrecognised options as `unknown`; list the harmless ones per command.
- [ ] **Step 4:** Same command → PASS
- [ ] **Step 5:** Commit `feat: understand typed commands`

### Task 2: Level types, checking and content

**Files:** Modify `types.ts`, `check.ts`, `mysql.ts`; create the six content files and `content/index.ts`; tests `check.test.ts`, `content.test.ts`

**Interfaces — Consumes:** Task 1 checks. **Produces:**

```ts
// added to Answer
| { readonly kind: 'order'; readonly steps: readonly string[]; readonly disaster: string }  // in the right order
| { readonly kind: 'match'; readonly pairs: readonly (readonly [left: string, right: string])[]; readonly disaster: string }
| { readonly kind: 'command'; readonly check: CommandCheck; readonly reference: string; readonly disaster: string }
| { readonly kind: 'sql'; readonly reference: string; readonly rows: readonly Row[]; readonly disaster: string }
export type Row = readonly (string | null)[];
export type CampId = 'linux' | 'network' | 'mysql' | 'mongo' | 'postgres' | 'valkey' | 'cloud';
// Level gains: readonly camp: CampId
// added to Submission
| { kind: 'order'; steps: readonly string[] } | { kind: 'match'; rights: readonly string[] }
| { kind: 'command'; text: string } | { kind: 'sql'; text: string }
export interface Again { readonly again: string }
export function checkAnswer(level: Level, s: Submission): Verdict | Again; // throws for sql, which is judged in Task 4
export const LEVELS: readonly Level[];           // every level that exists
export const CAMPS: Readonly<Partial<Record<CampId, readonly Level[]>>>; // complete camps: mysql, postgres
```

- [ ] **Step 1: Failing tests.** Order: right order passes, two steps swapped gives L5's disaster and reason. Match: V5's four rights pass; two swapped fails. Command: `right` passes, `wrong` gives the disaster, `unknown` gives `{ again: UI.unknownCommand }`. `answerText` for each kind: order joined with ` → `, match as `left → right` joined with `; `, command and SQL as their reference. Content: ids unique; P1–P6 in order; each command level's reference checks `right`; each scene, task, hay, reason, success and disaster occurs in `docs/scenario.md` once whitespace, backticks and `*` are removed from both.
- [ ] **Step 2:** `npx vitest run tests/unit/check.test.ts tests/unit/content.test.ts` → FAIL
- [ ] **Step 3:** Implement. Copy for the neutral lines lives in `ui.ts`: `unknownCommand: "Old Marmot doesn't know that command. Try again."`
- [ ] **Step 4:** Same command, then `npm test` → PASS
- [ ] **Step 5:** Commit `feat: order, match, command and SQL levels`

### Task 3: Order, match and typing views

**Files:** Create `ui/draft.ts`, `ui/typing.ts`, `ui/match.ts`; modify `pieces.ts`, `levelView.ts`, `app.ts`, `style.css`, `ui.ts`; tests `ui.test.ts`, `draft.test.ts`

**Interfaces — Produces:**

```ts
export interface Draft { order: Order; choice?: number; texts: readonly string[]; shown: readonly number[];
  picks: readonly (number | undefined)[]; row?: number; text: string } // all readonly
export function newDraft(level: Level, rng: Rng): Draft;
export function solvedDraft(d: Draft, level: Level): Draft;
export function submissionOf(level: Level, d: Draft): Submission | undefined; // undefined until complete
export function placePick(picks: Draft['picks'], row: number | undefined, id: number): Draft['picks'];
// levelView props gain: setText(text: string): void  // updates the draft without redrawing
```

Order reuses `piecesView` with a numbered vertical list; a vertical drop uses the top or bottom half. Match shows one row per left; tapping a right fills the chosen row, else the first empty one; tapping a placed right returns it; mouse and pen may drag. Typing is one `input` for commands (Enter submits) and a three-line `textarea` for SQL (Ctrl+Enter or Cmd+Enter submits), with `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"`, `maxlength="1000"` and a 16 px font so phones don't zoom.

- [ ] **Step 1: Failing tests.** Draft: order shuffle never starts in the right order; order and match cannot be submitted until every place is filled; `solvedDraft` gives a right submission for every level in `LEVELS` except SQL, and the reference text for SQL; blank typing cannot be submitted. Views: typing enables "Try the fix" without replacing the input node; text and caret survive eating hay; Enter during IME composition does not submit; every control has a label; match works by keyboard alone; an `Again` line appears with `role="status"`, the typed text stays, and no tumble or stumble happens; the same line twice in a row is announced twice.
- [ ] **Step 2:** `npx vitest run tests/unit/ui.test.ts tests/unit/draft.test.ts` → FAIL
- [ ] **Step 3:** Implement. `GameState` gains `again?: string`, set by a neutral result and cleared by the next action that changes state.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit `feat: order, match and typing answers`

### Task 4: Judge SQL and run it in a worker

**Files:** Create `game/sqlJudge.ts`, `sql/*`; modify `package.json`, `vite.config.ts` (`optimizeDeps.exclude`, `worker.format: 'es'`); tests `sqlJudge.test.ts`, `sqlRunner.test.ts`, `sqlReal.test.ts` (Node environment)

**Interfaces — Produces:**

```ts
export type SqlOutcome =
  | { readonly kind: 'rows'; readonly columns: number; readonly count: number; readonly rows: readonly Row[] } // at most 100 rows
  | { readonly kind: 'error'; readonly message: string }
  | { readonly kind: 'timeout' } | { readonly kind: 'unavailable' };
export function judgeSql(level: Level, text: string, o: SqlOutcome): Verdict | Again;
export interface SqlRunner { warm(): void; run(sql: string): Promise<SqlOutcome>; destroy(): void }
export function createRunner(makeWorker: () => Worker): SqlRunner;
export const QUERY_MS = 3000; export const START_MS = 30000;
// worker to main: 'ready' (seeded) | 'running' | SqlOutcome;  main to worker: { sql: string }
```

The runner keeps one seeded spare. `run` takes the spare, starts the 3 s clock on `running`, terminates the worker whatever happens, and warms another. `pg_stat_activity` and the other seed tables come from `seed.ts`, copied verbatim from the scenario.

- [ ] **Step 1: Failing tests.**
  - Judge: right rows in any order pass; duplicate rows are counted; NULL differs from `'NULL'`; a missing row is the disaster with its reason; right rows plus extra columns is `again` (`UI.extraColumns`); no columns is `again` (`UI.noRows`); error is `again` with the exact message; timeout is `again` (`UI.sqlTimeout`); unavailable passes only the reference, ignoring case outside quotes, spacing and a trailing `;`, else `again` (`UI.sqlUnavailable`).
  - Runner with a fake worker and fake timers: slow startup under 30 s does not consume the 3 s; timeout at 3 s terminates; startup over 30 s and `onerror` give `unavailable`; every run uses a new worker; `destroy` terminates the spare and settles a pending run as `unavailable`.
  - Real Postgres: P1, P3, P5 references pass; their broken starting queries get the disaster; `NOT IN` with `WHERE goat_id IS NOT NULL` passes; a multi-line query with a `--` comment and `;` passes; `SELECT name AS n` passes; `SELECT * FROM goats WHERE lunch IS NULL` is extra columns; `SELECT nam FROM goats` reports `column "nam" does not exist`; a `DROP TABLE` in one run does not affect the next.
- [ ] **Step 2:** `npx vitest run tests/unit/sql` → FAIL
- [ ] **Step 3:** `npm i -E @electric-sql/pglite@0.5.16`, then implement. Query with `rowMode: 'array'`; rows become strings or `null`.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit `feat: run SQL in a sandboxed Postgres`

### Task 5: Checking phase

**Files:** Modify `state.ts`, `app.ts`, `levelView.ts`, `ui.ts`, `goat.ts` (`poseFor`); tests `state.test.ts`, `ui.test.ts`

**Interfaces — Consumes:** `SqlRunner`, `judgeSql`. **Produces:**

```ts
// Phase gains 'checking'; GameState gains readonly run: number
| { readonly type: 'submit'; ... }                    // a SQL submission moves to 'checking' and increments run
| { readonly type: 'judged'; readonly run: number; readonly result: Verdict | Again }
// AppOptions gains: readonly runner?: SqlRunner
```

- [ ] **Step 1: Failing tests.** Submit SQL → `checking`; second submit, hay, continue and tick change nothing; `judged` with the current run gives success, disaster or `again` back in `playing`; an old run is ignored, including after "Climb again" (`run` carries over) and after `destroy`; a rejected `run()` counts as `unavailable`. Panel while checking: "Postgres is thinking…" in a status, text read-only, focus kept; after `again` focus returns to the text. `warm()` is called only if the climb has a SQL level.
- [ ] **Step 2:** `npx vitest run tests/unit/state.test.ts tests/unit/ui.test.ts` → FAIL
- [ ] **Step 3:** Implement
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit `feat: wait for Postgres while checking`

### Task 6: Postgres Cliffs in the climb

**Files:** Modify `draw.ts`, `state.ts`, `main.ts`, `dev.ts`, `stage.ts`, `scenes.ts`, `ui.ts`, `style.css`; tests `draw.test.ts`, `state.test.ts`, `art.test.ts`

**Interfaces — Produces:**

```ts
export function drawClimb(camps: readonly (readonly Level[])[], rng: Rng): readonly Level[]; // redraws until a SQL level is in; throws after 200 tries
export const BASE_HEIGHT: Readonly<Record<CampId, number>>; // 0, 400, 800, 1200, 1600, 2000, 2400 in camp order
export function cliffsScene(ledge: 0 | 1): string;
// UI.camps: Record<CampId, { name: string; arrival?: string }>; postgres arrival: Crag's line from section 5
```

- [ ] **Step 1: Failing tests.** Over 200 seeds: four levels, MySQL then Postgres, the two levels in a camp differ in type, at least one SQL level. Heights 800, 1000, 1600, 1800, then 2,800 on the summit. Arrival bubble shows on each camp's first ledge only. The badge and backdrop change with the camp; a plain re-render does not redraw the scene. `?levels=L2,V5` still works in development.
- [ ] **Step 2:** `npx vitest run tests/unit/draw.test.ts tests/unit/state.test.ts tests/unit/art.test.ts` → FAIL
- [ ] **Step 3:** Implement
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** Commit `feat: climb Postgres Cliffs`

### Task 7: Browser tests

**Files:** Create `tests/e2e/answers.spec.ts`; adjust `slice.spec.ts` for four levels

- [ ] **Step 1: Write tests** on desktop and phone (390 px): solve L2 by typing and Enter; L5 and V5 by tap, and by keyboard on desktop; P1 with real SQL; P1's broken query gives the disaster; a typo shows the real error and keeps the text; `SELECT pg_sleep(60)` on P3 gives "try again" within 8 s and the next run works; blocking `**/*.wasm` still lets the reference answer pass; a whole climb reaches the sunset; no sideways scrolling; no request leaves localhost; a climb of `?levels=M1,M6` downloads no Postgres file.
- [ ] **Step 2:** `npx playwright test` → PASS, including all plan 1 tests. Break the judge on purpose once to see P1 fail, then restore it.
- [ ] **Step 3:** `npm run build`, serve `dist`, repeat the P1 test against it → PASS (worker and wasm paths work in production)
- [ ] **Step 4:** Commit `test: end-to-end answers and Postgres`
