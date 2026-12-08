// One shared requestAnimationFrame loop for every preview.
// Each subscriber is throttled to its own frame rate. If a frame's drawing work
// runs long, low-priority subscribers (box previews) are slowed down until it recovers.
const subs = new Set();
let raf = 0;
let cost = 0; // smoothed ms of drawing per frame
let slow = 1; // interval multiplier for box previews (1 = full speed)

function tick(now) {
  raf = 0;
  const t0 = performance.now();
  for (const s of subs) {
    if (s.last < 0) s.last = now - Math.random() * s.interval; // stagger start
    const interval = s.interval * (s.priority ? 1 : slow);
    if (now - s.last >= interval - 1.5) {
      s.last = now;
      s.fn(now);
    }
  }
  cost = cost * .9 + (performance.now() - t0) * .1;
  slow = cost > 10 ? Math.min(2, slow + .02) : cost < 6 ? Math.max(1, slow - .02) : slow;
  if (subs.size) raf = requestAnimationFrame(tick);
}

// priority: true for the full-screen preview (never slowed)
export function subscribe(fn, fps = 60, priority = false) {
  const s = { fn, interval: 1000 / fps, last: -1, priority };
  subs.add(s);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => subs.delete(s);
}
