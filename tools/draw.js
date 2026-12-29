/* Draws the furry SVG illustrations and writes js/art.js.
   Run `node tools/draw.js` after changing a pose. The site itself needs no build. */
const fs = require('fs'), path = require('path');
const C = { ink: '#1f2b2c', cream: '#f8e3c9', creamDk: '#ecd0b0', blush: '#ee9f85', pink: '#e5a594', orange: '#ec8451',
  green: '#2f5a45', greenLt: '#6f9270', sky: '#5390bb', honey: '#f2b04f', white: '#fffaf0', pad: '#a58d79' };
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const rr = (a, b) => a + (b - a) * R(), f = n => (Math.round(n * 10) / 10).toString();

/* ---------- geometry ---------- */
const ell = (cx, cy, rx, ry, rot = 0, squash = 0) => {          // squash > 0 → jowly, bottom-heavy
  const a = rot * Math.PI / 180, out = [];
  for (let i = 0; i < 48; i++) {
    const t = i / 48 * Math.PI * 2, s = Math.sin(t), w = 1 + squash * s;
    const x = Math.cos(t) * rx * w, y = s * ry;
    out.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  } return out;
};
const blob = pts => {                                            // closed Catmull-Rom through points
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]);
    for (let j = 0; j < 14; j++) { const t = j / 14, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([q(0), q(1)]); } }
  return out;
};
const resample = (p, step) => {
  const out = []; let carry = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!L) continue;
    let d = carry; while (d < L) { out.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]); d += step; } carry = d - L; }
  return out;
};
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

/* ---------- fur ---------- */
function fur(poly, kind, { len = 6, density = 1, edge = .75, flow = [0, 1] } = {}) {
  if (area(poly) < 0) poly = poly.slice().reverse();
  const dark = kind === 'ink', base = dark ? C.ink : kind, pts = resample(poly, 5.2);
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let d = '', e = '';
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], tx = q[0] - p[0], ty = q[1] - p[1], L = Math.hypot(tx, ty) || 1;
    const nx = ty / L, ny = -tx / L, down = Math.sign(tx * flow[0] + ty * flow[1]) || 1, l = rr(.45, 1.1) * len;
    const tipx = (p[0] + q[0]) / 2 + nx * l * .8 + tx / L * l * .7 * down, tipy = (p[1] + q[1]) / 2 + ny * l * .8 + ty / L * l * .7 * down;
    d += `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}L${f(tipx)} ${f(tipy)}`;
    if (!dark && R() < edge) e += `M${f(p[0] - nx * 2)} ${f(p[1] - ny * 2)}L${f(tipx)} ${f(tipy)}`;
  });
  let s = '', n = Math.abs(area(poly)) / (dark ? 105 : 330) * density, guard = 0;
  while (n > 0 && guard++ < 9000) {
    const x = rr(x0, x1), y = rr(y0, y1); if (!inside(poly, x, y)) continue; n--;
    let vx = (x - cx) / (x1 - x0) * 1.5 + flow[0] * .9, vy = (y - cy) / (y1 - y0) * .9 + flow[1] * .9; const L = Math.hypot(vx, vy) || 1, l = rr(.7, 1.5) * len;
    vx = vx / L * l + rr(-1, 1); vy = vy / L * l + rr(-1, 1);
    if (inside(poly, x + vx, y + vy)) s += `M${f(x)} ${f(y)}l${f(vx)} ${f(vy)}`;
  }
  return `<path fill="${base}" d="${d}Z"/>` + (e ? `<path d="${e}" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round" fill="none"/>` : '') +
    `<path d="${s}" stroke="${dark ? C.cream : C.ink}" stroke-width="${dark ? 1.1 : 1.2}" stroke-linecap="round" fill="none" opacity="${dark ? .62 : .7}"/>`;
}
const blush = (x, y, rx, ry, rot = -20) => { let s = ''; for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = Math.sqrt(R()), px = x + Math.cos(a) * r * rx, py = y + Math.sin(a) * r * ry; s += `M${f(px)} ${f(py)}l${f(rr(-5, -2))} ${f(rr(7, 12))}`; }
  return `<g class="blush"><ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="${ry}" fill="${C.blush}" opacity=".45" transform="rotate(${rot} ${x} ${y})"/><path d="${s}" stroke="${C.blush}" stroke-width="1.8" stroke-linecap="round"/></g>`; };
const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.ink}" stroke-width="${o.w || 2.6}" stroke-linecap="round" stroke-linejoin="round"${o.x || ''}/>`;
const g = (cls, s, t) => `<g${cls ? ` class="${cls}"` : ''}${t ? ` transform="${t}"` : ''}>${s}</g>`;
const svg = (w, h, s, cls = '') => `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
const shade = (cx, cy, rx) => { let s = ''; for (let i = 0; i < rx * 2.2; i++) { const a = (R() + R() + R()) / 1.5 - 1; s += `M${f(cx + a * rx)} ${f(cy + rr(-1, 1) * 7 * (1 - Math.abs(a)))}h1.2`; } return `<path d="${s}" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round" opacity=".55"/>`; };

/* ---------- the panda, three-quarter view, head centred on 0,0 ---------- */
function head() {
  const skull = blob([[-138, 22], [-122, -48], [-70, -98], [4, -114], [78, -98], [122, -50], [137, 14], [122, 66], [66, 100], [-6, 109], [-82, 98], [-126, 66]]);
  const eye = (cls, l, r) => g('eyes ' + cls, l + r);
  const patches = fur(ell(-22, 2, 33, 41, 28), 'ink', { len: 4 }) + fur(ell(98, -14, 22, 33, -20), 'ink', { len: 4 });
  const open = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.cream}"/><circle class="pupil" cx="${x + 1.5}" cy="${y}" r="${r - 2.6}" fill="${C.ink}"/><circle cx="${x + 4}" cy="${y - 3.4}" r="2.4" fill="${C.cream}"/>`;
  return g('head', [
    g('ear ear-l', fur(ell(-98, -84, 46, 44, -20), 'ink')), g('ear ear-r', fur(ell(82, -100, 40, 38, 15), 'ink')),
    fur(skull, C.cream, { density: .85 }), blush(-54, 54, 26, 13), blush(112, 38, 13, 9, 10), patches,
    eye('eyes-open', open(-13, 4, 10), open(96, -9, 9)),
    eye('eyes-closed', P('M-27 5q13 12 27 1', { stroke: C.cream, w: 3.2 }), P('M87-8q9 9 18 0', { stroke: C.cream, w: 3.2 })),
    eye('eyes-happy', P('M-27 9q12-15 27-3', { stroke: C.cream, w: 3.4 }), P('M86-5q9-12 19-2', { stroke: C.cream, w: 3.4 })),
    P('M41 27q15-10 29-3q3 8-10 16q-15-2-19-13z', { fill: C.ink, w: 2 }),
    g('mouths mouth-smile', P('M58 41q1 8-2 11q-11 12-25 4M56 52q12 11 23 0')),
    g('mouths mouth-open', P('M36 54q22 9 41-2q3 33-17 35q-22 0-24-33z', { fill: C.ink }) + `<path d="M43 76q13-12 28-3q-3 13-12 13q-10 0-16-10z" fill="${C.orange}"/>`),
    g('mouths mouth-chew', P('M58 41v8M36 50q8 12 21 6q13 5 21-7M50 62q7 4 14 0') + P('M28 44q-5 7-1 15', { w: 1.8 }) + P('M86 42q5 7 2 14', { w: 1.8 })),
    g('mouths mouth-o', P('M58 41v8') + `<ellipse cx="57" cy="61" rx="8" ry="10" fill="${C.ink}"/>`),
  ].join(''));
}
const foot = (x, y, s = 1, rot = 0) => { const t = (a, b, r) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${r * 1.2}" fill="${C.pad}"/>`; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="12" rx="18" ry="21" fill="${C.pad}"/>${t(-23, -14, 5.5)}${t(-9, -24, 6)}${t(8, -24, 6)}${t(22, -14, 5.5)}</g>`; };

function sitting(extra = {}) {
  return svg(440, 480, [
    shade(222, 462, 170),
    g('body', [
      fur(blob([[66, 340], [108, 262], [215, 238], [330, 262], [378, 344], [374, 420], [312, 458], [130, 460], [62, 420]]), C.cream),
      fur(blob([[104, 300], [118, 250], [210, 226], [322, 250], [342, 300], [300, 306], [222, 290], [150, 308]]), 'ink'),
      fur(blob([[76, 380], [118, 356], [166, 384], [172, 436], [134, 464], [84, 452]]), 'ink'), foot(134, 416, .95, -8),
      fur(blob([[276, 382], [322, 356], [366, 384], [364, 444], [318, 464], [276, 440]]), 'ink'), foot(322, 416, .95, 10),
    ].join('')),
    extra.mid || '',
    g('arm arm-l', fur(blob([[96, 270], [132, 256], [160, 290], [196, 322], [206, 350], [180, 364], [138, 348], [100, 316]]), 'ink')),
    g('arm arm-r', fur(blob([[336, 270], [304, 258], [280, 292], [248, 318], [236, 344], [262, 362], [304, 348], [340, 312]]), 'ink')),
    g('', head(), 'translate(212 146)'), extra.top || '',
  ].join(''), 'sitting ' + (extra.cls || ''));
}
const pillow = P('M118 286q100-26 208 0q18 70 0 140q-104 24-208 0q-20-70 0-140z', { fill: C.sky }) +
  `<path d="M140 300l22 14M190 292l22 14M240 292l22 14M290 296l22 14M140 344l22 14M190 340l22 14M240 340l22 14M288 344l22 14M140 392l22 14M190 394l22 14M240 394l22 14M288 392l22 14" stroke="${C.cream}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;

function loaf(blanket) {
  const back = blob([[150, 150], [230, 84], [350, 66], [470, 104], [520, 190], [500, 268], [380, 284], [200, 282]]);
  let cover = '';
  if (blanket) {
    const b = blob([[196, 118], [260, 62], [372, 46], [488, 86], [544, 176], [536, 262], [486, 290], [360, 294], [216, 290], [184, 214]]);
    let knit = ''; for (let y = 64; y < 290; y += 15) for (let x = 190; x < 545; x += 17) if (inside(b, x - 7, y - 5) && inside(b, x + 9, y + 9)) knit += `M${x - 6} ${y}l6 7l6-7`;
    cover = P('M536 250q30 10 28 38l-10-4-8 8-8-8-10 6-6-8-12 4z', { fill: C.pink }) + P('M' + b.map(p => p.map(f).join(' ')).join('L') + 'Z', { fill: C.pink, w: 3 }) + `<path d="${knit}" stroke="${C.ink}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".55"/>` +
      P('M330 48Q300 160 336 293M362 46Q334 160 368 293M470 78Q446 190 462 292M500 96Q480 190 490 289', { stroke: C.cream, w: 6 });
  }
  return svg(570, 320, [
    shade(300, 292, 250),
    g('body', blanket ? cover : [
      fur(ell(528, 206, 20, 18), C.cream),
      fur(back, C.cream), fur(blob([[172, 130], [232, 82], [290, 78], [312, 150], [296, 250], [220, 280], [160, 240]]), 'ink'),
      fur(blob([[400, 210], [456, 186], [516, 214], [524, 266], [470, 290], [396, 286], [372, 254]]), 'ink'),
    ].join('')),
    blanket ? '' : fur(blob([[112, 262], [190, 244], [262, 262], [268, 286], [190, 296], [110, 290]]), 'ink'),
    g('', head(), 'translate(142 180) rotate(5) scale(.92)'),
  ].join(''), blanket ? 'burrito' : 'loaf');
}
function starfish() {
  return svg(560, 480, [
    g('body', [
      fur(blob([[182, 232], [100, 196], [38, 176], [20, 206], [52, 236], [120, 272], [186, 292]]), 'ink'),
      fur(blob([[378, 232], [460, 192], [524, 170], [542, 200], [508, 232], [440, 270], [374, 292]]), 'ink'),
      fur(blob([[192, 370], [150, 408], [118, 440], [142, 466], [186, 458], [242, 420]]), 'ink'),
      fur(blob([[368, 370], [410, 408], [442, 440], [418, 466], [374, 458], [318, 420]]), 'ink'),
      foot(146, 440, .7, 215), foot(414, 440, .7, 145),
      fur(blob([[174, 290], [196, 216], [280, 200], [364, 216], [386, 290], [374, 382], [280, 418], [186, 382]]), C.cream),
      fur(blob([[170, 268], [190, 214], [280, 196], [370, 214], [390, 268], [330, 280], [280, 270], [226, 282]]), 'ink'),
    ].join('')),
    g('', head(), 'translate(274 126) scale(.9)'),
  ].join(''), 'starfish');
}

/* ---------- snacks ---------- */
const dots = (n, x0, y0, x1, y1) => { let s = ''; while (n--) s += `M${f(rr(x0, x1))} ${f(rr(y0, y1))}h.1`; return `<path d="${s}" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>`; };
const hatch = (x, y, n, dx, l) => { let s = ''; for (let i = 0; i < n; i++) s += `M${f(x + i * dx)} ${f(y + rr(-2, 2))}l${f(-l * .5)} ${l}`; return `<path d="${s}" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>`; };
const leaf = (x, y, r, l, fill = C.greenLt) => { let v = ''; for (let i = 1; i < 5; i++) { const h = [.05, .055, .04, .02][i - 1] * l; v += `M${f(l * i / 6)} 0l${f(l * .1)} ${f(-h)}M${f(l * i / 6)} 0l${f(l * .1)} ${f(h)}`; } return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)})"><path d="M0 0Q${l * .35} ${-l * .2} ${l} 0Q${l * .35} ${l * .2} 0 0Z" fill="${fill}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 0H${l * .85}${v}" stroke="${C.ink}" stroke-width="1.1" fill="none" opacity=".75"/></g>`; };
const food = {
  bamboo: P('M48 108L62 74L72 77L58 112zM63 71L77 38L87 42L73 74zM78 35L88 10L98 14L88 39z', { fill: C.greenLt }) + leaf(70, 72, 200, 52) + leaf(74, 74, 25, 46, C.green) + leaf(86, 38, 215, 46, C.green),
  biscuit: P('M60 14Q104 14 106 60Q104 106 60 106Q16 106 14 60Q16 14 60 14z', { fill: '#eda56c' }) + dots(13, 34, 34, 88, 88) + hatch(76, 88, 5, 6, 10),
  dumpling: P('M10 82Q14 34 60 32Q106 34 110 82Q60 104 10 82z', { fill: C.cream }) + P('M22 58q8-14 15 2q7-18 15-2q8-18 16-1q7-16 16 1q6-14 14 1', { w: 2.3 }) + hatch(30, 78, 9, 7, 9),
  noodles: P('M22 58q5-24 17-8q6-22 18-4q8-20 19 0q10-14 21 10z', { fill: C.honey }) + P('M34 54q8-8 14 2M58 50q9-7 14 4M80 52q6-4 9 4', { w: 1.8 }) + P('M10 58H110Q106 104 76 106H44Q14 104 10 58z', { fill: C.orange }) + hatch(38, 84, 8, 7, 12) + P('M70 48L104 8M78 50L112 16', { w: 3.4 }),
  honey: P('M30 34H90Q108 60 98 92Q92 108 60 108Q28 108 22 92Q12 60 30 34z', { fill: C.orange }) + P('M26 24H94V36H26z', { fill: C.orange }) + P('M44 36q1 20 7 20t6-16q2 28 9 27t7-31', { fill: C.honey, w: 2 }) + P('M32 56q-5 14 0 24', { stroke: C.cream, w: 4 }) + hatch(72, 92, 5, 5, 9),
  plate: P('M6 66Q60 46 114 66Q108 96 60 98Q12 96 6 66z', { fill: C.white }) + P('M24 68Q60 56 96 68Q60 84 24 68z', { w: 1.8 }) + P('M36 66L46 28L53 30L46 67zM52 66L58 20L66 21L62 66zM68 66L80 30L87 33L77 67z', { fill: C.honey }) + hatch(40, 86, 8, 6, 6),
};

/* ---------- pressed botanicals ---------- */
function fern() { let s = '', n = 17; for (let i = 0; i < n; i++) { const t = i / n, x = 150 + Math.sin(t * 1.5) * 60, y = 560 - t * 520, l = 118 * Math.sin((1 - t) * 1.9 + .28) * .95 + 12; s += leaf(x, y, -152 + t * 40, l, i % 3 ? C.greenLt : C.green) + leaf(x, y, -32 - t * 26 + 6, l, i % 4 ? C.greenLt : C.green); }
  return svg(330, 600, P('M150 598Q148 400 178 250T210 30', { stroke: C.green, w: 4 }) + s, 'botanical'); }
function sprig() { let s = P('M20 580Q90 380 120 250T230 20', { stroke: C.green, w: 5 }); [[62, 470], [96, 352], [122, 244], [156, 150], [196, 74]].forEach(([x, y], i) => { s += leaf(x, y, -10 - i * 8, 128 - i * 14, C.greenLt) + leaf(x, y, -44 - i * 4, 112 - i * 12, C.green) + leaf(x - 2, y + 4, 196 + i * 8, 96 - i * 9, i % 2 ? C.green : C.greenLt); });
  return svg(330, 600, s, 'botanical'); }
function berries() { let s = P('M40 300Q120 200 230 60', { w: 4, stroke: C.green }); [[92, 230, 30], [150, 164, -10], [196, 104, -30]].forEach(([x, y, r]) => { s += leaf(x, y, r, 92, C.green) + leaf(x, y, r - 150, 84, C.greenLt); });
  return svg(330, 320, s + P('M100 200Q74 190 66 178M88 246Q104 256 112 272', { w: 2.6, stroke: C.green }) + `<circle cx="66" cy="196" r="25" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.4"/><circle cx="112" cy="290" r="22" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.4"/>` + hatch(70, 204, 4, 5, 9) + hatch(114, 296, 4, 5, 8), 'botanical'); }

const art = { sitting: sitting(), koala: sitting({ mid: pillow, cls: 'koala' }), loaf: loaf(), burrito: loaf(true), starfish: starfish(), fern: fern(), sprig: sprig(), berries: berries() };
for (const k in food) art[k] = svg(120, 120, food[k], 'food');
fs.writeFileSync(path.join(__dirname, '../js/art.js'), '/* Generated by tools/draw.js. Edit that file, not this one. */\nwindow.ART = ' + JSON.stringify(art, null, 1) + ';\n');
