// Expand / collapse a widget to a full-screen panel, browse between widgets.
const DURATION = 400;
const EASE = 'cubic-bezier(.2,.8,.2,1)';

export function createFullscreen({ items, registry, reducedMotion, onOpen, onClose }) {
  const root = document.getElementById('full');
  const inner = root.querySelector('.full-inner');
  const canvas = root.querySelector('.full-canvas');
  const title = root.querySelector('.full-label');
  const playBtn = root.querySelector('.full-play');
  const pauseBtn = root.querySelector('[data-act="pause"]');
  const cat = root.querySelector('.full-cat');
  const desc = root.querySelector('.full-desc');
  const tryEl = root.querySelector('.full-try');
  const tags = root.querySelector('.full-tags');
  const controlsEl = root.querySelector('.full-controls');
  const speedEl = root.querySelector('.seg.speed');
  const hint = root.querySelector('.full-hint');
  const chromeEls = [root.querySelector('.full-top'), root.querySelector('.full-bottom')];

  let index = -1;
  let preview = null;
  let speed = 1;
  let paused = false;
  let animating = false;
  let ro = null;
  let hintShown = false;

  const isOpen = () => index >= 0;
  const rectFor = box => (box.querySelector('.face.front') || box).getBoundingClientRect();

  // Clip + uniform scale from the box's on-screen rect to the full viewport.
  function frames(r) {
    const vw = innerWidth, vh = innerHeight;
    const k = Math.max(r.width / vw, r.height / vh);
    const cx = r.left + r.width / 2 - vw / 2;
    const cy = r.top + r.height / 2 - vh / 2;
    const clipFrom = `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 6px)`;
    const clipTo = 'inset(0px 0px 0px 0px round 0px)';
    return {
      clip: [{ clipPath: clipFrom }, { clipPath: clipTo }],
      move: [{ transform: `translate(${cx}px, ${cy}px) scale(${k})` }, { transform: 'none' }],
    };
  }

  function buildControls(list) {
    controlsEl.replaceChildren();
    for (const c of list) {
      if (c.type === 'toggle') {
        const seg = document.createElement('div');
        seg.className = 'seg';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', c.label);
        for (const opt of c.options) {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = opt;
          b.setAttribute('aria-pressed', String(opt === c.value));
          b.addEventListener('click', () => {
            seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            c.onChange(opt);
            redrawIfStill();
          });
          seg.appendChild(b);
        }
        controlsEl.appendChild(seg);
      } else if (c.type === 'button') {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ctl-btn';
        b.textContent = c.label;
        b.addEventListener('click', () => {
          const next = c.onClick();
          if (typeof next === 'string') b.textContent = next;
          redrawIfStill();
        });
        controlsEl.appendChild(b);
      } else {
        const label = document.createElement('label');
        label.className = 'ctl';
        const span = document.createElement('span');
        span.textContent = c.label;
        const input = document.createElement('input');
        if (c.type === 'range') {
          Object.assign(input, { type: 'range', min: c.min, max: c.max, step: c.step ?? 'any', value: c.value });
        } else {
          Object.assign(input, { type: 'text', value: c.value, maxLength: c.maxLength || 14, spellcheck: false, autocomplete: 'off' });
          input.setAttribute('enterkeyhint', 'done');
          input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
        }
        input.addEventListener('input', () => {
          c.onChange(c.type === 'range' ? parseFloat(input.value) : input.value);
          redrawIfStill();
        });
        label.append(span, input);
        controlsEl.appendChild(label);
      }
    }
  }
  function redrawIfStill() { if (preview && !preview.running) preview.frame(); }

  // Create the full preview for items[i] and fill in the text.
  function mount(i) {
    if (preview) preview.destroy();
    index = i;
    const { widget, num } = items[i];
    root.style.setProperty('--accent', widget.accent);
    root.style.background = widget.palette[0];
    title.innerHTML = `<span class="n">${num} —</span> `;
    title.append(widget.name);
    cat.textContent = `${widget.category} · ${num}/${String(items.length).padStart(2, '0')}`;
    desc.textContent = widget.description;
    tryEl.innerHTML = '<b>TRY</b>';
    tryEl.append(widget.full);
    tags.replaceChildren(...widget.look.map(t => Object.assign(document.createElement('li'), { textContent: t })));

    preview = registry[widget.id].create(canvas, { mode: 'full', data: widget });
    preview.setSpeed(speed);
    buildControls(preview.controls);
    preview.resize();
    if (reducedMotion() || paused) { preview.frame(); setPaused(true); }
    else { preview.start(); setPaused(false); }
  }

  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.setAttribute('aria-label', p ? 'Play' : 'Pause');
    playBtn.hidden = !(p && reducedMotion());
  }
  function togglePause() {
    if (!preview) return;
    if (preview.running) { preview.stop(); setPaused(true); }
    else { preview.start(); setPaused(false); playBtn.hidden = true; }
  }

  async function open(i) {
    if (isOpen() || animating) return;
    animating = true;
    const box = items[i].el;
    const r = rectFor(box);
    root.hidden = false;
    document.body.classList.add('locked');
    onOpen && onOpen();
    paused = false;
    mount(i);
    ro = new ResizeObserver(() => preview && preview.resize());
    ro.observe(canvas);

    const f = frames(r);
    const dur = reducedMotion() ? 0 : DURATION;
    const anims = [
      root.animate(f.clip, { duration: dur, easing: EASE }),
      inner.animate(f.move, { duration: dur, easing: EASE }),
      ...chromeEls.map(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-out', delay: dur * .4, fill: 'backwards' })),
    ];
    root.querySelector('.full-close').focus({ preventScroll: true });
    if (!hintShown && matchMedia('(hover: hover)').matches) {
      hintShown = true;
      hint.classList.add('show');
      setTimeout(() => hint.classList.remove('show'), 3200);
    }
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
    animating = false;
  }

  function go(delta) {
    if (!isOpen() || animating) return;
    const n = (index + delta + items.length) % items.length;
    mount(n);
    canvas.classList.remove('swap');
    void canvas.offsetWidth;
    canvas.classList.add('swap');
  }

  async function close() {
    if (!isOpen() || animating) return;
    animating = true;
    const box = items[index].el;
    // the box may be off screen after browsing: bring it into view first
    const br = box.getBoundingClientRect();
    if (br.bottom < 0 || br.top > innerHeight) box.scrollIntoView({ block: 'center' });
    const f = frames(rectFor(box));
    const dur = reducedMotion() ? 0 : DURATION * .85;
    const startT = inner.style.transform || 'none', startO = inner.style.opacity || '1';
    inner.style.transform = '';
    inner.style.opacity = '';
    const anims = [
      root.animate([...f.clip].reverse(), { duration: dur, easing: EASE, fill: 'forwards' }),
      inner.animate([{ transform: startT, opacity: startO }, { ...f.move[0], opacity: 1 }], { duration: dur, easing: EASE, fill: 'forwards' }),
    ];
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
    preview.destroy();
    preview = null;
    ro && ro.disconnect();
    ro = null;
    root.hidden = true;
    anims.forEach(a => a.cancel());
    document.body.classList.remove('locked');
    controlsEl.replaceChildren();
    index = -1;
    animating = false;
    box.focus({ preventScroll: true });
    onClose && onClose();
  }

  function save() {
    if (!preview) return;
    const name = items[index].widget.id;
    canvas.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `aiwidget-${name}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  }

  root.querySelector('.full-tools').addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'close') close();
    else if (act === 'prev') go(-1);
    else if (act === 'next') go(1);
    else if (act === 'pause') togglePause();
    else if (act === 'save') save();
  });
  playBtn.addEventListener('click', togglePause);
  speedEl.addEventListener('click', e => {
    const b = e.target.closest('[data-speed]');
    if (!b) return;
    speed = parseFloat(b.dataset.speed);
    speedEl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    preview && preview.setSpeed(speed);
  });

  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    const typing = e.target.matches && e.target.matches('input[type="text"]');
    if (e.key === 'Escape') { e.preventDefault(); typing ? e.target.blur() : close(); }
    else if (typing) return;
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); togglePause(); }
    else if (e.key === 's' || e.key === 'S') save();
    else if (e.key === 'Tab') trapFocus(e);
  });

  function trapFocus(e) {
    const els = [...root.querySelectorAll('button, input')].filter(el => !el.hidden && el.offsetParent !== null);
    if (!els.length) return;
    const first = els[0], last = els[els.length - 1];
    if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // Touch: swipe down closes, swipe left/right browses. Gestures that start on
  // controls, or on a canvas that handles its own dragging, are ignored.
  let sy = 0, sx = 0, dy = 0, dx = 0, tracking = false, axis = null;
  root.addEventListener('touchstart', e => {
    if (!isOpen() || animating || e.touches.length !== 1) return;
    if (e.target.closest('.full-dock, .full-tools, button, input')) return;
    if (e.target === canvas && preview.capturesPointer) return;
    tracking = true; axis = null;
    sy = e.touches[0].clientY; sx = e.touches[0].clientX; dy = dx = 0;
  }, { passive: true });
  root.addEventListener('touchmove', e => {
    if (!tracking) return;
    dy = e.touches[0].clientY - sy;
    dx = e.touches[0].clientX - sx;
    if (!axis && Math.hypot(dx, dy) > 12) axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    if (axis === 'y' && dy > 0) {
      inner.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy / innerHeight, .3) * .25})`;
      inner.style.opacity = String(1 - Math.min(dy / innerHeight, .5));
    } else if (axis === 'x') {
      inner.style.transform = `translateX(${dx * .25}px)`;
    }
  }, { passive: true });
  root.addEventListener('touchend', () => {
    if (!tracking) return;
    tracking = false;
    if (axis === 'y' && dy > 110) close();
    else if (axis === 'x' && Math.abs(dx) > 70) { inner.style.transform = ''; go(dx < 0 ? 1 : -1); }
    else snapBack();
  });
  root.addEventListener('touchcancel', () => { tracking = false; snapBack(); });
  function snapBack() {
    if (!inner.style.transform) return;
    inner.animate([{ transform: inner.style.transform, opacity: inner.style.opacity || 1 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: EASE });
    inner.style.transform = '';
    inner.style.opacity = '';
  }

  return { open, close, get isOpen() { return isOpen(); } };
}
