// Theme registry. Keep in step with css/themes.css.
export const THEMES = [
  { id: 'graphite', name: 'Graphite', swatch: '#1A1A24', meta: '#0B0B0F' },
  { id: 'midnight', name: 'Midnight', swatch: '#1B2747', meta: '#070A12' },
  { id: 'ink', name: 'Ink', swatch: '#000000', meta: '#000000' },
  { id: 'dusk', name: 'Dusk', swatch: '#3A2530', meta: '#100C0F' },
  { id: 'paper', name: 'Paper', swatch: '#EEECE7', meta: '#EEECE7' },
];

export function initThemePicker(el) {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = id => {
    const th = THEMES.find(x => x.id === id) || THEMES[0];
    root.dataset.theme = th.id;
    if (meta) meta.content = th.meta;
    el.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.theme === th.id)));
    try { localStorage.setItem('aiw-theme', th.id); } catch (e) {}
  };
  for (const th of THEMES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.dataset.theme = th.id;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', `${th.name} theme`);
    b.title = th.name;
    b.style.setProperty('--sw', th.swatch);
    b.addEventListener('click', () => apply(th.id));
    el.appendChild(b);
  }
  apply(root.dataset.theme);
}
