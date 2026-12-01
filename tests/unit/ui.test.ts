import { MYSQL_LEVELS } from '../../src/content/mysql';
import { mountApp } from '../../src/ui/app';
import type { AppHandle } from '../../src/ui/app';
import { dropPiece, removePiece } from '../../src/ui/pieces';

const m1 = MYSQL_LEVELS[0]!;
const m2 = MYSQL_LEVELS[1]!;
const m6 = MYSQL_LEVELS[5]!;
const GE = "created_at >= '2026-11-30'";
const LT = "created_at < '2026-12-01'";

let root: HTMLElement;
let app: AppHandle;

function mount(levels = [m1, m6]): void {
  root = document.createElement('div');
  document.body.replaceChildren(root);
  app = mountApp(root, { levels, rng: () => 0.5 });
}
const buttons = (): HTMLButtonElement[] => [...root.querySelectorAll('button')];
function button(label: string): HTMLButtonElement {
  const found = buttons().find((b) => b.textContent === label);
  if (!found) throw new Error(`No button "${label}" among: ${buttons().map((b) => b.textContent).join(' | ')}`);
  return found;
}
const press = (...labels: string[]): void => labels.forEach((l) => button(l).click());
const zone = (name: string): string[] =>
  [...root.querySelectorAll(`[data-zone="${name}"] button`)].map((b) => b.textContent ?? '');

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  app.destroy();
  vi.useRealTimers();
});

test('the right pieces show the success line', () => {
  mount();
  press(GE, 'AND', LT, 'Try the fix');
  expect(root.querySelector('[role="status"]')!.textContent).toContain(m1.success);
  press('Climb on');
  expect(app.getState().index).toBe(1);
});

test('a wrong set shows the disaster and lets the player try again', () => {
  mount();
  press('OR', 'Try the fix');
  const status = root.querySelector('[role="status"]')!;
  expect(status.textContent).toContain('every order ever placed');
  expect(document.activeElement).toBe(status);
  press('Try again');
  expect(app.getState().phase).toBe('playing');
});

test('a wrong choice shows its reason', () => {
  mount([m2]);
  press('More triggers', 'Try the fix');
  expect(root.querySelector('[role="status"]')!.textContent).toContain('Row events must find each row');
});

test('activating a placed piece returns it to the bank', () => {
  mount();
  press('AND');
  expect(zone('answer')).toEqual(['AND']);
  expect(zone('bank')).not.toContain('AND');
  press('AND');
  expect(zone('answer')).toEqual([]);
  expect(zone('bank')).toContain('AND');
});

test('focus stays on a piece after it moves, for keyboard players', () => {
  mount();
  button('AND').focus();
  press('AND');
  expect(document.activeElement?.textContent).toBe('AND');
});

test('placed pieces survive eating hay', () => {
  mount();
  press('AND', 'Eat hay (3 left)');
  expect(zone('answer')).toEqual(['AND']);
});

test('placed pieces survive a wrong try', () => {
  mount();
  press('OR', 'Try the fix', 'Try again');
  expect(zone('answer')).toEqual(['OR']);
});

test('hay counts down, shows hints and runs out', () => {
  mount();
  press('Eat hay (3 left)');
  expect(root.textContent).toContain(m1.hay[0]);
  press('Eat hay (2 left)', 'Eat hay (1 left)');
  expect(root.textContent).toContain(`Answer: ${GE} AND ${LT}`);
  expect(button('Eat hay (0 left)').getAttribute('aria-disabled')).toBe('true');
});

test('focus stays on the hay button when the last bale is eaten', () => {
  mount();
  button('Eat hay (3 left)').focus();
  press('Eat hay (3 left)', 'Eat hay (2 left)', 'Eat hay (1 left)');
  expect(document.activeElement?.textContent).toBe('Eat hay (0 left)');
});

test('each hint is written into an announcer that outlives redraws', () => {
  mount();
  const announcer = root.querySelector('[data-part="announcer"]')!;
  expect(announcer.getAttribute('aria-live')).toBe('polite');
  press('Eat hay (3 left)');
  expect(announcer.textContent).toBe(m1.hay[0]);
  press('Eat hay (2 left)');
  expect(root.querySelector('[data-part="announcer"]')).toBe(announcer);
  expect(announcer.textContent).toContain(m1.hay[1]);
});

test('nothing can be submitted before an answer exists', () => {
  mount();
  expect(button('Try the fix').disabled).toBe(true);
  press('AND');
  expect(button('Try the fix').disabled).toBe(false);
});

test('a chosen option is marked by more than color', () => {
  mount([m2]);
  press('A primary key');
  expect(button('A primary key').getAttribute('aria-pressed')).toBe('true');
});

test('the order of options does not change while a level is played', () => {
  mount([m2]);
  const before = zone('options');
  press('Eat hay (3 left)', 'More triggers', 'Try the fix', 'Try again');
  expect(zone('options')).toEqual(before);
});

test('level text is never read as markup', () => {
  mount([{ ...m2, scene: '<img src=x>' }]);
  expect(root.querySelector('.panel img')).toBeNull();
  expect(root.textContent).toContain('<img src=x>');
});

test('a panic level counts down in numbers and can be switched off', () => {
  mount([m6]);
  vi.advanceTimersByTime(3000);
  expect(root.querySelector('[data-part="seconds"]')!.textContent).toBe('27 s');
  press('Timer off');
  vi.advanceTimersByTime(5000);
  expect(app.getState().secondsLeft).toBe(27);
  press('Timer on');
  vi.advanceTimersByTime(1000);
  expect(app.getState().secondsLeft).toBe(26);
});

test('a tick does not steal keyboard focus', () => {
  mount([m6]);
  const option = button('rm binlog.*');
  option.focus();
  vi.advanceTimersByTime(1000);
  expect(document.activeElement).toBe(option);
});

test('fainting says so and restarts the clock', () => {
  mount([m6]);
  vi.advanceTimersByTime(30000);
  expect(root.textContent).toContain('Pixel fainted');
  expect(root.querySelector('[data-part="seconds"]')!.textContent).toBe('30 s');
});

test('a calm level has no timer', () => {
  mount([m2]);
  expect(root.querySelector('[data-part="seconds"]')).toBeNull();
});

test('destroy leaves no running timer', () => {
  mount();
  app.destroy();
  expect(vi.getTimerCount()).toBe(0);
});

test('a dragged piece lands where it was dropped, and can be dragged away', () => {
  expect(dropPiece([1, 2], 5, 1)).toEqual([1, 5, 2]);
  expect(dropPiece([1, 2, 3], 1, 2)).toEqual([2, 1, 3]);
  expect(dropPiece([1, 2, 3], 1, 3)).toEqual([2, 3, 1]);
  expect(dropPiece([1, 2, 3], 3, 0)).toEqual([3, 1, 2]);
  expect(dropPiece([1, 2], 5, undefined)).toEqual([1, 2, 5]);
  expect(removePiece([1, 2], 1)).toEqual([2]);
});
