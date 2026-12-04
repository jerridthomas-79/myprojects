// One shared requestAnimationFrame loop for every preview.
// Each subscriber is throttled to its own frame rate.
const subs = new Set();
let raf = 0;

function tick(now) {
  raf = 0;
  for (const s of subs) {
    if (s.last < 0) s.last = now - Math.random() * s.interval; // stagger start
    if (now - s.last >= s.interval - 1.5) {
      s.last = now;
      s.fn(now);
    }
  }
  if (subs.size) raf = requestAnimationFrame(tick);
}

export function subscribe(fn, fps = 60) {
  const s = { fn, interval: 1000 / fps, last: -1 };
  subs.add(s);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => subs.delete(s);
}
