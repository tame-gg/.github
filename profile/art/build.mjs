// Builds every image in profile/assets except the avatar.
//   npm install && node build.mjs [output folder]
// Wide banners for the project READMEs:
//   node build.mjs --banners <output folder>
// Text-free scenes for the cards on tame.gg, plus a still of each for reduced motion:
//   node build.mjs --scenes <output folder>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, type, text, wordmark, kf, pixelRect, gridPath, icon, rng, ditherSky, cursor, pointer, svg, r1 } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const MODE = process.argv[2]?.startsWith('--') ? process.argv[2].slice(2) : 'profile';
const OUT = process.argv[MODE === 'profile' ? 2 : 3] ?? join(here, '..', 'assets');
mkdirSync(OUT, { recursive: true });
const { icons: ICON, lychee: LYCHEE } = JSON.parse(readFileSync(join(here, 'pixels.json'), 'utf8'));
const save = (name, s) => {
  writeFileSync(join(OUT, name), s);
  console.log(`${name.padEnd(22)} ${(s.length / 1024).toFixed(0)} KB`);
};

const NAVY = '#0E235E';
const SKY = '#ABE0FD';
const PALE = '#EEF5FF';
const DEEP = '#3A6CC0';
const PINK = '#F4B8DF';
const LAV = '#B7A8F8';
const VOID = '#050B22';
const GOLD = '#FFC857';

const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
const vgrad = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(list)}</linearGradient>`;

const THEME = {
  light: {
    sky: [[0, '#B7E3FB'], [0.33, '#ABE0FD'], [0.67, '#B7CAFA'], [1, '#E9C1E8']],
    ink: NAVY, soft: '#2A4585', accent: DEEP, dots: '#FFFFFF', dotO: 0.8, line: 'rgba(14,35,94,.28)',
    panel: NAVY, panelInk: PALE, panelSoft: SKY, hot: '#2B57C9',
    a: { fill: NAVY, edge: PALE, ink: SKY }, b: { fill: DEEP, edge: PALE, ink: '#FFFFFF' },
  },
  dark: {
    sky: [[0, '#050B22'], [0.4, '#0E235E'], [0.74, '#3A4AA6'], [1, '#A873BE']],
    ink: PALE, soft: '#B9CCF0', accent: SKY, dots: SKY, dotO: 0.34, line: 'rgba(214,232,255,.26)',
    panel: PALE, panelInk: NAVY, panelSoft: DEEP, hot: SKY,
    a: { fill: PALE, edge: NAVY, ink: NAVY }, b: { fill: SKY, edge: NAVY, ink: NAVY },
  },
};

/* ------------------------------------------------------------------ hero */

function hero(mode) {
  const T = THEME[mode];
  const [W, H, D] = [1200, 580, 18];
  const L = 60;
  const size = 151;
  const cap = size * 0.863; // Anton cap height
  const y1 = 318;
  const y2 = y1 + cap + 26;
  const l1 = type(F.anton, 'SMALL TEAM.', size, L, y1);
  const l2 = type(F.anton, 'USEFUL TOOLS.', size, L, y2);

  const sky = ditherSky({
    w: W, h: H, color: T.dots, opacity: T.dotO, seed: 11, dur: 16,
    density: (u, v, n) => (n - 0.5) * 1.9 + 0.1 + Math.max(0, u - 0.74) * 0.9 + Math.max(0, v - 0.72) * 0.75,
  });

  // Rulers, as on the site.
  let ticks = '';
  let nums = '';
  for (let x = 32; x < W; x += 32) ticks += `M${x} 0v${x % 128 ? 7 : 14}`;
  for (let y = 32; y < H; y += 32) ticks += `M0 ${y}h${y % 128 ? 7 : 14}`;
  for (let x = 128; x < W; x += 128) nums += type(F.mono, String(x), 12, x + 6, 16).d;

  // The frame a cursor draws beside line one. It cycles the projects.
  const fx = Math.round(l1.x + l1.w + 44);
  const fy = Math.round(y1 - cap - 46);
  const fw = W - 56 - fx;
  const fh = Math.round(cap + 46);
  const list = [
    ['FLAVOR', 'Every tailnet at once', 'flavor'],
    ['LYCHEE', 'Every network, one file', 'down'],
    ['POWERFLOW', 'Now in Kestrel', 'live'],
    ['NOTCHAGENT', 'AI agents in the notch', 'notchagent'],
    ['FRESHLOCK', 'Touch ID for any app', 'abyss'],
    ['KESTREL', '30 days of your machine', 'kestrel'],
  ];
  const [open, close] = [2.2, 16.6];
  const each = (close - open) / list.length;
  let css = sky.css;
  const slides = list
    .map(([name, line, ic], i) => {
      const a = open + i * each;
      const b = a + each;
      css += kf(`s${i}`, D, [[0, 'opacity:0;transform:translateY(14px)'], [a, 'opacity:0;transform:translateY(14px)'], [a + 0.3, 'opacity:1;transform:none'], [b - 0.2, 'opacity:1;transform:none'], [b, 'opacity:0;transform:translateY(-14px)'], [D, 'opacity:0;transform:translateY(-14px)']]);
      css += `.s${i}{opacity:${i ? 0 : 1};animation:s${i} ${D}s cubic-bezier(.2,.7,.2,1) infinite}`;
      return `<g class="s${i}">${icon(ICON[ic], 5, fx + 20, fy + 20, T.panelSoft)}${text(F.mono, `${i + 1}/${list.length}`, 17, fx + fw - 20, fy + 36, T.panelSoft, { anchor: 'end' })}${text(F.anton, name, 50, fx + 19, fy + 126, T.panelInk)}${text(F.inter, line, 18, fx + 20, fy + 154, T.panelSoft)}</g>`;
    })
    .join('');
  css += kf('fr', D, [[0, 'transform:scale(0)'], [1.1, 'transform:scale(0)'], [2, 'transform:none'], [16.7, 'transform:none'], [17.2, 'transform:scale(0)'], [D, 'transform:scale(0)']]);
  css += `.fr{transform-origin:${fx}px ${fy}px;animation:fr ${D}s cubic-bezier(.45,0,.55,1) infinite}`;

  // Cursor A draws the frame, idles beside it, then closes it.
  const p = (x, y) => `transform:translate(${r1(x)}px,${r1(y)}px)`;
  css += kf('ca', D, [[0, p(W + 60, fy + 40)], [1.1, p(fx, fy)], [2, p(fx + fw, fy + fh)], [2.9, p(fx + fw - 104, fy + fh + 40)], [9, p(fx + fw - 104, fy + fh + 40)], [9.9, p(fx + fw - 104, fy + fh + 78)], [15.6, p(fx + fw - 104, fy + fh + 78)], [16.6, p(fx + fw - 30, fy + fh - 20)], [17.2, p(fx + 10, fy + 10)], [D, p(W + 60, fy + 40)]]);
  css += `.ca{${p(fx + fw - 104, fy + fh + 40)};animation:ca ${D}s cubic-bezier(.5,0,.2,1) infinite}`;

  // Cursor B selects line two, recolours it, then runs along the letters.
  const box = { x: l2.x - 10, y: y2 - cap - 9, w: l2.w + 20, h: cap + 18 };
  css += kf('cb', D, [[0, p(850, H - 96)], [3.4, p(850, H - 96)], [4.4, p(box.x + 250, box.y + 96)], [5.3, p(box.x + 250, box.y + 96)], [6.3, p(box.x + box.w - 2, box.y + box.h - 2)], [9.6, p(box.x + box.w - 2, box.y + box.h - 2)], [10.6, p(box.x + 6, box.y + box.h - 8)], [11, p(box.x + 6, box.y + box.h - 8)], [13, p(box.x + box.w - 60, box.y + box.h - 8)], [14.4, p(850, H - 96)], [D, p(850, H - 96)]]);
  css += `.cb{${p(box.x + box.w - 2, box.y + box.h - 2)};animation:cb ${D}s cubic-bezier(.5,0,.2,1) infinite}`;
  css += kf('sel', D, [[0, 'opacity:0'], [4.7, 'opacity:0'], [4.8, 'opacity:1'], [9.7, 'opacity:1'], [9.9, 'opacity:0'], [D, 'opacity:0']]);
  css += `.sel{animation:sel ${D}s linear infinite}`;
  css += kf('hot', D, [[0, `fill:${T.ink}`], [6.6, `fill:${T.ink}`], [6.7, `fill:${T.hot}`], [15, `fill:${T.hot}`], [15.6, `fill:${T.ink}`], [D, `fill:${T.ink}`]]);
  css += kf('hop', D, [[0, 'transform:none'], [11, 'transform:none'], [11.2, 'transform:translateY(-26px)'], [11.45, 'transform:translateY(4px)'], [11.6, 'transform:none'], [D, 'transform:none']]);
  css += `.g path{animation:hop ${D}s ease-out infinite}.g{fill:${T.hot};animation:hot ${D}s linear infinite}`;
  const letters = l2.glyphs.map((d, i) => (d ? `<path style="animation-delay:${r1(i * 0.15)}s" d="${d}"/>` : '')).join('');

  const hs = 6;
  let handles = '';
  for (const hx of [box.x, box.x + box.w / 2, box.x + box.w]) for (const hy of [box.y, box.y + box.h / 2, box.y + box.h]) if (hx !== box.x + box.w / 2 || hy !== box.y + box.h / 2) handles += `M${r1(hx - hs)} ${r1(hy - hs)}h${hs * 2}v${hs * 2}h${-hs * 2}z`;
  const tag = `${Math.round(l2.w)} × ${Math.round(cap)}`;
  const tw = type(F.mono, tag, 16, 0, 0).w + 20;
  const sel = `<g class="sel"><rect x="${r1(box.x)}" y="${r1(box.y)}" width="${r1(box.w)}" height="${r1(box.h)}" stroke="${T.accent}" stroke-width="2.5"/><path d="${handles}" fill="${mode === 'light' ? '#fff' : NAVY}" stroke="${T.accent}" stroke-width="2.5"/><rect x="${r1(box.x + box.w / 2 - tw / 2)}" y="${r1(box.y + box.h + 13)}" width="${r1(tw)}" height="26" fill="${T.accent}"/>${text(F.mono, tag, 16, box.x + box.w / 2, box.y + box.h + 31.5, mode === 'light' ? '#fff' : NAVY, { anchor: 'middle' })}</g>`;

  const mark = wordmark(54, L, 92, T.ink, T.accent);
  const body = `<defs>${vgrad('bg', T.sky)}<clipPath id="c"><path d="${pixelRect(0, 0, W, H, 6, 3)}"/></clipPath></defs><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#bg)"/>${sky.svg}<path d="${ticks}" stroke="${T.line}" stroke-width="1.5"/><path d="${nums}" fill="${T.soft}" opacity=".65"/>${mark.svg}${text(F.interB, 'INDEPENDENT SOFTWARE', 19, W - 56, 86, T.ink, { anchor: 'end', track: 0.08 })}<path d="${l1.d}" fill="${T.ink}"/><g class="g">${letters}</g><path d="M${L} ${H - 64}H${W - 56}" stroke="${T.line}" stroke-width="1.5"/>${text(F.inter, 'Mac and desktop apps, networking and developer tools.', 24, L, H - 26, T.ink)}${sel}<g class="fr"><path d="${pixelRect(fx, fy, fw, fh, 5, 2)}" fill="${T.panel}"/>${slides}</g><g class="ca">${cursor('andrew', T.a)}</g><g class="cb">${cursor('kyle', T.b)}</g></g>`;
  return svg(W, H, 'tame.gg. Small team. Useful tools. Mac and desktop apps, networking and developer tools.', css, body);
}

/* --------------------------------------------------------- project cards */

const [CW, CH] = [600, 480];
/** One project scene: art in the top 340px, name and one line below. */
function card(name, line, { bg, ink, soft, dots, dotO = 0.5, seed = 3, css = '', art, defs = '' }) {
  const sky = ditherSky({ w: CW, h: CH, cell: 10, frames: 6, dur: 12, seed, scale: 8, color: dots, opacity: dotO, density: (u, v, n) => (n - 0.56) * 1.8 + Math.max(0, v - 0.6) * 0.35 });
  const body = `<defs>${vgrad('bg', bg)}<clipPath id="c"><path d="${pixelRect(0, 0, CW, CH, 5, 3)}"/></clipPath>${defs}</defs><g clip-path="url(#c)"><rect width="${CW}" height="${CH}" fill="url(#bg)"/>${sky.svg}${art}${text(F.anton, name.toUpperCase(), 74, 34, 424, ink)}${text(F.inter, line, 23, 35, 456, soft)}${icon(ICON.arrow, 4, CW - 68, 392, ink)}</g>`;
  return svg(CW, CH, `${name}: ${line}`, sky.css + css, body);
}

/** The same scene as a wide README banner: name on the left, art on the right. */
function banner(name, line, { bg, ink, soft, dots, dotO = 0.5, seed = 3, css = '', art, defs = '' }) {
  const [W, H] = [1200, 420];
  const sky = ditherSky({ w: W, h: H, frames: 6, dur: 13, seed, color: dots, opacity: dotO, density: (u, v, n) => (n - 0.55) * 1.9 + Math.max(0, v - 0.6) * 0.35 });
  const body = `<defs>${vgrad('bg', bg)}<clipPath id="c"><path d="${pixelRect(0, 0, W, H, 6, 3)}"/></clipPath>${defs}</defs><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#bg)"/>${sky.svg}${wordmark(44, 56, 84, ink, soft).svg}${text(F.anton, name.toUpperCase(), 116, 54, 312, ink)}${text(F.inter, line, 26, 57, 362, soft)}<g transform="translate(588 20) scale(1.06)">${art}</g></g>`;
  return svg(W, H, `${name}: ${line}`, sky.css + css, body);
}

/** Just the art. The middle 600 x 340 holds the scene; the rest is sky that a card may crop. */
function scene(name, line, { bg, dots, dotO = 0.5, seed = 3, css = '', art, defs = '' }) {
  const [W, H] = [900, 400];
  const sky = ditherSky({ w: W, h: H, frames: 6, dur: 13, seed, color: dots, opacity: dotO, density: (u, v, n) => (n - 0.55) * 1.9 + Math.max(0, v - 0.6) * 0.35 });
  return svg(W, H, `${name}: ${line}`, sky.css + css, `<defs>${vgrad('bg', bg)}${defs}</defs><rect width="${W}" height="${H}" fill="url(#bg)"/>${sky.svg}<g transform="translate(150 20)">${art}</g>`);
}

function flavor(card) {
  // Three networks, one computer in all of them.
  const R = 128;
  const cy = 168;
  const nets = [[172, SKY, 'WORK', 26], [300, PALE, 'HOME', 34], [428, PINK, 'LAB', 30]];
  const rand = rng(5);
  let css = '';
  let art = '';
  nets.forEach(([cx, col, , dur], i) => {
    css += `@keyframes o${i}{to{transform:rotate(${i % 2 ? -360 : 360}deg)}}.o${i}{transform-origin:${cx}px ${cy}px;animation:o${i} ${dur}s linear infinite}`;
    art += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}" fill-opacity=".13"/><circle class="o${i}" cx="${cx}" cy="${cy}" r="${R}" stroke="${col}" stroke-width="3" stroke-dasharray="10 8"/>`;
    // Devices ride the ring as pixel squares.
    let dev = '';
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + rand() * 0.5;
      const s = k % 3 ? 14 : 20;
      dev += `M${r1(cx + Math.cos(a) * R - s / 2)} ${r1(cy + Math.sin(a) * R - s / 2)}h${s}v${s}h${-s}z`;
    }
    art += `<path class="o${i}" d="${dev}" fill="${col}"/>`;
  });
  // Links from this computer into every network, all live at once.
  const ends = [[104, 112, SKY], [116, 236, SKY], [258, 76, PALE], [342, 76, PALE], [496, 112, PINK], [484, 236, PINK]];
  css += '@keyframes ln{to{stroke-dashoffset:-48}}.ln{animation:ln 1.1s linear infinite}@keyframes pg{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}';
  ends.forEach(([x, y, c], i) => {
    art += `<path d="M300 ${cy}L${x} ${y}" stroke="${c}" stroke-opacity=".35" stroke-width="3"/><path class="ln" style="animation-delay:${-i * 0.23}s" d="M300 ${cy}L${x} ${y}" stroke="${c}" stroke-width="6" stroke-dasharray="8 40"/>`;
    art += `<path style="transform-origin:${x}px ${y}px;animation:pg 2.2s ease-in-out ${-i * 0.37}s infinite" d="M${x - 11} ${y - 11}h22v22h-22z" fill="${c}"/>`;
  });
  art += `<path d="${pixelRect(262, cy - 34, 76, 68, 5, 2)}" fill="${GOLD}"/><g fill="${NAVY}" shape-rendering="crispEdges"><path d="M278 ${cy - 20}h44v28h-44zM270 ${cy + 13}h60v6h-60z"/></g><path fill="${GOLD}" d="M284 ${cy - 14}h32v16h-32z"/><path fill="${NAVY}" d="M288 ${cy - 9}h14v3h-14zM288 ${cy - 3}h22v3h-22z"/>`;
  for (const [cx, col, label] of nets.filter((n) => n[2] !== 'HOME')) art += text(F.mono, label, 18, cx + (cx < 300 ? -78 : 78), cy + 14, col, { anchor: 'middle', track: 0.08 });
  art += text(F.mono, 'HOME', 18, 300, cy + 107, PALE, { anchor: 'middle', track: 0.08 });
  return card('Flavor', 'Every tailnet connected, side by side.', { bg: [[0, '#0A1A4C'], [1, '#17357F']], ink: PALE, soft: SKY, dots: DEEP, dotO: 0.4, seed: 21, css, art });
}

function lychee(card) {
  // The download is the app's own pixel lychee, delivered as blocks over three networks.
  const D = 9;
  const N = 48;
  const T = 6; // cells per block
  const px = 6.5;
  const ox = 254;
  const oy = 22;
  const cells = Array.from({ length: N }, () => Array(N).fill(null));
  for (const [col, d] of LYCHEE) for (const m of d.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)/g)) for (let y = 0; y < +m[4]; y++) for (let x = 0; x < +m[3]; x++) cells[+m[2] + y][+m[1] + x] = col;
  const src = [['WI-FI', 78, NAVY], ['ETHERNET', 178, '#2B57C9'], ['USB', 278, '#C22F5B']];
  const rand = rng(9);
  let css = '';
  let art = '';
  const tiles = [];
  for (let ty = 0; ty < N / T; ty++) {
    for (let tx = 0; tx < N / T; tx++) {
      const by = {};
      for (let y = ty * T; y < ty * T + T; y++) {
        for (let x = tx * T; x < tx * T + T; x++) {
          const c = cells[y][x];
          if (!c) continue;
          const s = x;
          while (x + 1 < tx * T + T && cells[y][x + 1] === c) x++;
          (by[c] ??= []).push(`M${s} ${y}h${x + 1 - s}v1h${s - x - 1}z`);
        }
      }
      const n = Object.values(by).flat().length;
      if (n) tiles.push({ tx, ty, by, n, k: rand() });
    }
  }
  tiles.sort((a, b) => a.k - b.k);
  const slot = tiles.filter((t) => t.n > 3).map(({ tx, ty }) => `M${r1(ox + tx * T * px + 2)} ${r1(oy + ty * T * px + 2)}h${T * px - 4}v${T * px - 4}h${-(T * px - 4)}z`).join('');
  art += `<path d="${slot}" fill="#fff" fill-opacity=".32" stroke="${NAVY}" stroke-opacity=".22" stroke-width="2"/>`;
  css += kf('bk', D, [[0, 'opacity:0;transform:translate(var(--x),var(--y))'], [0.05, 'opacity:1;transform:translate(var(--x),var(--y))'], [0.75, 'opacity:1;transform:none'], [6, 'opacity:1;transform:none'], [6.3, 'opacity:0;transform:none'], [D, 'opacity:0;transform:none']]);
  css += `.bk{animation:bk ${D}s cubic-bezier(.3,.7,.3,1) infinite}`;
  const span = 3.4;
  tiles.forEach(({ tx, ty, by }, i) => {
    const [, sy] = src[i % 3];
    const cx = ox + (tx + 0.5) * T * px;
    const cyy = oy + (ty + 0.5) * T * px;
    const paths = Object.entries(by).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('');
    // The still frame (reduced motion) shows the finished fruit.
    art += `<g class="bk" style="--x:${r1(150 - cx)}px;--y:${r1(sy - cyy)}px;animation-delay:${r1(-D + (i / tiles.length) * span)}s"><g transform="translate(${ox} ${oy}) scale(${px})" shape-rendering="crispEdges">${paths}</g></g>`;
  });
  // Once every block has landed, one seamless copy covers the joins.
  css += kf('al', D, [[0, 'opacity:0'], [4.2, 'opacity:0'], [4.4, 'opacity:1'], [5.9, 'opacity:1'], [6, 'opacity:0'], [D, 'opacity:0']]) + `.al{animation:al ${D}s linear infinite}`;
  art += `<g class="al" transform="translate(${ox} ${oy}) scale(${px})" shape-rendering="crispEdges">${LYCHEE.map(([c, d]) => `<path fill="${c}" stroke="${c}" stroke-width=".08" d="${d}"/>`).join('')}</g>`;
  css += '@keyframes bl{0%,100%{opacity:1}50%{opacity:.25}}';
  src.forEach(([label, y, c], i) => {
    const w = type(F.mono, label, 19, 0, 0).w;
    art += `<path d="${pixelRect(30, y - 23, Math.round(w) + 56, 46, 4, 2)}" fill="${c}"/><path d="M46 ${y - 6}h12v12h-12z" fill="#fff" style="animation:bl ${0.7 + i * 0.22}s steps(2) infinite"/>${text(F.mono, label, 19, 70, y + 7, '#fff')}`;
  });
  return card('Lychee', 'One download, every network you have.', { bg: [[0, '#FBD3E6'], [1, '#F2A9CC']], ink: NAVY, soft: '#33265E', dots: '#fff', dotO: 0.75, seed: 4, css, art });
}

function powerflow(card) {
  // Ribbon widths are in proportion to watts: 96 in, 96 out.
  const k = 1.72;
  const outs = [['BATTERY', 55, NAVY], ['CHIP', 28, '#2B57C9'], ['SCREEN', 10, DEEP], ['FANS', 3, '#5B49C9']];
  const total = 96;
  let css = '@keyframes w{to{stroke-dashoffset:-56}}.w{animation:w 1.4s linear infinite}@keyframes gl{0%,100%{opacity:.8}50%{opacity:1}}';
  let art = '';
  const inY = 94;
  let a = inY;
  let b = 46;
  outs.forEach(([label, watts, c], i) => {
    const w = watts * k;
    const y0 = a + w / 2;
    const y1 = b + w / 2;
    const d = `M150 ${r1(y0)}C270 ${r1(y0)} 280 ${r1(y1)} 408 ${r1(y1)}`;
    art += `<path d="${d}" stroke="${c}" stroke-width="${r1(w)}"/>`;
    // Pixels of current run along each ribbon in lanes.
    const lanes = Math.max(1, Math.round(w / 17));
    for (let n = 0; n < lanes; n++) {
      const o = ((n + 0.5) / lanes - 0.5) * w;
      const s = Math.min(6, w * 0.7);
      art += `<path class="w" style="animation-delay:${r1(-(n * 0.53 + i * 0.3))}s" d="M150 ${r1(y0 + o)}C270 ${r1(y0 + o)} 280 ${r1(y1 + o)} 408 ${r1(y1 + o)}" stroke="${GOLD}" stroke-width="${r1(s)}" stroke-dasharray="${r1(s)} ${r1(56 - s)}"/>`;
    }
    const ty = Math.max(y1, b + 2);
    art += `<path fill="${c}" d="M408 ${r1(b)}h12v${r1(w)}h-12z"/>${text(F.mono, label, 18, 434, ty - (w > 30 ? 4 : -6), NAVY)}${w > 30 ? text(F.anton, `${watts}W`, 34, 434, ty + 32, NAVY) : text(F.mono, `${watts}W`, 18, 566, ty + 6, NAVY, { anchor: 'end' })}`;
    a += w;
    b += w + (i ? 26 : 30);
  });
  const h = total * k;
  art += `<path d="${pixelRect(34, inY - 6, 120, Math.round(h) + 12, 5, 2)}" fill="${NAVY}"/>`;
  const bolt = ['...##.', '..##..', '.##...', '#####.', '..##..', '.##...', '##....'];
  art += `<path style="animation:gl 1.4s ease-in-out infinite" shape-rendering="crispEdges" fill="${GOLD}" d="${gridPath(bolt, '#', 9, 68, inY + 22)}"/>${text(F.anton, '96W', 40, 94, inY + 138, PALE, { anchor: 'middle' })}`;
  return card('Powerflow', 'Now in Kestrel’s Battery view.', { bg: [[0, '#C9ECFE'], [1, '#93D2F8']], ink: NAVY, soft: '#1B3A80', dots: '#fff', dotO: 0.8, seed: 15, css, art });
}

function notchagent(card) {
  // The notch opens, an agent asks, a click answers.
  const D = 9;
  const cx = 300;
  const [nw, nh, pw, ph] = [150, 34, 420, 176];
  const ty = 40;
  const drop = (x, y, w, h, r) => `M${x - 10} ${y}h${w + 20}q-10 0 -10 10V${y + h - r}q0 ${r} ${-r} ${r}H${x + r}q${-r} 0 ${-r} ${-r}V${y + 10}q0 -10 -10 -10z`;
  let css = kf('n', D, [[0, `transform:scale(${r1(nw / pw * 100) / 100},${r1(nh / ph * 100) / 100})`], [1.2, `transform:scale(.36,.19)`], [1.6, 'transform:scale(1.03,1.04)'], [1.8, 'transform:none'], [6.4, 'transform:none'], [6.8, 'transform:scale(.36,.19)'], [D, 'transform:scale(.36,.19)']]);
  css += `.n{transform-origin:${cx}px ${ty}px;animation:n ${D}s cubic-bezier(.3,.8,.3,1) infinite}`;
  css += kf('q', D, [[0, 'opacity:0'], [1.7, 'opacity:0'], [2, 'opacity:1'], [4.7, 'opacity:1'], [4.8, 'opacity:0'], [D, 'opacity:0']]) + `.q{animation:q ${D}s linear infinite}`;
  css += kf('k', D, [[0, 'opacity:0'], [4.75, 'opacity:0'], [4.85, 'opacity:1'], [6.3, 'opacity:1'], [6.45, 'opacity:0'], [D, 'opacity:0']]) + `.k{opacity:0;animation:k ${D}s linear infinite}`;
  css += kf('m', D, [[0, 'transform:translate(470px,270px)'], [2.6, 'transform:translate(470px,270px)'], [4.1, 'transform:translate(448px,190px)'], [5.4, 'transform:translate(448px,190px)'], [6.8, 'transform:translate(470px,270px)'], [D, 'transform:translate(470px,270px)']]);
  css += `.m{transform:translate(448px,190px);animation:m ${D}s cubic-bezier(.5,0,.2,1) infinite}`;
  css += kf('h', D, [[0, `fill:${SKY}`], [4.3, `fill:${SKY}`], [4.4, 'fill:#fff'], [4.7, `fill:${SKY}`], [D, `fill:${SKY}`]]) + `.h{fill:${SKY};animation:h ${D}s linear infinite}`;
  css += '@keyframes d{0%,100%{opacity:1}50%{opacity:.2}}.d{animation:d 1s steps(2) infinite}@keyframes ty{to{stroke-dashoffset:-60}}';

  // A code window sits behind, still being typed.
  const code = [[0, 90, LAV], [1, 150, PALE], [1, 110, SKY], [2, 180, PALE], [2, 70, PINK], [1, 130, SKY], [0, 60, LAV]];
  css += '@keyframes cl{0%{transform:scaleX(0)}8%,100%{transform:none}}';
  const rows = code.map(([ind, w, c], i) => `<path style="transform-origin:${104 + ind * 24}px 0;animation:cl ${D}s steps(12) ${r1(-D + i * 0.8)}s infinite" d="M${104 + ind * 24} ${148 + i * 24}h${w}v10h${-w}z" fill="${c}" fill-opacity=".85"/>`).join('');
  const defs = `${vgrad('wall', [[0, '#7FC4F0'], [0.5, '#8FA6F2'], [1, '#E3A6DC']])}<clipPath id="scr"><path d="M44 338V56q0 -16 16 -16H540q16 0 16 16V338z"/></clipPath>`;
  const [px, py] = [cx - pw / 2, ty];
  const art = `<path d="M28 338V52q0 -28 28 -28H544q28 0 28 28V338z" fill="#1B2338"/><g clip-path="url(#scr)"><rect x="44" y="40" width="512" height="320" fill="url(#wall)"/><rect x="44" y="40" width="512" height="32" fill="#fff" fill-opacity=".28"/>${text(F.interB, 'Editor', 15, 66, 62, NAVY)}${text(F.interB, '9:41', 15, 536, 62, NAVY, { anchor: 'end' })}<path d="${pixelRect(80, 112, 440, 260, 4, 2)}" fill="#0B1634"/><path d="M96 126h9v9h-9zM112 126h9v9h-9zM128 126h9v9h-9z" fill="#4A5F9C"/>${rows}</g><path class="n" d="${drop(px, py, pw, ph, 26)}" fill="#000"/><path d="${drop(cx - nw / 2, ty, nw, nh, 12)}" fill="#000"/><g class="q"><path class="d" d="M118 98h14v14h-14z" fill="${GOLD}"/>${text(F.interB, 'Agent wants to run', 20, 144, 112, '#fff')}<path d="${pixelRect(116, 126, 368, 34, 3, 1)}" fill="#fff" fill-opacity=".1"/>${text(F.mono, '$ npm test', 18, 130, 149, SKY)}<path d="${pixelRect(116, 170, 178, 34, 3, 2)}" fill="#fff" fill-opacity=".16"/>${text(F.interB, 'Deny', 18, 205, 193.5, '#fff', { anchor: 'middle' })}<path class="h" d="${pixelRect(306, 170, 178, 34, 3, 2)}"/>${text(F.interB, 'Allow', 18, 395, 193.5, NAVY, { anchor: 'middle' })}</g><g class="k"><path shape-rendering="crispEdges" fill="#8FE08A" d="${gridPath(['......##', '.....##.', '##..##..', '.####...', '..##....'], '#', 7, 118, 118)}"/>${text(F.interB, 'Tests passed', 26, 192, 144, '#fff')}</g><g class="m">${pointer(NAVY, '#fff')}</g>`;
  return card('NotchAgent', 'Your AI agents, live in the notch.', { bg: [[0, '#060D28'], [1, '#101E4C']], ink: PALE, soft: SKY, dots: DEEP, dotO: 0.35, seed: 30, css, art, defs });
}

function kestrel(card) {
  // One row per app, one column per day, a scan passing over the month.
  const D = 8;
  const apps = [['Browser', 0.74], ['Editor', 0.62], ['Chat', 0.42], ['Music', 0.5], ['Backups', 0.42]];
  const n = 30;
  const [x0, y0, c, gx, gy] = [168, 56, 11, 2, 56];
  const rand = rng(77);
  const tone = ['.10', '.28', '.5', '.76', '1'];
  const by = tone.map(() => '');
  let peak = '';
  let art = '';
  let css = '';
  apps.forEach(([name, base], j) => {
    const y = y0 + j * gy;
    art += text(F.interB, name, 20, 36, y + 30, PALE);
    for (let i = 0; i < n; i++) {
      const wave = name === 'Backups' ? (i % 7 === 5 ? 1 : 0.06) : base + Math.sin(i * 0.9 + j) * 0.14 + (rand() - 0.5) * 0.4 - (i % 7 > 4 ? 0.22 : 0);
      const v = Math.min(1, Math.max(0.04, wave));
      // Each day is a small stack of pixels, taller when the app worked harder.
      const lit = Math.max(1, Math.round(v * 6));
      for (let q = 0; q < lit; q++) by[Math.min(4, lit - 1)] += `M${x0 + i * (c + gx)} ${y + 36 - q * 7}h${c}v5h${-c}z`;
      if (lit === 6) peak += `M${x0 + i * (c + gx)} ${y + 1}h${c}v5h${-c}z`;
    }
  });
  by.forEach((d, i) => { if (d) art += `<path d="${d}" fill="${SKY}" fill-opacity="${i ? tone[i] : '.3'}"/>`; });
  css += '@keyframes pk{0%,100%{opacity:1}50%{opacity:.35}}.pk{animation:pk 1.2s steps(2) infinite}';
  art += `<path class="pk" d="${peak}" fill="${GOLD}"/>`;
  const span = n * (c + gx);
  css += kf('sc', D, [[0, 'transform:none'], [5.5, `transform:translateX(${span - c - gx}px)`], [D, `transform:translateX(${span - c - gx}px)`]]) + `.sc{transform:translateX(${span - c - gx}px);animation:sc ${D}s linear infinite}`;
  art += `<g class="sc"><rect x="${x0 - 3}" y="${y0 - 9}" width="${c + 6}" height="${(gy * 5 - 4)}" fill="#fff" fill-opacity=".2"/><path d="M${x0 - 3} ${y0 - 9}h${c + 6}M${x0 - 3} ${y0 - 9 + (gy * 5 - 4)}h${c + 6}" stroke="#fff" stroke-width="4"/></g>`;
  art += text(F.mono, '30 DAYS AGO', 16, x0, 32, SKY) + text(F.mono, 'NOW', 16, x0 + span - gx, 32, SKY, { anchor: 'end' });
  return card('Kestrel', 'What every app did, for 30 days.', { bg: [[0, '#1C458E'], [1, '#2F63BC']], ink: PALE, soft: '#D4EEFE', dots: SKY, dotO: 0.22, seed: 41, css, art });
}

function freshlock(card) {
  // A window sits behind a pixel shutter until a fingerprint clears it.
  const D = 9;
  const [wx, wy, ww, wh] = [84, 34, 432, 288];
  let css = '';
  let art = `<path d="${pixelRect(wx - 6, wy - 6, ww + 12, wh + 12, 5, 3)}" fill="${NAVY}"/><path d="${pixelRect(wx, wy, ww, wh, 5, 2)}" fill="#F7FAFF"/><path d="M${wx + 20} ${wy + 15}h11v11h-11zM${wx + 38} ${wy + 15}h11v11h-11zM${wx + 56} ${wy + 15}h11v11h-11z" fill="${LAV}"/><path d="M${wx} ${wy + 40}h${ww}v2h${-ww}z" fill="${NAVY}" fill-opacity=".15"/>`;
  // What it protects: a private conversation.
  const chat = [[0, 190, 58], [1, 150, 102], [0, 230, 146], [1, 200, 190], [0, 120, 234]];
  art += chat.map(([me, w, y]) => `<path d="${pixelRect(me ? wx + ww - 24 - w : wx + 24, wy + y, w, 34, 4, 2)}" fill="${me ? '#2B57C9' : '#D9E2F8'}"/><path d="M${me ? wx + ww - 8 - w : wx + 40} ${wy + y + 14}h${w - 32}v6h${32 - w}z" fill="${me ? '#fff' : NAVY}" fill-opacity="${me ? 0.8 : 0.45}"/>`).join('');
  // Shutter tiles clear outward from the sensor, then close again.
  const s = 24;
  css += kf('t', D, [[0, 'opacity:1'], [3.6, 'opacity:1'], [3.7, 'opacity:0'], [6.7, 'opacity:0'], [6.8, 'opacity:1'], [D, 'opacity:1']]) + `.t{animation:t ${D}s linear infinite}`;
  const rand = rng(3);
  const cx = wx + ww / 2;
  const cy = wy + 42 + 123;
  const groups = {};
  for (let y = wy + 42; y < wy + wh - 1; y += s) {
    for (let x = wx; x < wx + ww; x += s) {
      const dist = Math.hypot(x + s / 2 - cx, y + s / 2 - cy) / 250;
      const g = Math.min(9, Math.round((dist + rand() * 0.22) * 8));
      const c = ['#14307A', '#183A8C', '#1E45A0', '#112A6B'][Math.floor(rand() * 4)];
      const h = Math.min(s, wy + wh - y);
      ((groups[g] ??= {})[c] ??= []).push(`M${x} ${y}h${s + 1}v${h + 1}h${-s - 1}z`);
    }
  }
  const tiles = Object.entries(groups).map(([g, by]) => `<g class="t" style="animation-delay:${r1(g * 0.09)}s">${Object.entries(by).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('')}</g>`).join('');
  const defs = `<clipPath id="win"><path d="${pixelRect(wx, wy, ww, wh, 5, 2)}"/></clipPath><clipPath id="fp"><rect class="up" x="${cx - 60}" y="${cy - 66}" width="120" height="132"/></clipPath>`;
  art += `<g clip-path="url(#win)" shape-rendering="crispEdges">${tiles}</g>`;
  // Fingerprint, drawn as pixel ridges, filled bottom to top while it reads.
  const g = 17;
  const ridge = Array.from({ length: g + 2 }, (_, j) => Array.from({ length: g }, (_, i) => {
    const dx = i - 8;
    const dy = j < 8 ? j - 8 : (j - 8) * 0.55;
    const r = Math.hypot(dx * 1.12, dy);
    if (r > 8.4) return '.';
    const wob = r + (j > 9 ? dx * 0.06 : 0);
    return Math.floor(wob) % 2 === 0 && !(j === 4 && i > 9 && i < 12) && !(j === 12 && i < 5) ? '#' : '.';
  }).join(''));
  const fp = gridPath(ridge, '#', 6, cx - 51, cy - 57);
  css += kf('up', D, [[0, 'transform:translateY(132px)'], [1.2, 'transform:translateY(132px)'], [2.9, 'transform:none'], [D, 'transform:none']]) + `.up{animation:up ${D}s cubic-bezier(.4,0,.4,1) infinite}`;
  css += kf('pr', D, [[0, 'opacity:1;transform:none'], [3.2, 'opacity:1;transform:none'], [3.35, 'opacity:1;transform:scale(1.12)'], [3.6, 'opacity:0;transform:scale(1.2)'], [7.5, 'opacity:0;transform:none'], [7.8, 'opacity:1;transform:none'], [D, 'opacity:1;transform:none']]) + `.pr{transform-origin:${cx}px ${cy}px;animation:pr ${D}s ease-out infinite}`;
  css += kf('ok', D, [[0, 'opacity:0'], [2.9, 'opacity:0'], [2.95, 'opacity:1'], [3.6, 'opacity:1'], [3.7, 'opacity:0'], [D, 'opacity:0']]) + `.ok{opacity:0;animation:ok ${D}s linear infinite}`;
  art += `<g class="pr" shape-rendering="crispEdges"><path d="${pixelRect(cx - 78, cy - 82, 156, 164, 6, 3)}" fill="${VOID}"/><path d="${fp}" fill="#3E5BA8"/><g clip-path="url(#fp)"><path d="${fp}" fill="${PINK}"/></g><path class="ok" d="${fp}" fill="#8FE08A"/></g>`;
  return card('FreshLock', 'Touch ID for any app on your Mac.', { bg: [[0, '#CFC9FF'], [1, '#B3B5F8']], ink: NAVY, soft: '#2B2F78', dots: '#fff', dotO: 0.7, seed: 52, css, art, defs });
}

function conduit(card) {
  // One pipe in, three servers out. The middle one drops, and its players go to the others until it is back.
  const D = 9;
  const [down, up] = [2.6, 6.4];
  const cy = 170;
  const outs = [['LOBBY', 78], ['GAMES', cy], ['BUILD', 262]];
  const lane = (y) => `M330 ${cy}C392 ${cy} 376 ${y} 436 ${y}`;
  let css = '@keyframes fl{to{stroke-dashoffset:-60}}.fl{animation:fl 1.1s linear infinite}@keyframes hb{0%,100%{opacity:1}50%{opacity:.3}}.hb{animation:hb 1s steps(2) infinite}';
  // `live` is on while all three serve; `re` only while the middle one is out.
  css += kf('lv', D, [[0, 'opacity:1'], [down, 'opacity:1'], [down + 0.1, 'opacity:0'], [up, 'opacity:0'], [up + 0.1, 'opacity:1'], [D, 'opacity:1']]) + `.lv{animation:lv ${D}s linear infinite}`;
  css += kf('re', D, [[0, 'opacity:0'], [down + 0.3, 'opacity:0'], [down + 0.5, 'opacity:1'], [up + 0.2, 'opacity:1'], [up + 0.4, 'opacity:0'], [D, 'opacity:0']]) + `.re{opacity:0;animation:re ${D}s linear infinite}`;
  css += kf('off', D, [[0, 'opacity:0'], [down, 'opacity:0'], [down + 0.1, 'opacity:1'], [up, 'opacity:1'], [up + 0.1, 'opacity:0'], [D, 'opacity:0']]) + `.off{opacity:0;animation:off ${D}s linear infinite}`;
  css += kf('sh', D, [[0, 'transform:none'], [down, 'transform:none'], [down + 0.1, 'transform:translateX(5px)'], [down + 0.2, 'transform:translateX(-5px)'], [down + 0.3, 'transform:translateX(3px)'], [down + 0.4, 'transform:none'], [D, 'transform:none']]) + `.sh{animation:sh ${D}s linear infinite}`;
  const flow = (d, c, delay) => `<path class="fl" style="animation-delay:${r1(delay)}s" d="${d}" stroke="${c}" stroke-width="12" stroke-dasharray="12 48"/>`;
  let art = `<path d="M-160 ${cy}H240" stroke="${NAVY}" stroke-opacity=".16" stroke-width="64"/>`;
  [[-20, NAVY, 0], [0, '#C22F5B', -0.4], [20, '#2B57C9', -0.75]].forEach(([o, c, dl]) => { art += flow(`M-160 ${cy + o}H240`, c, dl); });
  outs.forEach(([, y]) => { art += `<path d="${lane(y)}" stroke="${NAVY}" stroke-opacity=".16" stroke-width="30"/>`; });
  art += flow(lane(78), NAVY, 0) + flow(lane(262), '#2B57C9', -0.6);
  art += `<g class="lv">${flow(lane(cy), '#C22F5B', -0.3)}</g><g class="re">${flow(lane(78), '#C22F5B', -0.55)}${flow(lane(262), '#C22F5B', -0.05)}</g>`;
  // The proxy: the project's own mark in a navy block.
  art += `<path d="${pixelRect(214, cy - 62, 124, 124, 6, 2)}" fill="${NAVY}"/>${icon(['#......#', '.#....#.', '..####..', '..#oo#..', '..#oo#..', '..####..', '.#....#.', '#......#'], 10, 236, cy - 40, '#BFF1EA')}`;
  outs.forEach(([label, y], i) => {
    const box = pixelRect(436, y - 27, 122, 54, 4, 2);
    const face = (bg, dot, ink, blink) => `<path d="${box}" fill="${bg}"/><path class="${blink ? 'hb' : ''}" d="M452 ${y - 6}h12v12h-12z" fill="${dot}"/>${text(F.mono, label, 18, 476, y + 6.5, ink)}`;
    art += i === 1 ? `<g class="sh">${face(NAVY, '#8FE08A', '#fff', true)}<g class="off">${face('#C22F5B', '#fff', '#fff', false)}</g></g>` : face(NAVY, '#8FE08A', '#fff', true);
  });
  return card('Conduit', 'One proxy in front of every server.', { bg: [[0, '#C4F3EC'], [1, '#86D3DA']], ink: NAVY, soft: '#17406B', dots: '#fff', dotO: 0.75, seed: 61, css, art });
}

function palladium(card) {
  // Twenty ticks. The sweep takes the ones over the 50 ms line back under it.
  const D = 8;
  const n = 20;
  const [x0, w, gap, base, cell] = [40, 13, 6, 300, 10];
  const line = 160;
  const rand = rng(23);
  const stack = (i, h) => Array.from({ length: h }, (_, q) => `M${x0 + i * (w + gap)} ${base - (q + 1) * cell}h${w}v${cell - 3}h${-w}z`);
  const [t0, per] = [1.8, 0.1];
  let css = '@keyframes ja{0%,49%{opacity:1}50%,100%{opacity:0}}@keyframes jb{0%,49%{opacity:0}50%,100%{opacity:1}}@keyframes hb{0%,100%{opacity:1}50%{opacity:.3}}';
  css += kf('ho', D, [[0, 'opacity:0'], [0.05, 'opacity:1'], [t0, 'opacity:1'], [t0 + 0.05, 'opacity:0'], [D, 'opacity:0']]);
  css += kf('co', D, [[0, 'opacity:0'], [t0, 'opacity:0'], [t0 + 0.05, 'opacity:1'], [D - 2.2, 'opacity:1'], [D - 2.1, 'opacity:0'], [D, 'opacity:0']]);
  css += `.ho{opacity:0;animation:ho ${D}s linear infinite}.co{animation:co ${D}s linear infinite}.ja{animation:ja 1.1s linear infinite}.jb{opacity:0;animation:jb 1.1s linear infinite}`;
  let art = '';
  for (let i = 0; i < n; i++) {
    const hot = 9 + Math.round(rand() * 5 + Math.sin(i * 0.7) * 5 + 3);
    const cool = 4 + Math.round(rand() * 3);
    const rows = stack(i, Math.min(24, hot));
    const under = (base - line) / cell;
    const dl = `style="animation-delay:${r1(i * per - D)}s"`;
    art += `<g class="ho" ${dl}><path d="${rows.slice(0, under).join('')}" fill="${LAV}"/>${rows.length > under ? `<path d="${rows.slice(under).join('')}" fill="${PINK}"/>` : ''}</g>`;
    const top = `M${x0 + i * (w + gap)} ${base - (cool + 1) * cell}h${w}v${cell - 3}h${-w}z`;
    art += `<g class="co" ${dl}><path d="${stack(i, cool).join('')}" fill="${SKY}"/><path class="${i % 2 ? 'ja' : 'jb'}" style="animation-delay:${r1(-rand() * 1.1)}s" d="${top}" fill="${SKY}"/></g>`;
  }
  const span = n * (w + gap) - gap;
  art += `<path d="M${x0 - 12} ${line}H${x0 + span + 12}" stroke="${GOLD}" stroke-width="4" stroke-dasharray="12 8"/><path d="M${x0 - 12} ${base + 5}H${x0 + span + 12}" stroke="${LAV}" stroke-opacity=".5" stroke-width="4"/>`;
  art += text(F.mono, '50 MS', 17, x0 + span + 24, line + 6, GOLD);
  css += kf('sw', D, [[0, 'opacity:0;transform:none'], [t0 - 0.3, 'opacity:0;transform:none'], [t0 - 0.1, 'opacity:1;transform:none'], [t0 + n * per, `opacity:1;transform:translateX(${span}px)`], [t0 + n * per + 0.3, `opacity:0;transform:translateX(${span}px)`], [D, 'opacity:0;transform:none']]) + `.sw{opacity:0;animation:sw ${D}s linear infinite}`;
  art += `<path class="sw" d="M${x0 - 4} 44h8v${base - 34}h-8z" fill="#fff"/>`;
  // Ticks per second, the number that has to hold. It recovers as the sweep reaches the last tick.
  const ok = t0 + n * per;
  css += kf('lo', D, [[0, 'opacity:1'], [ok, 'opacity:1'], [ok + 0.01, 'opacity:0'], [D, 'opacity:0']]) + kf('hi', D, [[0, 'opacity:0'], [ok, 'opacity:0'], [ok + 0.01, 'opacity:1'], [D, 'opacity:1']]);
  css += `.lo{opacity:0;animation:lo ${D}s linear infinite}.hi{animation:hi ${D}s linear infinite}`;
  art += `<path d="${pixelRect(444, 188, 116, 122, 5, 2)}" fill="${SKY}"/>${['13', '20'].map((v, i) => text(F.anton, v, 66, 502, 262, NAVY, { anchor: 'middle', attr: `class="${i ? 'hi' : 'lo'}"` })).join('')}<path style="animation:hb 1s steps(2) infinite" d="M466 280h11v11h-11z" fill="${NAVY}"/>${text(F.mono, 'TPS', 18, 488, 292, NAVY)}`;
  return card('Palladium', 'A server fork that keeps its ticks on time.', { bg: [[0, '#1D1550'], [1, '#4A389C']], ink: PALE, soft: '#D9D2FF', dots: LAV, dotO: 0.24, seed: 72, css, art });
}

function silk(card) {
  // A world split into regions. Each one ticks at its own pace, on its own thread.
  const [mx, my, s] = [34, 36, 27];
  const map = ['aaaaabbbbb', 'aaaabbbbbb', 'aaaaabbbbb', 'aaaccbbbbd', 'accccccbdd', 'ccccccdddd', 'ccccccdddd', 'cccccddddd', 'cccccddddd', 'ccccdddddd'];
  const R = { a: ['#2B57C9', 1.7, 90, 212], b: ['#C22F5B', 2.3, 158, 70], c: [NAVY, 2.9, 226, 282], d: ['#7A4BD0', 2, 280, 142] };
  const rand = rng(14);
  let css = '@keyframes tk{0%{opacity:.95}30%,100%{opacity:0}}.tk{opacity:0}@keyframes th{to{stroke-dashoffset:-64}}';
  let art = `<path d="${pixelRect(mx - 9, my - 9, s * 10 + 16, s * 10 + 16, 5, 2)}" fill="#fff" fill-opacity=".55"/>`;
  const at = (c, r) => `M${mx + c * s} ${my + r * s}h${s - 2}v${s - 2}h${2 - s}z`;
  // Threads first, so they run out from under the map. They cross like a weave.
  const [xa, xb] = [mx + s * 10, 480];
  const keys = Object.keys(R);
  const strand = ([, , y0, y1]) => `M${xa - 20} ${y0}H${xa + 6}C${xa + 90} ${y0} ${xb - 96} ${y1} ${xb} ${y1}`;
  let threads = '';
  for (const k of keys) threads += `<path d="${strand(R[k])}" stroke="#FCDDA6" stroke-width="22"/><path d="${strand(R[k])}" stroke="${R[k][0]}" stroke-width="12"/><path style="animation:th ${r1(R[k][1] * 0.6)}s linear infinite" d="${strand(R[k])}" stroke="#fff" stroke-width="6" stroke-dasharray="10 54"/>`;
  art = threads + art;
  for (const k of keys) {
    const [col, dur] = R[k];
    let all = '';
    let soft = '';
    const wave = {};
    map.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== k) return;
      all += at(c, r);
      if (rand() < 0.35) soft += at(c, r);
      const p = Math.floor(rand() * 6);
      wave[p] = (wave[p] ?? '') + at(c, r);
    }));
    art += `<path d="${all}" fill="${col}"/><path d="${soft}" fill="#fff" fill-opacity=".14"/>`;
    for (const [p, d] of Object.entries(wave)) art += `<path class="tk" style="animation:tk ${dur}s linear ${r1(-dur + (p * dur) / 6)}s infinite" d="${d}" fill="#FFE9BF"/>`;
  }
  // Where each thread lands.
  css += '@keyframes hb{0%,100%{opacity:1}50%{opacity:.3}}';
  keys.map((k) => R[k]).sort((p, q) => p[3] - q[3]).forEach(([col, dur, , y], i) => {
    art += `<path d="${pixelRect(xb - 6, y - 24, 80, 48, 4, 2)}" fill="${col}"/><path style="animation:hb ${r1(dur / 2)}s steps(2) infinite" d="M${xb + 9} ${y - 6}h12v12h-12z" fill="#fff"/>${text(F.mono, `T${i + 1}`, 19, xb + 32, y + 7, '#fff')}`;
  });
  return card('Silk', 'Every region of the world on its own thread.', { bg: [[0, '#FFF1D2'], [1, '#FACB85']], ink: NAVY, soft: '#4A3A6B', dots: '#fff', dotO: 0.85, seed: 83, css, art });
}

function ludicrous(card) {
  // A drive logs itself as it happens and the battery drains; then the car plugs in and fills up again.
  const D = 10;
  const road = 276;
  const [from, stop, cw] = [-170, 326, 150];
  const [go, park] = [0.2, 4.4];
  const speed = (stop - from) / (park - go);
  const rand = rng(35);
  let css = '@keyframes hb{0%,100%{opacity:1}50%{opacity:.3}}@keyframes sp{to{transform:rotate(360deg)}}';
  const at = (x) => `transform:translateX(${x}px)`;
  css += kf('car', D, [[0, at(from)], [go, at(from)], [park, at(stop)], [8.7, at(stop)], [9.7, at(820)], [D, at(820)]]) + `.car{${at(stop)};animation:car ${D}s linear infinite}`;
  // The trip: one column every few metres, drawn as the car passes under it.
  const n = 24;
  let art = '';
  for (let i = 0; i < n; i++) {
    const x = 40 + i * 15;
    const h = Math.max(2, Math.round(6 + Math.sin(i * 0.42 - 0.6) * 4 + (rand() - 0.5) * 3 - (i > 20 ? (i - 20) * 2 : 0)));
    const t = go + (x + 5 - cw / 2 - from) / speed;
    css += kf(`b${i}`, D, [[0, 'opacity:0'], [t, 'opacity:0'], [t + 0.05, 'opacity:1'], [8.9, 'opacity:1'], [9.4, 'opacity:0'], [D, 'opacity:0']]);
    const rows = Array.from({ length: h }, (_, q) => `M${x} ${186 - q * 11}h10v8h-10z`);
    art += `<g style="animation:b${i} ${D}s linear infinite"><path d="${rows.slice(0, -1).join('')}" fill="${NAVY}" fill-opacity=".55"/><path d="${rows.at(-1)}" fill="#fff"/></g>`;
  }
  art += `<path d="M34 201H404" stroke="${NAVY}" stroke-opacity=".5" stroke-width="4"/>`;
  // Road, right across the sky on both sides.
  art += `<path d="M-160 ${road}H760V${road + 26}H-160z" fill="${NAVY}"/><path d="M-160 ${road + 13}H760" stroke="${GOLD}" stroke-width="4" stroke-dasharray="26 22"/>`;
  // Battery: four cells go on the drive and come back at the charger.
  art += `<path d="${pixelRect(424, 48, 124, 54, 4, 2)}" fill="${NAVY}"/><path d="M548 64h9v22h-9z" fill="${NAVY}"/>`;
  for (let j = 0; j < 7; j++) {
    const x = 435 + j * 15;
    const cell = `M${x} 60h11v30h-11z`;
    art += `<path d="${cell}" fill="#fff" fill-opacity=".14"/>`;
    if (j < 3) art += `<path d="${cell}" fill="#8FE08A"/>`;
    else {
      const off = 1.4 + (6 - j) * 0.8;
      const on = 5.3 + (j - 3) * 0.7;
      css += kf(`c${j}`, D, [[0, 'opacity:1'], [off, 'opacity:1'], [off + 0.05, 'opacity:0'], [on, 'opacity:0'], [on + 0.05, 'opacity:1'], [D, 'opacity:1']]);
      art += `<path style="animation:c${j} ${D}s linear infinite" d="${cell}" fill="#8FE08A"/>`;
    }
  }
  // Charger and its cable, which is only there while the car is.
  const plug = [[0, 'opacity:0'], [4.8, 'opacity:0'], [4.85, 'opacity:1'], [8.3, 'opacity:1'], [8.35, 'opacity:0'], [D, 'opacity:0']];
  css += kf('pl', D, plug) + `.pl{animation:pl ${D}s linear infinite}@keyframes cu{to{stroke-dashoffset:-32}}`;
  const cable = `M512 196C486 196 502 246 ${stop + cw - 8} 242`;
  art += `<path d="${pixelRect(508, 160, 48, 116, 4, 2)}" fill="${NAVY}"/><path shape-rendering="crispEdges" fill="${GOLD}" d="${gridPath(['...##.', '..##..', '.##...', '#####.', '..##..', '.##...', '##....'], '#', 5, 518, 176)}"/><path style="animation:hb 1s steps(2) infinite" d="M518 232h28v8h-28z" fill="#8FE08A"/>`;
  // The car, facing right.
  const body = [
    '..........##########..........',
    '........##oooo#ooooo##........',
    '......##ooooo##ooooooo##......',
    '....##oooooo###oooooooo###....',
    '.############################.',
    '##############################',
    '#############################y',
    'r############################y',
    'r#############################',
    '.############################.',
  ];
  const c = 5;
  const top = road - 62;
  const wheel = (x) => `<g transform="translate(${x} ${road - 14})"><path shape-rendering="crispEdges" fill="${NAVY}" d="${gridPath(['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'], '#', 4, -16, -16)}"/><path style="animation:sp .9s steps(8) infinite" d="M-7 -2h14v4h-14zM-2 -7h4v14h-4z" fill="#C9D6F5"/></g>`;
  art += `<g class="car"><g shape-rendering="crispEdges"><path fill="#fff" d="${gridPath(body, '#', c, 0, top)}"/><path fill="${NAVY}" d="${gridPath(body, 'o', c, 0, top)}"/><path fill="${GOLD}" d="${gridPath(body, 'y', c, 0, top)}"/><path fill="#C22F5B" d="${gridPath(body, 'r', c, 0, top)}"/><path fill="#D5DEF6" d="M5 ${top + 45}h140v5h-140z"/></g>${wheel(32)}${wheel(118)}</g>`;
  art += `<g class="pl"><path d="${cable}" stroke="${NAVY}" stroke-width="7"/><path style="animation:cu .7s linear infinite" d="${cable}" stroke="#8FE08A" stroke-width="4" stroke-dasharray="8 24"/></g>`;
  return card('Ludicrous', 'Every drive, every charge, logged.', { bg: [[0, '#FFB79A'], [1, '#EE5F6B']], ink: NAVY, soft: '#5A1F4A', dots: '#fff', dotO: 0.6, seed: 94, css, art });
}

/* ---------------------------------------------------- tools, buttons, end */

function voltium(banner) {
  // Pulses travel from the chip to three independent microVMs.
  const volt = '#C0FA38';
  // Official Voltium mark, in its original 100 x 100 coordinate system.
  const mark = `<path d="M5 18L59 0L74 7.5L52.674 33.891L5 18ZM83 12L95 18L95 82L59 100L41 94L82 44L61 44L83 12ZM31 90.667L5 82L5 57L45.4 70.467L31 90.667ZM49.432 64.811L5 50L5 25L48.218 39.406L34 57L55 57L49.432 64.811ZM13 36.167L28 41.167L28 49.167L13 44.167L13 36.167ZM13 68.167L28 73.167L28 81.167L13 76.167L13 68.167Z" fill-rule="evenodd" fill="${volt}"/>`;
  const css = '@keyframes send{to{stroke-dashoffset:-216}}.send{animation:send 2.4s linear infinite}@keyframes charge{50%{opacity:.48}}.charge{animation:charge 2.4s ease-in-out infinite}';
  let art = '';
  for (let i = 0; i < 7; i++) {
    const p = 110 + i * 20;
    art += `<path fill="${SKY}" d="M${p} 64h10v22h-10zM${p} 264h10v22h-10zM64 ${p}h22v10H64zM264 ${p}h22v10h-22z"/>`;
  }
  art += `<path fill="${SKY}" d="${pixelRect(82, 82, 186, 186, 6, 3)}"/><path fill="${VOID}" d="${pixelRect(88, 88, 174, 174, 6, 3)}"/><path fill="#232629" stroke="${DEEP}" stroke-width="4" d="${pixelRect(104, 104, 142, 142, 5, 2)}"/>`;
  art += `<g transform="translate(121 121) scale(1.08)">${mark}</g>`;
  const jobs = [
    ['BUILD', 65, SKY, 'M286 115h24V65h76'],
    ['TEST', 175, volt, 'M286 175h100'],
    ['AGENT', 285, PINK, 'M286 235h24v50h76'],
  ];
  jobs.forEach(([name, y, color, route], i) => {
    const delay = `style="animation-delay:${-i * 0.8}s"`;
    art += `<path d="${route}" stroke="${color}" stroke-width="6" opacity=".4"/><path class="send" ${delay} d="${route}" stroke="${color}" stroke-width="8" stroke-dasharray="16 56"/>`;
    art += `<path fill="${color}" d="${pixelRect(382, y - 39, 162, 78, 5, 2)}"/><path fill="${VOID}" d="${pixelRect(387, y - 34, 152, 68, 5, 2)}"/>`;
    art += `<path class="charge" ${delay} fill="${color}" d="M404 ${y - 8}h16v16h-16z"/>`;
    art += text(F.mono, name, 26, 435, y + 9, color, { track: 0.04 });
  });
  return banner('Voltium', 'A Linux microVM for every task.', {
    bg: [[0, '#071032'], [1, '#173C78']], ink: PALE, soft: volt, dots: DEEP, dotO: 0.45, seed: 52, css, art,
  });
}

function tools(mode) {
  const T = THEME[mode];
  const [W, H, D] = [1200, 330, 9];
  const names = [['benchmark', 'Benchmark'], ['json', 'JSON'], ['regex', 'Regex'], ['color', 'Color'], ['hash', 'Hash'], ['uuid', 'UUID'], ['jwt', 'JWT'], ['diff', 'Diff']];
  const sky = ditherSky({ w: W, h: H, frames: 6, dur: 13, color: T.dots, opacity: T.dotO, seed: 63, density: (u, v, n) => (n - 0.54) * 1.9 + Math.max(0, u - 0.8) * 0.5 });
  const [bx, by, s, gap] = [648, 42, 108, 16];
  const step = 0.75;
  let css = sky.css + kf('up', D, [[0, 'transform:none'], [0.25, 'transform:translateY(-14px)'], [0.8, 'transform:translateY(-14px)'], [1.05, 'transform:none'], [D, 'transform:none']]) + `.up{animation:up ${D}s cubic-bezier(.3,1.4,.5,1) infinite}`;
  css += kf('on', D, [[0, 'opacity:0'], [0.2, 'opacity:1'], [0.85, 'opacity:1'], [1.05, 'opacity:0'], [D, 'opacity:0']]) + `.on{opacity:0;animation:on ${D}s linear infinite}`;
  const at = [];
  const tiles = names
    .map(([ic, label], i) => {
      const row = i < 4 ? 0 : 1;
      const col = row ? 7 - i : i; // out along the top row, back along the bottom
      const x = bx + col * (s + gap);
      const y = by + row * (s + 26);
      at.push([x + 88, y + 82]);
      const dl = `style="animation-delay:${r1(0.7 + i * step)}s"`;
      const face = (bg, fg) => `<path d="${pixelRect(x, y, s, s, 5, 2)}" fill="${bg}"/>${icon(ICON[ic], 6, x + 30, y + 16, fg)}${text(F.interB, label, 16, x + s / 2, y + 92, fg, { anchor: 'middle' })}`;
      return `<g class="up" ${dl}>${face(T.panel, T.panelSoft)}<g class="on" ${dl}>${face(mode === 'light' ? '#fff' : GOLD, NAVY)}</g></g>`;
    })
    .join('');
  const t = (x, y) => `transform:translate(${x}px,${y}px)`;
  css += kf('mv', D, [[0, t(588, 244)], ...at.flatMap(([x, y], i) => [[0.7 + i * step + 0.05, t(x, y)], [0.7 + i * step + 0.4, t(x, y)]]), [7.4, t(588, 244)], [D, t(588, 244)]]) + `.mv{${t(at[0][0], at[0][1])};animation:mv ${D}s ease-in-out infinite}`;
  const body = `<defs>${vgrad('bg', T.sky)}<clipPath id="c"><path d="${pixelRect(0, 0, W, H, 6, 3)}"/></clipPath></defs><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#bg)"/>${sky.svg}${text(F.anton, 'YOUR BROWSER.', 90, 56, 138, T.ink)}${text(F.anton, 'YOUR TOOLBOX.', 90, 56, 236, T.ink)}${text(F.inter, 'Free tools at tame.gg/utilities. No install.', 23, 58, 282, T.ink)}${tiles}<g class="mv">${cursor('you', T.b)}</g></g>`;
  return svg(W, H, 'Your browser. Your toolbox. Benchmark, JSON, regex, color, hash, UUID, JWT and diff tools at tame.gg/utilities.', css, body);
}

function button(label, mode, solid) {
  const T = THEME[mode];
  const w = Math.round(type(F.interB, label, 20, 0, 0).w) + 88;
  const h = 56;
  const bg = solid ? T.ink : mode === 'light' ? '#D3ECFC' : '#15347A';
  const fg = solid ? (mode === 'light' ? PALE : NAVY) : T.ink;
  const css = '@keyframes a{0%,70%,100%{transform:none}80%{transform:translate(3px,-3px)}}.a{animation:a 4s steps(3) infinite}';
  return svg(w, h, label, css, `<path d="${pixelRect(0, 0, w, h, 4, 2)}" fill="${bg}"/>${text(F.interB, label, 20, 26, 35, fg)}<g class="a">${icon(ICON.arrow, 2, w - 42, 20, fg)}</g>`);
}

function footer() {
  // The sky breaking up into pixels. Transparent, so it sits on either GitHub theme.
  const [W, H] = [1200, 108];
  const cell = 12;
  const rand = rng(8);
  const cols = ['#7FC4F0', '#8FA6F2', '#D79AD6'];
  const g = {};
  for (let j = 0; j < Math.ceil(H / cell); j++) {
    for (let i = 0; i < W / cell; i++) {
      const v = (j + 0.5) / (H / cell);
      if (v + (rand() - 0.5) * 0.5 < 0.42) continue;
      const c = cols[Math.min(2, Math.max(0, Math.floor(v * 3.2 - 0.9 + rand() * 0.8)))];
      const k = `${c}|${v > 0.9 ? 5 : Math.floor(rand() * 5)}`;
      g[k] = `${g[k] ?? ''}M${i * cell} ${j * cell}h9v9h-9z`;
    }
  }
  const css = '@keyframes tw{0%,100%{opacity:1}50%{opacity:.25}}.tw{animation:tw 5s ease-in-out infinite}';
  const body = Object.entries(g).map(([k, d]) => {
    const [c, n] = k.split('|');
    return `<path fill="${c}"${+n < 5 ? ` class="tw" style="animation-delay:${-n}s"` : ''} d="${d}"/>`;
  }).join('');
  return svg(W, H, 'A pixel sky', css, body);
}

const PROJECTS = { flavor, lychee, powerflow, notchagent, kestrel, freshlock };
// On the website, but not on the profile README and without a banner.
const SITE_ONLY = { conduit, palladium, silk, ludicrous };
for (const [n, f] of Object.entries(MODE === 'scenes' ? { ...PROJECTS, ...SITE_ONLY } : PROJECTS)) {
  const out = f({ profile: card, banners: banner, scenes: scene }[MODE]);
  save(`${n}.svg`, out);
  if (MODE === 'scenes') save(`${n}-still.svg`, out.replace('@media (prefers-reduced-motion:reduce){*{animation:none!important}}', '*{animation:none!important}'));
}
if (MODE === 'profile' || MODE === 'banners') save('voltium.svg', voltium(banner));
if (MODE === 'profile') {
  for (const m of ['light', 'dark']) {
    save(`hero-${m}.svg`, hero(m));
    save(`tools-${m}.svg`, tools(m));
    save(`button-site-${m}.svg`, button('Visit tame.gg', m, true));
    save(`button-projects-${m}.svg`, button('All projects', m, false));
    save(`button-tools-${m}.svg`, button('Browser tools', m, false));
  }
  save('footer.svg', footer());
}
