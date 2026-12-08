// 3D box creation + stacking layout.

export function createBox(widget, index) {
  const num = String(index + 1).padStart(2, '0');
  const box = document.createElement('button');
  box.type = 'button';
  box.className = 'box';
  box.dataset.id = widget.id;
  box.setAttribute('aria-label', `${num}, ${widget.name}: ${widget.description} Opens full screen.`);
  box.style.cssText = `--i:${index};--accent:${widget.accent}`;
  box.innerHTML = `
    <span class="cube" aria-hidden="true">
      <span class="face top"></span>
      <span class="face right"></span>
      <span class="face front">
        <canvas></canvas>
        <span class="label"><span class="n">${num} —</span> ${escapeHtml(widget.name)}</span>
        <span class="play-glyph"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
      </span>
    </span>`;
  return { el: box, canvas: box.querySelector('canvas'), front: box.querySelector('.face.front') };
}

// Arrange boxes into stacks of `perStack`, each stack its own 3D group.
// Boxes are re-parented, not re-created, so their canvases keep running.
export function layoutStacks(scene, boxEls, perStack) {
  if (scene.dataset.per === String(perStack)) return false;
  scene.dataset.per = perStack;
  const focused = document.activeElement;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < boxEls.length; i += perStack) {
    const wrap = document.createElement('div');
    wrap.className = 'stack-wrap';
    const stack = document.createElement('div');
    stack.className = 'stack';
    for (const el of boxEls.slice(i, i + perStack)) stack.appendChild(el);
    wrap.appendChild(stack);
    frag.appendChild(wrap);
  }
  scene.replaceChildren(frag);
  if (focused && boxEls.includes(focused)) focused.focus({ preventScroll: true });
  return true;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
