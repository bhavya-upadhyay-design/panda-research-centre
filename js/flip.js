/* A page turn that bends like paper.
   The sheet rolls over a soft, slightly slanted cylinder that travels from the right edge to the spine,
   then wraps round the spine and out of sight behind the folder. The front is clipped in place;
   the curled underside is painted on a canvas above it. */
window.curl = (() => {
  const grain = new Image(); grain.src = 'assets/img/grain.webp';
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const WRAP = 13;                                                             // how far the sheet bulges past the spine

  function outline(W, H, rad) {                                                // rounded rectangle, walked in small steps
    const p = [], side = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9); for (let i = 0; i < n; i++) p.push([mix(x0, x1, i / n), mix(y0, y1, i / n)]); };
    const corner = (cx, cy, a) => { for (let i = 0; i < 7; i++) { const t = a + i / 7 * Math.PI / 2; p.push([cx + Math.cos(t) * rad, cy + Math.sin(t) * rad]); } };
    side(rad, 0, W - rad, 0); corner(W - rad, rad, -Math.PI / 2); side(W, rad, W, H - rad); corner(W - rad, H - rad, 0);
    side(W - rad, H, rad, H); corner(rad, H - rad, Math.PI / 2); side(0, H - rad, 0, rad); corner(rad, rad, Math.PI); return p;
  }

  function shape(t, W, H, edge) {
    const lift = Math.sin(Math.PI * clamp(t, 0, 1)), ang = mix(.44, -.035, 1 - (1 - t) ** 2.4) + Math.sin(t * 9) * .025;
    const base = clamp(W * .085, 30, 96) * (.5 + .6 * lift), tan = Math.tan(ang), reach = H / 2 * Math.abs(tan);
    const c = mix(W + reach + 6, -(base * 1.7 + reach + 8), t), cos = Math.cos(ang), sin = Math.sin(ang);
    const wrap = WRAP * clamp((1 - t) * 7, 0, 1);
    const R = v => { const k = clamp(v / H, -.7, .7); return base * (1 + .32 * k - .5 * k * k); };            // fuller in the middle, so the roll bows
    const at = (v, off, z) => { let x = c - v * sin + off * cos, y = H / 2 + v * cos + off * sin; y = H * .6 + (y - H * .6) * (1 + z / 7000);
      return x < 0 ? [-wrap * Math.sin(Math.min(-x / WRAP, Math.PI / 2)), y] : [x, y]; };
    const local = ([x, y]) => { const a = x - c, b = y - H / 2, v = -a * sin + b * cos, d = a * cos + b * sin; return { v, d, over: d - R(v) * Math.PI / 2 }; };
    const L = edge.map(local);
    const walk = (sign, put) => {                                             // the part of the sheet on one side of the roll's crest
      let s = 0; L.forEach((q, i) => { if (q.over * sign > L[s].over * sign) s = i; }); if (L[s].over * sign <= 0) return [];
      const out = []; let gone = null;
      for (let i = 0; i <= L.length; i++) { const q = L[(s + i) % L.length], p = L[(s + i - 1 + L.length) % L.length], a = q.over * sign > 0, b = p.over * sign > 0;
        if (i && a !== b) { const k = p.over / (p.over - q.over), v = mix(p.v, q.v, k); if (b) gone = v; else for (let j = 0; j <= 18; j++) { const u = mix(gone, v, j / 18); out.push(put(u, R(u) * Math.PI / 2)); } }
        if (a && i < L.length) out.push(put(q.v, q.d)); }
      return out;
    };
    const front = walk(-1, (v, d) => { const r = R(v), o = d <= 0 ? d : r * Math.sin(Math.min(d / r, Math.PI / 2)); return [c - v * sin + o * cos, H / 2 + v * cos + o * sin]; });
    const back = walk(1, (v, d) => { const r = R(v), a = d / r; return a < Math.PI ? at(v, r * Math.sin(a), r * (1 - Math.cos(a))) : at(v, Math.PI * r - d, 2 * r); });
    return { front, back, c, cos, sin, r: base, lift };
  }

  return function curl(book, sheet, { forward = true, ms = 1200, paper = '#f3e6cf' } = {}) {
    const W = book.clientWidth, H = book.clientHeight, rad = parseFloat(getComputedStyle(book).getPropertyValue('border-top-left-radius')) || 20, edge = outline(W, H, rad);
    const M = 140, dpr = Math.min(devicePixelRatio || 1, 2), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'curl';
    cv.width = (W + M * 2) * dpr; cv.height = (H + M * 2) * dpr; cv.style.cssText = `left:${-M}px;top:${-M}px;width:${W + M * 2}px;height:${H + M * 2}px`; book.append(cv);
    const tex = grain.complete && grain.naturalWidth ? g.createPattern(grain, 'repeat') : null;
    const trace = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };

    function draw(t) {
      const s = shape(t, W, H, edge); g.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr); g.clearRect(-M, -M, W + M * 2, H + M * 2);
      sheet.style.clipPath = s.front.length > 2 ? `polygon(${s.front.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'inset(50%)';
      if (s.back.length < 3) return;
      g.save(); trace(edge); g.clip();                                         // the shadow falls on the folder only, never on the desk
      g.shadowColor = `rgba(31,43,44,${.2 + .22 * s.lift})`; g.shadowBlur = (26 + 40 * s.lift) * dpr; g.shadowOffsetX = 12 * dpr; g.shadowOffsetY = 10 * dpr; g.fillStyle = paper; trace(s.back); g.fill(); g.restore();
      g.save(); trace(s.back); g.clip(); g.fillStyle = paper; g.fillRect(-M, -M, W + M * 2, H + M * 2);
      if (tex) { g.fillStyle = tex; g.fillRect(-M, -M, W + M * 2, H + M * 2); }
      const px = o => [s.c + o * s.cos, H / 2 + o * s.sin], [x0, y0] = px(s.r * 1.08), [x1, y1] = px(-s.r * 3.4);
      const l = g.createLinearGradient(x0, y0, x1, y1); [[0, 'rgba(60,44,28,.42)'], [.07, 'rgba(60,44,28,.2)'], [.17, 'rgba(255,255,255,.12)'], [.25, 'rgba(255,255,255,.5)'], [.37, 'rgba(255,255,255,.12)'], [.6, 'rgba(60,44,28,.09)'], [1, 'rgba(60,44,28,.02)']].forEach(q => l.addColorStop(...q));
      g.fillStyle = l; g.fillRect(-M, -M, W + M * 2, H + M * 2);
      const e = g.createLinearGradient(-WRAP, 0, 46, 0); e.addColorStop(0, 'rgba(60,44,28,.4)'); e.addColorStop(.35, 'rgba(60,44,28,.12)'); e.addColorStop(1, 'rgba(60,44,28,0)'); g.fillStyle = e; g.fillRect(-WRAP, -M, 60, H + M * 2);
      g.restore(); trace(s.back); g.strokeStyle = 'rgba(60,44,28,.2)'; g.lineWidth = 1; g.stroke();
    }
    const ease = x => x < .5 ? 4 * x ** 3 * .55 + x * .45 : 1 - ((2 - 2 * x) ** 3 / 2 * .55 + (1 - x) * .45);
    draw(forward ? 0 : 1);
    return new Promise(done => { let t0; const step = now => { t0 ??= now; const x = Math.min(1, (now - t0) / ms), k = ease(x); draw(forward ? k : 1 - k); if (x < 1) requestAnimationFrame(step); else done(() => { sheet.style.clipPath = ''; cv.remove(); }); }; requestAnimationFrame(step); });
  };
})();
