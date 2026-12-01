const CALM = 0.6;

/** Calls back with the seconds since the last frame, until stopped. */
export function startLoop(step: (seconds: number) => void, calm: boolean): () => void {
  let last: number | undefined;
  let frame = 0;
  const tick = (now: number): void => {
    frame = requestAnimationFrame(tick);
    if (last !== undefined) step(((now - last) / 1000) * (calm ? CALM : 1));
    last = now;
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
