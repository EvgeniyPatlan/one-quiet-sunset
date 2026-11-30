# Playable Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser game slice: MySQL Lake, two levels drawn from its six, Pixel hopping up after each, then the sunset.

**Architecture:** Level content is typed data. Pure functions check answers, draw levels and advance an immutable game state. A thin DOM layer renders state and sends actions; art is inline SVG lifted from the approved boards.

**Tech Stack:** TypeScript 5.9.3, Vite 5.4.21, Vitest 2.1.9 with happy-dom 15.11.7 and coverage-v8 2.1.9, Playwright 1.49.1. No UI framework. These versions run on the installed Node 18.19.1.

**Spec:** `docs/scenario.md`. **Art:** `docs/art/*.dc.html` (reference only; `Level`, `Poses`, `Sunset`, `Keepers`, `Camps`).

## Scope

| Plan | Delivers |
|---|---|
| **1 (this)** | MySQL Lake, Choice and Pieces answers, hay, panic timer, hop, tumble, sunset |
| 2 | Typing, Order and match-pairs answers; in-browser Postgres with the sandbox and 3-second limit |
| 3 | All 7 camps and 42 levels, whole-climb variety rules, last-climb avoidance, saving |
| 4 | Full camp art, keeper scenes, Pager lines, three-button summit, picnic, sound |

## Global Constraints

- Fun first. A wrong answer never ends the game; the goat falls to the bottom of *this ledge only*.
- Three hay bales per level: hay 1 nudges, hay 2 nudges harder, hay 3 shows the answer, which the player then enters.
- Panic timer: 30 seconds; at zero the goat faints and the timer restarts; nothing is lost; it can be switched off.
- Wrong answers show the disaster, then the level's Reason if it has one.
- Level copy is verbatim from `docs/scenario.md`. All text is separate from code (`src/content/`).
- Keyboard and touch both work; readable at 390 px width; nothing depends on color alone.
- Never use official database mascots or logos. The far mountain must not copy the Percona logo: full sun, snow tip, smaller mountains, as in `docs/art/Sunset.dc.html`.
- State is immutable. Files under 400 lines, functions under 50. Coverage at least 80%.
- No network requests at run time; fonts are bundled (`@fontsource/baloo-2`, `@fontsource/jetbrains-mono`).

## Review Focus

1. **Double-tap on "Try the fix"**: scores once; Pixel hops one ledge. (Task 4)
2. **Using hay 3, then answering wrong**: the answer stays visible and the player can retry. (Task 4)
3. **Panic time runs out while a disaster is showing**: no second fall; the timer is paused then. (Task 4)
4. **Keyboard-only player on a Pieces level**: can add, remove and submit without dragging. (Task 5)
5. **Reduced-motion setting on**: hops and tumbles become instant and the game still advances. (Task 6)

## File Structure

| File | Responsibility |
|---|---|
| `src/game/types.ts` | Level and state types |
| `src/content/mysql.ts`, `src/content/ui.ts` | Level data; interface copy |
| `src/game/check.ts`, `draw.ts`, `state.ts` | Checking, drawing, transitions (pure) |
| `src/ui/app.ts`, `levelView.ts`, `pieces.ts`, `choice.ts`, `summitView.ts` | Rendering and input |
| `src/art/goat.ts`, `scenes.ts` | SVG strings |
| `src/style.css`, `index.html`, `src/main.ts` | Shell |
| `tests/unit/*.test.ts`, `tests/e2e/slice.spec.ts` | Tests |

---

### Task 1: Project and MySQL Lake content

**Files:** Create `package.json`, `tsconfig.json` (strict), `vite.config.ts`, `index.html`, `.gitignore`, `src/game/types.ts`, `src/content/mysql.ts`; test `tests/unit/content.test.ts`

**Interfaces — Produces:**

```ts
export type LevelType = 'Quick' | 'Fix' | 'Write' | 'Build' | 'Detective' | 'Order' | 'Panic';
export interface ChoiceOption { readonly text: string; readonly disaster?: string } // no disaster = right answer
export type Answer =
  | { readonly kind: 'choice'; readonly options: readonly ChoiceOption[] }
  | { readonly kind: 'pieces'; readonly accepted: readonly (readonly string[])[];
      readonly decoys: readonly string[]; readonly disaster: string };
export interface Level {
  readonly id: string; readonly name: string; readonly type: LevelType;
  readonly scene: string; readonly code?: string; readonly task: string; readonly answer: Answer;
  readonly reason?: string; readonly hay: readonly [string, string]; readonly success: string;
}
export const MYSQL_LEVELS: readonly Level[]; // M1..M6 in order
```

- [ ] **Step 1:** `git init -b main && git add docs && git commit -m "docs: scenario and art"`, then `git checkout -b feat/playable-slice`. Create the config files, install the pinned versions, and add scripts `dev`, `build` (`tsc --noEmit && vite build`), `test` (`vitest run --coverage`, 80% threshold over `src/game`, `src/content`, `src/ui`), `e2e`.
- [ ] **Step 2: Failing test**

```ts
test('camp has M1 to M6', () => expect(MYSQL_LEVELS.map(l => l.id)).toEqual(['M1','M2','M3','M4','M5','M6']));
test('each choice has exactly one right option', () => { for (const l of MYSQL_LEVELS) if (l.answer.kind === 'choice')
  expect(l.answer.options.filter(o => !o.disaster)).toHaveLength(1); });
test('M1 accepts both condition orders', () => { const a = MYSQL_LEVELS[0].answer;
  expect(a.kind === 'pieces' && a.accepted).toEqual([
    ["created_at >= '2026-11-30'", 'AND', "created_at < '2026-12-01'"],
    ["created_at < '2026-12-01'", 'AND', "created_at >= '2026-11-30'"]]); });
test('no decoy is part of an accepted answer', () => { for (const l of MYSQL_LEVELS) if (l.answer.kind === 'pieces')
  for (const d of l.answer.decoys) expect(l.answer.accepted.flat()).not.toContain(d); });
```

- [ ] **Step 3:** `npm test` — FAIL, module not found.
- [ ] **Step 4:** Copy M1–M6 from the spec into `MYSQL_LEVELS`. Text a spec line puts in italics or quotes keeps its words. M1's query goes in `code`.
- [ ] **Step 5:** `npm test` — PASS. Commit `feat: add MySQL Lake levels`.

### Task 2: Answer checking

**Files:** Create `src/game/check.ts`; test `tests/unit/check.test.ts`

**Interfaces — Consumes:** `Level`. **Produces:**
`type Submission = { kind: 'choice'; index: number } | { kind: 'pieces'; pieces: readonly string[] }`;
`type Verdict = { ok: true } | { ok: false; disaster: string; reason?: string }`;
`checkAnswer(level: Level, s: Submission): Verdict` (throws `Error('Submission does not match level')` on a kind mismatch or bad index);
`answerText(level: Level): string`.

- [ ] **Step 1: Failing test**

```ts
const [m1, m2] = MYSQL_LEVELS;
test('M1 right in either order', () => { for (const p of [["created_at >= '2026-11-30'",'AND',"created_at < '2026-12-01'"],
  ["created_at < '2026-12-01'",'AND',"created_at >= '2026-11-30'"]])
  expect(checkAnswer(m1, { kind: 'pieces', pieces: p })).toEqual({ ok: true }); });
test('M1 with OR fails with its disaster', () => expect(checkAnswer(m1, { kind: 'pieces',
  pieces: ["created_at >= '2026-11-30'",'OR',"created_at < '2026-12-01'"] })).toMatchObject({ ok: false, disaster: expect.stringContaining('every order ever placed') }));
test('empty pieces fail', () => expect(checkAnswer(m1, { kind: 'pieces', pieces: [] }).ok).toBe(false));
test('M2 wrong option carries disaster and reason', () => { const i = m2.answer.kind === 'choice' ? m2.answer.options.findIndex(o => o.disaster) : -1;
  expect(checkAnswer(m2, { kind: 'choice', index: i })).toMatchObject({ ok: false, reason: expect.stringContaining('Row events') }); });
test('mismatch throws', () => expect(() => checkAnswer(m1, { kind: 'choice', index: 0 })).toThrow('Submission does not match level'));
test('answerText joins the first accepted answer', () => expect(answerText(m1)).toBe("created_at >= '2026-11-30' AND created_at < '2026-12-01'"));
```

- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: check answers`.

### Task 3: Drawing levels

**Files:** Create `src/game/draw.ts`; test `tests/unit/draw.test.ts`

**Interfaces — Produces:** `type Rng = () => number` (0 ≤ n < 1); `drawCamp(levels: readonly Level[], rng: Rng): readonly [Level, Level]` (gentle = first three, steep = last three); `shuffle<T>(xs: readonly T[], rng: Rng): readonly T[]`.

- [ ] **Step 1: Failing test:** over 500 draws with `Math.random`, the first id is in M1–M3, the second in M4–M6, and their `type` always differs; every id M1–M6 appears; `shuffle` returns the same members and leaves its input unchanged.
- [ ] **Step 2:** FAIL. **Step 3:** Implement: pick gentle, filter steep by type, pick. **Step 4:** PASS. **Step 5:** Commit `feat: draw camp levels`.

### Task 4: Game state

**Files:** Create `src/game/state.ts`; test `tests/unit/state.test.ts`

**Interfaces — Consumes:** Tasks 1–3. **Produces:**

```ts
export type Phase = 'playing' | 'disaster' | 'success' | 'summit';
export interface GameState { readonly levels: readonly Level[]; readonly index: number; readonly phase: Phase;
  readonly hayUsed: number; readonly hayLeftTotal: number; readonly disasters: readonly string[];
  readonly verdict?: Verdict; readonly timerOn: boolean; readonly secondsLeft: number; readonly faints: number }
export type Action = { type: 'submit'; submission: Submission } | { type: 'continue' } | { type: 'hay' }
  | { type: 'tick' } | { type: 'toggleTimer' };
export const PANIC_SECONDS = 30; export const HAY_PER_LEVEL = 3;
export function newGame(levels: readonly Level[]): GameState;
export function reduce(s: GameState, a: Action): GameState;
export function hints(s: GameState): readonly string[]; // 0–3; third is `Answer: ${answerText(level)}`
export function heightOf(s: GameState): number; // 800 + 200 × ledges passed; summit = 2800
```

- [ ] **Step 1: Failing tests**, one assertion group each:
  - right answer → `success`; `continue` → next level, `hayUsed` 0, and `hayLeftTotal` grows by `3 - hayUsed`; after the last level → `summit`
  - wrong answer → `disaster` and its text appended to `disasters`; `continue` → `playing` on the same level, `hayUsed` kept
  - `submit` outside `playing` returns the same state object (double-tap)
  - fourth `hay` changes nothing; after hay 3 and a wrong answer, `hints` still has three entries
  - `tick` lowers `secondsLeft` only on a Panic level, in `playing`, with `timerOn`; at zero `faints` +1 and `secondsLeft` 30, same level; no effect in `disaster`
  - `toggleTimer` off stops ticks
  - `reduce` never mutates: run on a deep-frozen state
  - `heightOf`: 800 at start, 1000 after one pass, 2800 at summit
- [ ] **Step 2:** FAIL. **Step 3:** Implement `reduce` with one small function per action. **Step 4:** PASS. **Step 5:** Commit `feat: game state`.

### Task 5: Level screen

**Files:** Create `src/ui/app.ts`, `levelView.ts`, `pieces.ts`, `choice.ts`, `src/content/ui.ts`, `src/style.css`, `src/main.ts`; test `tests/unit/ui.test.ts` (happy-dom)

**Interfaces — Consumes:** Task 4. **Produces:** `mountApp(root: HTMLElement, opts: { levels: readonly Level[]; rng: Rng }): { getState(): GameState; dispatch(a: Action): void; destroy(): void }`. `destroy` clears the one-second timer. `main.ts` calls it with `drawCamp(MYSQL_LEVELS, Math.random)`.

Layout and colors follow `docs/art/Level.dc.html`; below 760 px the panel stacks under the scene. Use `textContent` for all copy. Pieces are buttons: activating one in the bank appends it, activating one in the answer removes it; pointer drag is an addition on top. Choices and the piece bank are shuffled once per level. Results appear in a `role="status"` region that receives focus. The timer shows a number as well as a bar.

- [ ] **Step 1: Failing tests:** clicking M1's right pieces then "Try the fix" shows its success line; a wrong set shows disaster text and "Try again"; activating a placed piece returns it to the bank; hay button reads "Eat hay (2 left)" after one use; all controls are `<button>`; a Panic level shows "Timer off" and it stops the countdown (fake timers); `destroy()` leaves no running timer.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat: level screen`.

### Task 6: Art, hop, tumble and sunset

**Files:** Create `src/art/goat.ts`, `src/art/scenes.ts`, `src/ui/summitView.ts`; modify `src/ui/app.ts`, `levelView.ts`, `src/style.css`; test `tests/unit/art.test.ts`

**Interfaces — Produces:** `type Pose = 'ready' | 'happy' | 'confused' | 'paged' | 'headbutt' | 'tumble' | 'peace'`; `goatSvg(pose: Pose): string`; `lakeScene(ledge: 0 | 1): string`; `sunsetScene(hayLeft: number, lights: number): string`; `poseFor(s: GameState): Pose`.

Shapes come from `Poses`, `Level` and `Sunset` in `docs/art`. Success: happy, then a 700 ms arc up one ledge, and the sky warms a step. Disaster: 900 ms tumble to the bottom of the ledge, then confused. Faint: paged. The final card reads *"{n} incidents fixed. 0 pages. Uptime: one whole sunset."* with n = levels passed, plus hay left, funniest disaster (the last one; omitted if none) and "Climb again", which draws a new pair. Animation is decoration: state never waits for it, and `prefers-reduced-motion` removes it.

- [ ] **Step 1: Failing tests:** every pose returns one `<svg` with an `aria-label`; `peace` has no pager element (`data-part="pager"`) and `ready` has one; `poseFor` maps success→happy, disaster→tumble, summit→peace; `sunsetScene(4, 2)` has 2 `data-part="light"` and 4 `data-part="bale"`, and its sun is a single full `<circle data-part="sun">` that no mountain covers; at summit the card says "2 incidents fixed"; "Climb again" returns to `playing`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. For "no mountain covers", assert the sun circle (900, 334, r 88) keeps at least 86 px from every vertex and edge of elements marked `data-part="mountain"`.
- [ ] **Step 4:** PASS. **Step 5:** Commit `feat: art and sunset`.

### Task 7: End-to-end and visual check

**Files:** Create `playwright.config.ts`, `tests/e2e/slice.spec.ts`

In development builds only, `?levels=M1,M6` forces the pair; unknown ids fall back to a random draw.

- [ ] **Step 1: Tests:** full climb M1→M6→sunset by mouse at 1280×800; the same by keyboard only; by touch at 390×844 with no horizontal scroll; reduced motion reaches the sunset; no request leaves the local origin; no console errors.
- [ ] **Step 2:** `npx playwright install chromium && npm run e2e` — PASS.
- [ ] **Step 3:** Save screenshots of each pose, a level, a disaster and the sunset at both sizes. Compare with `docs/art`; fix anything misdrawn. This is the first time the art is actually checked.
- [ ] **Step 4:** `npm test && npm run build && npm run e2e` — all pass, coverage at least 80%. Commit `test: end-to-end slice`.
