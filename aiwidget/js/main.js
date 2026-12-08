// Boot, layout and interactions.
import { createBox, layoutStacks } from './stack.js';
import { createFullscreen } from './fullscreen.js';
import { registry } from './previews/index.js';
import { initThemePicker } from './themes.js';

initThemePicker(document.querySelector('.theme-picker'));

const scene = document.getElementById('scene');
const mobile = matchMedia('(max-width: 699px)');
const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = () => reducedMq.matches;

let widgets;
try {
  const res = await fetch('data/widgets.json');
  if (!res.ok) throw new Error(res.status);
  widgets = await res.json();
} catch (err) {
  scene.innerHTML = '<p class="foot">Could not load the widget list. Please reload the page.</p>';
  throw err;
}

const items = widgets.map((widget, i) => {
  const { el, canvas } = createBox(widget, i);
  const mod = registry[widget.id];
  const preview = mod.create(canvas, { mode: 'box', data: widget });
  return { widget, el, canvas, preview, num: String(i + 1).padStart(2, '0'), visible: false };
});

function layout() {
  layoutStacks(scene, items.map(it => it.el), mobile.matches ? 2 : 4);
}
layout();
mobile.addEventListener('change', layout);

const full = createFullscreen({
  items,
  registry,
  reducedMotion,
  onOpen: () => items.forEach(it => it.preview.stop()),
  onClose: () => items.forEach(sync),
});

function sync(it) {
  const run = it.visible && !full.isOpen && !reducedMotion();
  if (run) it.preview.start();
  else {
    it.preview.stop();
    if (reducedMotion()) it.preview.frame();
  }
}

// Keep canvas resolution in step with the box size.
const ro = new ResizeObserver(entries => {
  for (const e of entries) items.find(it => it.canvas === e.target)?.preview.resize();
});
// Pause previews that are off screen.
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    const it = items.find(x => x.el === e.target);
    if (!it) continue;
    it.visible = e.isIntersecting;
    sync(it);
  }
}, { rootMargin: '80px 0px' });

items.forEach((it, i) => {
  ro.observe(it.canvas);
  io.observe(it.el);
  it.el.addEventListener('click', () => full.open(i));
});

reducedMq.addEventListener('change', () => items.forEach(sync));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) items.forEach(it => it.preview.stop());
  else items.forEach(sync);
});
