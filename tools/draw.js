/* Draws the furry SVG illustrations and writes js/art.js.
   Run `node tools/draw.js` after changing a pose. The site itself needs no build. */
const fs = require('fs'), path = require('path');
const C = { ink: '#1f2b2c', cream: '#f8e3c9', owl: '#fbecd4', creamDk: '#ecd0b0', blush: '#ee9f85', pink: '#e5a594', orange: '#ec8451',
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
const rice = (n, x0, y0, x1, y1) => { let s = ''; while (n--) { const x = rr(x0, x1); s += `M${f(x)} ${f(rr(y0 + Math.abs(x - 62) * .5, y1))}l${f(rr(-4, 4))} ${f(rr(-3, 3))}`; } return `<path d="${s}" stroke="${C.white}" stroke-width="2.6" stroke-linecap="round"/>`; };
const food = {
  biscuit: P('M60 14Q104 14 106 60Q104 106 60 106Q16 106 14 60Q16 14 60 14z', { fill: '#eda56c' }) + dots(13, 34, 34, 88, 88) + hatch(76, 88, 5, 6, 10),
  biryani: P('M20 60Q24 34 42 32Q58 14 76 30Q98 32 101 60z', { fill: C.honey }) + rice(34, 26, 60, 92, 56) + P('M54 44Q50 26 64 21Q82 20 82 34Q80 46 68 48z', { fill: '#b9663a' }) + P('M57 42L45 52M46 48q-7-2-6 4q-3 6 4 5q6 2 5-5', { fill: C.white, w: 2 }) + leaf(80, 36, -35, 24, C.green) + leaf(36, 40, 205, 20, C.green) + P('M10 58H110Q106 104 76 106H44Q14 104 10 58z', { fill: C.orange }) + P('M18 72Q60 84 102 72', { stroke: C.cream, w: 3 }) + hatch(40, 88, 8, 7, 11),
  shawarma: g('', P('M36 44Q34 24 48 26Q54 10 66 20Q80 12 84 28Q96 30 88 46z', { fill: C.greenLt }) + P('M42 40q4-12 13-7q6-11 15-3q10-5 12 9z', { fill: '#b9663a', w: 2.2 }) + `<circle cx="50" cy="34" r="5" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/><circle cx="78" cy="31" r="5" fill="${C.orange}" stroke="${C.ink}" stroke-width="2"/>` + P('M32 40Q60 52 92 40L78 108Q62 116 48 108z', { fill: '#f0cf9b' }) + dots(9, 44, 52, 80, 68) + P('M36 66Q62 78 87 64L78 108Q62 116 48 108z', { fill: C.white }) + P('M42 80Q62 88 82 78M46 92Q62 99 80 91', { stroke: C.orange, w: 3 }), 'rotate(14 60 60)'),
  gulab: P('M10 66Q14 104 44 106H76Q106 104 110 66z', { fill: C.white }) + P('M10 66Q60 48 110 66Q60 86 10 66z', { fill: C.honey }) + [[38, 56], [80, 56], [59, 42], [59, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#8f4a2a" stroke="${C.ink}" stroke-width="2.6"/>` + P(`M${x - 9} ${y - 3}q2-7 8-8`, { stroke: C.cream, w: 3 })).join('') + P('M52 62l5 3M62 60l4 5M58 69l6-1', { stroke: C.greenLt, w: 3 }) + hatch(42, 90, 7, 7, 9),
  mutton: P('M76 74L94 92M94 92q-3 13 7 13q9 0 6-8q8-2 5-9q-5-7-14-2', { fill: C.white, w: 2.8 }) + P('M72 78L90 96L97 89L79 71z', { fill: C.white }) + P('M20 30Q38 8 64 22Q90 38 86 66Q80 88 58 82Q28 76 18 56Q14 42 20 30z', { fill: '#a9532f' }) + P('M30 34Q44 20 60 30', { stroke: C.cream, w: 4 }) + P('M34 54l16-9M44 65l18-11M58 74l16-10', { w: 2.4 }) + leaf(28, 66, 120, 22, C.greenLt),
  cake: P('M12 54L74 26Q104 34 108 54V96H12z', { fill: C.cream }) + P('M12 54L74 26Q104 34 108 54z', { fill: C.pink }) + P('M12 54H108V66q-6 10-12 0q-6 12-13 0q-7 9-13 0q-7 13-14 0q-6 9-13 0q-6 12-13 0q-6 8-18 0z', { fill: C.pink }) + P('M12 82H108', { stroke: C.orange, w: 5 }) + `<circle cx="70" cy="28" r="11" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.6"/>` + P('M71 17q2-9 11-11', { w: 2.2 }) + hatch(84, 86, 4, 6, 7),
  cheeks: P('M60 12L66 17L72 13L77 21Q104 32 106 62Q104 104 60 106Q16 104 14 62Q16 32 45 20L50 13L55 17z', { fill: C.cream }) + blush(29, 76, 11, 8) + blush(93, 76, 11, 8) + `<g fill="${C.white}" stroke="${C.ink}" stroke-width="2.4"><circle cx="41" cy="54" r="15"/><circle cx="79" cy="54" r="15"/></g>` + P('M56 52q4-4 8 0M34 56q7-9 14 0M72 56q7-9 14 0', { w: 2.8 }) + P('M55 66h10l-5 10z', { fill: C.ink, w: 1.5 }) + P('M50 26v5M60 24v5M70 26v5M48 92v5M60 94v5M72 92v5', { w: 1.6 }),
};

/* ---------- pressed botanicals ---------- */
function fern() { let s = '', n = 17; for (let i = 0; i < n; i++) { const t = i / n, x = 150 + Math.sin(t * 1.5) * 60, y = 560 - t * 520, l = 118 * Math.sin((1 - t) * 1.9 + .28) * .95 + 12; s += leaf(x, y, -152 + t * 40, l, i % 3 ? C.greenLt : C.green) + leaf(x, y, -32 - t * 26 + 6, l, i % 4 ? C.greenLt : C.green); }
  return svg(330, 600, P('M150 598Q148 400 178 250T210 30', { stroke: C.green, w: 4 }) + s, 'botanical'); }
function sprig() { let s = P('M20 580Q90 380 120 250T230 20', { stroke: C.green, w: 5 }); [[62, 470], [96, 352], [122, 244], [156, 150], [196, 74]].forEach(([x, y], i) => { s += leaf(x, y, -10 - i * 8, 128 - i * 14, C.greenLt) + leaf(x, y, -44 - i * 4, 112 - i * 12, C.green) + leaf(x - 2, y + 4, 196 + i * 8, 96 - i * 9, i % 2 ? C.green : C.greenLt); });
  return svg(330, 600, s, 'botanical'); }
function berries() { let s = P('M40 300Q120 200 230 60', { w: 4, stroke: C.green }); [[92, 230, 30], [150, 164, -10], [196, 104, -30]].forEach(([x, y, r]) => { s += leaf(x, y, r, 92, C.green) + leaf(x, y, r - 150, 84, C.greenLt); });
  return svg(330, 320, s + P('M100 200Q74 190 66 178M88 246Q104 256 112 272', { w: 2.6, stroke: C.green }) + `<circle cx="66" cy="196" r="25" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.4"/><circle cx="112" cy="290" r="22" fill="${C.orange}" stroke="${C.ink}" stroke-width="2.4"/>` + hatch(70, 204, 4, 5, 9) + hatch(114, 296, 4, 5, 8), 'botanical'); }

/* ---------- comic scenes: every panel is its own drawing on a 480 × 480 card ---------- */
const W2 = C.ink, line = (d, w = 3, c = W2) => P(d, { w, stroke: c });
const act = (cls, s) => g('a-' + cls, s), at = (x, y, rot, s, k = 1) => g('', s, `translate(${x} ${y}) rotate(${rot}) scale(${k})`);
const limb = (a, b, c, w0, w1 = w0, bulge = 0) => {                          // a bent, round-ended tube: arms, legs and wings
  const L = [], Rr = [], n = 16; let end, dir0, dir1;
  for (let i = 0; i <= n; i++) { const t = i / n, q = k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k], dq = k => 2 * (1 - t) * (b[k] - a[k]) + 2 * t * (c[k] - b[k]);
    const x = q(0), y = q(1), dx = dq(0), dy = dq(1), l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t + bulge * Math.sin(Math.PI * t); L.push([x + dy / l * w, y - dx / l * w]); Rr.push([x - dy / l * w, y + dx / l * w]); if (!i) dir0 = Math.atan2(dy, dx); dir1 = Math.atan2(dy, dx); }
  const cap = (p, d, w) => Array.from({ length: 7 }, (_, i) => { const t = d - Math.PI / 2 + (i + 1) / 8 * Math.PI; return [p[0] + Math.cos(t) * w, p[1] + Math.sin(t) * w]; });
  return [...L, ...cap(c, dir1, w1), ...Rr.reverse(), ...cap(a, dir0 + Math.PI, w0)];
};
const arm = (a, b, c, w = 27) => fur(limb(a, b, c, w + 3, w), 'ink', { len: 5 });
const drops = (...p) => p.map(([x, y, k = 1]) => P(`M${x} ${y}q${-9 * k} ${15 * k} 0 ${20 * k}q${9 * k} ${-5 * k} 0 ${-20 * k}z`, { fill: C.sky, w: 2.2 })).join('');
const rays = (x, y, r0, r1, a0, a1, n) => { let d = ''; for (let i = 0; i < n; i++) { const t = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; d += `M${f(x + Math.cos(t) * r0)} ${f(y + Math.sin(t) * r0)}L${f(x + Math.cos(t) * r1)} ${f(y + Math.sin(t) * r1)}`; } return line(d, 3.4); };
const zed = (x, y, k) => line(`M${x} ${y}h${14 * k}l${-14 * k} ${16 * k}h${15 * k}`, 3.4);
const snack = (n, x, y, k, rot = 0) => at(x, y, rot, g('', food[n], 'translate(-60 -60)'), k);
const scene = (...s) => svg(480, 480, s.join(''), 'scene');

/* panda face with a single baked expression */
function face(eyes, mouth, extra = '') {
  let h = head(); const keep = { eyes, mouths: mouth };
  h = h.replace(/<g class="eyes [^"]*">.*?<\/g>/g, m => m.includes(`eyes-${eyes}"`) ? m : '').replace(/<g class="mouths [^"]*">.*?<\/g>/g, m => m.includes(`mouth-${mouth}"`) ? m : '');
  const ring = (x, y, r, px, py, pr) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.cream}"/><circle cx="${x + px}" cy="${y + py}" r="${pr}" fill="${W2}"/>`;
  const own = { wide: ring(-16, 1, 17, 0, 0, 5) + ring(97, -12, 13, 0, 0, 4.4), side: ring(-15, 2, 14, -8, 1, 5.6) + ring(96, -11, 11.5, -6.5, 1, 5),
    tight: line('M-32-12l24 14l-24 12', 4, C.cream) + line('M106-24l-18 12l18 10', 4, C.cream), sly: `<path d="M-30 0h32a16 15 0 0 1-32 0zM85-12h25a12.500 12 0 0 1-25 0z" fill="${C.cream}"/><circle cx="-7" cy="6" r="6" fill="${W2}"/><circle cx="102" cy="-6" r="5" fill="${W2}"/>` };
  const mouths = { wobble: line('M36 60q6-8 12 0t12 0t12 0t12 0', 3.4), grit: P('M36 50h42q4 18-4 20H42q-9-2-6-20z', { fill: C.white, w: 3 }) + line('M46 50v20M57 50v20M68 50v20M36 60h44', 2), sulk: line('M40 62q17-12 34-1', 3.4),
    stuffed: line('M50 53q8 5 15 0', 3.2) };
  return h.replace(/<\/g>$/, (own[eyes] || '') + (mouths[mouth] || '') + extra + '</g>');
}
const brows = (l, r) => line(l + r, 6);
const torso = (o = {}) => fur(blob([[84, 340], [122, 264], [238, 240], [352, 264], [394, 344], [388, 418], [326, 456], [150, 458], [88, 418]]), C.cream) + fur(blob([[118, 306], [134, 254], [234, 230], [344, 254], [362, 306], [318, 312], [238, 296], [166, 312]]), 'ink');
const legs = (dx = 0) => fur(ell(134 - dx, 412, 48, 52, -10), 'ink') + foot(140 - dx, 416, .98, -8) + fur(ell(346 + dx, 412, 48, 52, 10), 'ink') + foot(340 + dx, 416, .98, 10);
const ground = (rx = 180) => shade(240, 464, rx);

const pandas = {
  /* caught: both paws on his cheeks, sweating */
  'panda-caught': () => scene(ground(), torso(), legs(), act('tremble', at(236, 152, -5, face('wide', 'o', brows('M-52-52q16-14 36-8', 'M78-56q16-6 28 6'))) + arm([124, 300], [40, 262], [112, 214], 25) + arm([356, 300], [440, 262], [352, 196], 25)), drops([66, 60, 1.2], [408, 40, 1.1], [434, 92, .8])),
  /* cheeks full, cake behind his back, looking anywhere else */
  'panda-innocent': () => scene(ground(), act('sneak', snack('cake', 424, 322, 1, 14)), arm([344, 292], [424, 280], [408, 352], 25), torso(), legs(), act('munch', at(226, 156, 7, face('side', 'stuffed', fur(ell(-46, 66, 40, 34), C.cream, { density: .4 }) + fur(ell(108, 56, 27, 28), C.cream, { density: .4 }) + blush(-52, 66, 24, 14) + blush(112, 56, 13, 10) + P('M28 66q-7 9 3 12q10 3 9-7q-4-8-12-5z', { fill: C.pink, w: 2 })))), arm([120, 290], [104, 350], [190, 372], 25), line('M36 96q-14 10-22 4M46 126q-16 12-28 8', 3.2), dots(6, 176, 430, 290, 456)),
  /* heroic: standing, sweatband on, fist in the air */
  'panda-heroic': () => scene(shade(240, 466, 130), fur(limb([184, 392], [172, 430], [160, 446], 38, 34), 'ink'), fur(limb([298, 392], [312, 430], [324, 446], 38, 34), 'ink'), fur(blob([[122, 330], [152, 258], [240, 236], [330, 258], [360, 330], [344, 404], [240, 432], [138, 404]]), C.cream), fur(blob([[140, 300], [156, 250], [240, 228], [324, 250], [342, 300], [300, 306], [240, 290], [182, 306]]), 'ink'),
    arm([150, 286], [66, 316], [142, 356], 25), act('pump', arm([334, 278], [420, 250], [426, 132], 26) + rays(428, 100, 26, 46, -150, -30, 5)), at(228, 146, -7, face('closed', 'smile', P('M-133-38Q-6-78 130-40L134-14Q0-52-138-10z', { fill: C.orange, w: 3 }) + line('M-20-52v24M14-54v25M-54-45v24M50-50v24', 2) + P('M-130-26l-34 8l10 12l-14 14l36-10z', { fill: C.orange, w: 3 })), .96)),
  /* flat on the floor against a cushion of his own stomach, mid-feast */
  'panda-feast': () => scene(shade(240, 462, 226), act('munch', fur(blob([[128, 380], [150, 290], [230, 240], [330, 262], [388, 346], [372, 432], [250, 456], [148, 446]]), C.cream) + fur(blob([[104, 372], [112, 292], [190, 236], [252, 250], [226, 320], [176, 400], [128, 420]]), 'ink')), fur(limb([336, 410], [400, 420], [424, 372], 36, 32), 'ink'), foot(430, 356, .9, 24), fur(limb([252, 428], [330, 452], [366, 412], 34, 32), 'ink'), foot(374, 398, .9, 20),
    act('munch', at(150, 170, -14, face('happy', 'open'), .95)), act('bite', snack('shawarma', 256, 210, 1.15, -58) + arm([204, 316], [292, 316], [286, 238], 24)), snack('cake', 58, 418, .7, -6), snack('gulab', 326, 330, .62, 8), P('M428 440l22-18l14 20l-12 16zM18 372l18-12l12 14l-14 12z', { fill: C.white, w: 2.4 })),
  /* under the blanket, one arm out, shooing */
  'panda-shoo': () => scene(shade(250, 452, 220), P('M12 404Q8 340 60 336H226Q262 350 246 440Q130 462 24 440z', { fill: C.white, w: 3 }), hatch(40, 424, 9, 9, 10), (() => { const b = blob([[150, 330], [218, 240], [330, 222], [436, 268], [470, 370], [458, 448], [300, 458], [168, 450], [136, 400]]); let k = ''; for (let y = 236; y < 450; y += 16) for (let x = 146; x < 470; x += 18) if (inside(b, x - 8, y - 6) && inside(b, x + 10, y + 10)) k += `M${x - 6} ${y}l6 7l6-7`; return act('breathe', P('M' + b.map(p => p.map(f).join(' ')).join('L') + 'Z', { fill: C.pink, w: 3 }) + `<path d="${k}" stroke="${W2}" stroke-width="1.6" fill="none" opacity=".55"/>` + line('M300 232Q262 340 300 456M334 226Q302 340 338 456', 7, C.cream)); })(),
    at(134, 336, -10, face('tight', 'sulk'), .82), act('wave', arm([262, 330], [330, 232], [276, 130], 25)), line('M222 98q-14 18-6 40M200 86q-20 26-8 62M326 92q18 12 18 34', 3.2)),
};

/* the owl, drawn so that wings, head and eyes can all move */
const specs = (kind, look = [0, 0]) => {
  const pos = [[-44, 6], [44, 6]], lens = pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="35" fill="${C.owl}" stroke="${W2}" stroke-width="3.2"/>`).join('') + line('M-10 2q10-9 20 0M-79 0L-116-12M79 0L116-12', 3.2);
  const e = { open: ([x, y]) => `<ellipse cx="${x + look[0]}" cy="${y + look[1]}" rx="18" ry="20" fill="${W2}"/><circle cx="${x + look[0] + 6}" cy="${y + look[1] - 8}" r="4" fill="${C.cream}"/>`, wide: ([x, y]) => `<circle cx="${x + look[0]}" cy="${y + look[1]}" r="8" fill="${W2}"/>`,
    flat: ([x, y]) => `<path d="M${x - 18} ${y}a18 20 0 0 0 36 0z" fill="${W2}"/>` + line(`M${x - 33} ${y}h66`, 5), happy: ([x, y]) => line(`M${x - 18} ${y + 7}q18-24 36 0`, 6), sleep: ([x, y]) => line(`M${x - 18} ${y}q18 18 36 0`, 6), tight: ([x, y]) => line(x < 0 ? `M${x - 14} ${y - 13}l26 13l-26 13` : `M${x + 14} ${y - 13}l-26 13l26 13`, 6) }[kind];
  return lens + pos.map(e).join('');
};
const beak = open => open ? P('M-14 38h28l-14 14z', { fill: W2, w: 2 }) + P('M-12 46q12 34 24 0q-12 8-24 0z', { fill: C.orange, w: 3 }) : P('M-12 40h24l-12 22z', { fill: W2, w: 2 });
const crest = () => [[-14, 176], [4, 178], [22, 180]].map(([x]) => fur(limb([x * .5, -96], [x * .9, -118], [x * 1.9, -134], 8, 3), C.owl, { len: 3, density: 0, edge: 1 })).join('');
const owlHead = (eyes, { look, open, brow = '', extra = '' } = {}) => crest() + fur(blob([[-122, 8], [-104, -62], [-52, -104], [4, -112], [60, -102], [108, -58], [122, 10], [98, 74], [44, 108], [-44, 108], [-100, 74]]), C.owl, { density: .2, edge: 1, len: 7.5 }) + blush(-84, 50, 17, 9) + blush(84, 50, 17, 9) + specs(eyes, look) + beak(open) + (brow && line(brow, 6)) + extra;
const wing = (a, b, c, k = 1) => {                                // broad at the shoulder, ending in a fan of long flight feathers
  const t = Math.atan2(c[1] - b[1], c[0] - b[0]), p = (d, l) => [c[0] + Math.cos(t + d) * l, c[1] + Math.sin(t + d) * l], bk = [c[0] - Math.cos(t) * 26, c[1] - Math.sin(t) * 26];
  const tips = [[.95, 34], [-.95, 34], [.5, 50], [-.5, 50], [0, 58]].map(([d, l]) => fur(limb(bk, p(d, l * k * .45), p(d * .8, l * k), 15, 5, 5), C.owl, { len: 3.5, density: 0, edge: 1 })).join('');
  const q = (u, off) => { const n = z => (1 - u) ** 2 * a[z] + 2 * u * (1 - u) * b[z] + u * u * c[z], dx = 2 * (1 - u) * (b[0] - a[0]) + 2 * u * (c[0] - b[0]), dy = 2 * (1 - u) * (b[1] - a[1]) + 2 * u * (c[1] - b[1]), l = Math.hypot(dx, dy) || 1; return [n(0) - dy / l * off, n(1) + dx / l * off]; };
  let v = ''; for (const [u, off] of [[.38, -14], [.38, 14], [.55, 0], [.7, -13], [.7, 13], [.86, 0]]) { const [x, y] = q(u, off), [x2, y2] = q(Math.min(1, u + .17), off * .9); v += `M${f(x)} ${f(y)}L${f(x2)} ${f(y2)}`; }
  return tips + fur(limb(a, b, c, 27, 20, 13), C.owl, { len: 6, density: .25, edge: .95 }) + line(v, 2.6);
};
const scarf = (tail = [250, 330, 244, 392]) => { const band = blob([[122, 262], [150, 246], [240, 262], [330, 246], [358, 262], [364, 286], [340, 310], [240, 326], [140, 310], [116, 286]]), [x1, y1, x2, y2] = tail, t = limb([266, 296], [x1 + 20, y1], [x2 + 20, y2], 25, 27); const knit = p => { let k = ''; const xs = p.map(q => q[0]), ys = p.map(q => q[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y += 13) for (let x = Math.min(...xs); x < Math.max(...xs); x += 15) if (inside(p, x - 6, y - 3) && inside(p, x + 7, y + 7)) k += `M${f(x - 5)} ${f(y)}l5 6l5-6`; return P('M' + p.map(q => q.map(f).join(' ')).join('L') + 'Z', { fill: C.pink, w: 3 }) + `<path d="${k}" stroke="${W2}" stroke-width="1.7" fill="none" opacity=".65"/>`; }; return knit(t) + knit(band) + line('M150 288Q240 306 332 286', 2.6); };
const owlFeet = (y = 448) => line(`M200 ${y - 20}v18M200 ${y - 2}l-16 10M200 ${y - 2}l2 13M200 ${y - 2}l17 9M278 ${y - 20}v18M278 ${y - 2}l-16 10M278 ${y - 2}l2 13M278 ${y - 2}l17 9`, 6);
const owlBody = () => { let v = ''; for (const [x, y] of [[188, 352], [216, 366], [270, 362], [298, 350], [178, 384], [206, 398], [242, 402], [276, 396], [304, 382]]) v += `M${x - 7} ${y}q7 11 14 0`; return fur(blob([[118, 322], [152, 262], [240, 244], [328, 262], [362, 322], [350, 398], [296, 438], [184, 438], [130, 398]]), C.owl, { density: .25, edge: 1, len: 7.5 }) + line(v, 2.4); };

const owls = {
  /* one wing on the hip, the other pointing */
  'owl-stern': () => scene(shade(240, 460, 120), owlFeet(), owlBody(), wing([140, 300], [64, 330], [130, 372], .7), at(236, 152, 6, owlHead('flat', { brow: 'M-78-46L-20-30M78-46L20-30' })), scarf(), act('jab', wing([342, 296], [400, 290], [424, 226]) + rays(440, 172, 20, 36, -140, -20, 4))),
  /* leaning in with a magnifying glass */
  'owl-inspect': () => scene(shade(230, 460, 130), owlFeet(), owlBody(), wing([140, 304], [104, 360], [128, 402]), g('', scarf([230, 340, 206, 396])), act('peer', at(256, 176, 17, owlHead('open', { look: [8, 4], brow: 'M-74-44q28-20 52-8M22-40q26-6 52 2' })) + line('M330 236L384 330', 13) + line('M330 236L384 330', 6, C.orange) + `<circle cx="300" cy="188" r="59" fill="${C.owl}" stroke="${W2}" stroke-width="9"/><circle cx="306" cy="192" r="37" fill="${W2}"/><circle cx="319" cy="176" r="9" fill="${C.cream}"/>` + line('M262 168q8-20 26-24', 5, C.sky) + wing([344, 316], [416, 372], [384, 318], .7))),
  /* airborne with joy */
  'owl-delighted': () => scene(shade(240, 466, 80), act('jump', g('', owlFeet(440) + owlBody() + wing([138, 296], [58, 270], [50, 176], 1.1) + wing([342, 296], [422, 270], [430, 176], 1.1) + at(240, 148, -4, owlHead('happy', { open: true })) + scarf([286, 320, 322, 352]), 'translate(0 -4)')), line('M150 462q-12-10-26-8M330 462q12-10 26-8M196 470v-12M284 470v-12', 3.4), [[34, 74], [446, 66], [96, 28], [392, 22]].map(([x, y]) => line(`M${x - 10} ${y}h20M${x} ${y - 10}v20`, 4, C.orange)).join('')),
  /* reading out the evidence */
  'owl-tally': () => scene(shade(240, 460, 120), owlFeet(), owlBody(), at(222, 146, -9, owlHead('flat', { look: [0, 0], brow: 'M-76-34h46M30-44q22-8 46 4' })), scarf([210, 340, 196, 384]), at(330, 340, 7, P('M-62-76H62V80H-62z', { fill: '#b9764c', w: 3.4 }) + P('M-50-60H50V68H-50z', { fill: C.white, w: 2.4 }) + P('M-22-88H22V-66H-22z', { fill: C.honey, w: 3 }) + line('M-30-38v42M-10-40v42M10-38v42', 7, '#b93a22') + line('M-36 30H36M-36 48H12', 3)), wing([140, 300], [92, 356], [170, 372], .8), act('scribble', line('M424 402L372 366', 9, C.orange) + line('M372 366l-8-6', 6) + wing([356, 300], [452, 330], [428, 392], .6))),
  /* alarm clock overhead, beak wide open */
  'owl-alarm': () => scene(shade(240, 460, 120), owlFeet(), owlBody(), wing([138, 300], [66, 330], [54, 268]), at(230, 168, -8, owlHead('wide', { open: true, brow: 'M-78-46q28-18 56-4M22-50q28-14 56 4' })), scarf(), wing([342, 298], [440, 280], [424, 150], .5), act('ring', `<circle cx="378" cy="28" r="17" fill="${C.orange}" stroke="${W2}" stroke-width="4"/><circle cx="446" cy="28" r="17" fill="${C.orange}" stroke="${W2}" stroke-width="4"/>` + line('M384 116l-12 16M440 116l12 16', 7) + `<circle cx="412" cy="76" r="48" fill="${C.white}" stroke="${W2}" stroke-width="7"/>` + line('M412 46v30l20 12', 6)), line('M338 40q-16 34 0 70M320 26q-26 48 0 98', 4)),
  /* heels dug in, hauling on the blanket */
  'owl-tug': () => scene(shade(200, 462, 130), P('M480 322Q420 306 352 318Q322 326 330 350Q400 372 480 408z', { fill: C.pink, w: 3.4 }) + line('M372 330l6 8l7-7M400 326l6 8l7-7M430 326l6 8l7-7M388 348l6 8l7-7M420 350l6 8l7-7M450 346l6 8l7-7M446 374l6 8l7-7', 2), act('tug', g('', owlFeet() + owlBody() + at(228, 152, -10, owlHead('tight', { brow: 'M-78-40L-22-28M78-40L22-28' })) + scarf([200, 330, 160, 352]) + wing([158, 316], [226, 372], [316, 366], .6) + wing([334, 304], [340, 340], [352, 348], .6), 'rotate(-19 240 452) translate(6 0)')), drops([64, 74, 1.1], [120, 34, .9], [36, 134, .8]), line('M44 420q-18 6-30 0M58 442q-22 8-42 2', 3.6)),
};

/* both of them, defeated by one blanket */
const tucked = () => { const b = blob([[14, 330], [90, 298], [240, 306], [390, 296], [466, 332], [474, 440], [240, 466], [8, 440]]); let k = ''; for (let y = 300; y < 460; y += 16) for (let x = 10; x < 474; x += 18) if (inside(b, x - 8, y - 6) && inside(b, x + 10, y + 10)) k += `M${x - 6} ${y}l6 7l6-7`;
  return scene(P('M10 190Q16 116 90 122H390Q466 118 470 190Q474 300 440 318H40Q6 300 10 190z', { fill: C.white, w: 3.2 }), hatch(420, 150, 5, 9, 12), act('breathe', at(146, 226, -7, face('closed', 'smile'), .88)), at(342, 250, 14, owlHead('sleep'), .8), P('M' + b.map(p => p.map(f).join(' ')).join('L') + 'Z', { fill: C.pink, w: 3.2 }), `<path d="${k}" stroke="${W2}" stroke-width="1.6" fill="none" opacity=".55"/>`, line('M12 366Q240 394 472 366M10 394Q240 424 474 394', 7, C.cream), act('breathe', arm([146, 356], [250, 392], [330, 344], 25)), act('zzz', zed(236, 96, 1) + zed(272, 58, 1.4) + zed(318, 14, 1.8))); };

const art = { sitting: sitting(), koala: sitting({ mid: pillow, cls: 'koala' }), loaf: loaf(), burrito: loaf(true), starfish: starfish(), fern: fern(), sprig: sprig(), berries: berries() };
for (const [k, make] of Object.entries({ ...pandas, ...owls, tucked })) art[k] = make();
for (const k in food) art[k] = svg(120, 120, food[k], 'food');
fs.writeFileSync(path.join(__dirname, '../js/art.js'), '/* Generated by tools/draw.js. Edit that file, not this one. */\nwindow.ART = ' + JSON.stringify(art, null, 1) + ';\n');
