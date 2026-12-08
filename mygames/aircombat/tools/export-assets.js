// Writes the stand-in art to aircombat/assets/*.png, the asset list (ASSETS.md, assets.json)
// and aircombat-assets.zip, all from the manifest in assets.js.
//
//   node aircombat/tools/export-assets.js            # write list + zip, keep any PNGs already in assets/
//   node aircombat/tools/export-assets.js --png      # also (re)write every stand-in PNG
//
// Needs Playwright (Chromium) and the `zip` command.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets');
const writePng = process.argv.includes('--png');

(async () => {
  const browser = await chromium.launch(process.env.AIRCOMBAT_CHROMIUM ? { executablePath: process.env.AIRCOMBAT_CHROMIUM } : {});
  const page = await browser.newPage();
  await page.goto('file://' + path.join(ROOT, 'assets.html'));
  const data = await page.evaluate(() => {
    const { ASSETS, STYLE, fullPrompt, makePlaceholder } = window.AIRCOMBAT_ASSETS;
    return { STYLE, items: ASSETS.map(a => ({
      key: a.key, file: a.file, group: a.group, width: a.w, height: a.h,
      make_width: a.w * 4, make_height: a.h * 4, facing: a.facing,
      turret_mounts: a.mounts || undefined, description: a.prompt, prompt: fullPrompt(a),
      png: makePlaceholder(a, 4).toDataURL('image/png'),
    })) };
  });
  await browser.close();

  fs.mkdirSync(OUT, { recursive: true });
  let wrote = 0;
  for (const it of data.items) {
    const f = path.join(OUT, it.file);
    if (writePng || !fs.existsSync(f)) { fs.writeFileSync(f, Buffer.from(it.png.split(',')[1], 'base64')); wrote++; }
    delete it.png;
  }

  fs.writeFileSync(path.join(ROOT, 'assets.json'), JSON.stringify({ game: 'Aircombat', style: data.STYLE, folder: 'aircombat/assets/', assets: data.items }, null, 2) + '\n');

  const md = [];
  md.push('# Aircombat – art asset list', '');
  md.push('Every picture used by the game. Make each one as a **PNG with alpha** (ocean tile is opaque) at the "Make it" size (4× the in-game size),',
    'keep the same proportions and facing direction, and save it with the exact file name into `aircombat/assets/`.',
    'The game draws every picture at its in-game size, so a bigger, sharper image simply looks better.', '');
  md.push('## How to use with ChatGPT', '',
    '1. Upload this file and the current PNG of the asset you want (they are in the `assets/` folder of this zip).',
    '2. Paste the prompt for that asset. Ask for one image at a time.',
    '3. Check the background is transparent and the nose / front faces the listed direction.',
    '4. Save it with the same file name and replace the old one in `aircombat/assets/`.', '',
    'Tip: use the player sprite as the style reference first, then ask ChatGPT to keep "the same art style as the player plane" for the rest so everything matches.', '');
  md.push('## Shared style (already included in each prompt below)', '', '> ' + data.STYLE, '');
  md.push('## Summary', '', '| File | Group | In game | Make it | Facing |', '|---|---|---|---|---|');
  data.items.forEach(a => md.push(`| \`${a.file}\` | ${a.group} | ${a.width}×${a.height} | ${a.make_width}×${a.make_height} | ${a.facing} |`));
  md.push('');
  let group = '';
  data.items.forEach(a => {
    if (a.group !== group) { group = a.group; md.push(`## ${group}`, ''); }
    md.push(`### ${a.file}`, '', `- In game: ${a.width}×${a.height} px · Make it: **${a.make_width}×${a.make_height} px**, ${a.key === 'ocean_tile' ? 'opaque PNG' : 'transparent PNG'}`, `- Facing: ${a.facing}`);
    if (a.turret_mounts) md.push(`- Turret mounts (x, y as fractions of width/height): ${a.turret_mounts.map(([x, y]) => `(${x}, ${y})`).join(', ')}`);
    md.push('', 'Prompt:', '', '```', a.prompt, '```', '');
  });
  fs.writeFileSync(path.join(ROOT, 'ASSETS.md'), md.join('\n'));

  const zip = path.join(ROOT, 'aircombat-assets.zip');
  if (fs.existsSync(zip)) fs.unlinkSync(zip);
  execFileSync('zip', ['-q', '-r', 'aircombat-assets.zip', 'ASSETS.md', 'assets.json', 'assets'], { cwd: ROOT });
  console.log(`${data.items.length} assets listed, ${wrote} PNGs written, zip updated.`);
})();
