/* Field observations: five notes pinned to a page, each opening into a small interactive article. */
(() => {
  const D = CONTENT, page = document.querySelector('.observations'), sheet = page.querySelector('.sheet'), list = page.querySelector('.notes');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const panda = (eyes, mouth) => `<div class="panda" data-eyes="${eyes}" data-mouth="${mouth}">${ART.sitting}</div>`;
  const posed = art => `<div class="panda" data-eyes="closed" data-mouth="smile">${ART[art]}</div>`;
  const wave = { squeak: 'M2 20l5-9 5 20 6-28 6 32 5-20 5 9h12l5-9 5 20 6-28 6 32 5-20 5 9h12', hum: 'M2 20q8-14 16 0t16 0 16 0 16 0 16 0 16 0', huff: 'M2 20l3-15 3 30 3-32 3 34 3-28 3 24 3-20 3 16 3-12 3 9 3-6 3 3h54', snore: 'M2 26q14 0 22-10t18-12q8 0 8 22h10q8 0 14-10t14-10q8 0 8 20' };

  const notes = {
    day: { thumb: posed('loaf'), build(stage, live) {
      const H = D.day.hours;
      stage.innerHTML = `<div class="sky"></div><i class="orb"></i><div class="act"></div>
        <div class="clock"><output></output><div class="track">${H.map(h => `<i class="k-${h.pose}" style="flex:${h.to - h.from}"></i>`).join('')}
        <input type="range" min="0" max="23.75" step="0.25" value="7" aria-label="Time of day"></div>
        <div class="ticks"><span>midnight</span><span>noon</span><span>midnight</span></div></div>`;
      const poses = {
        loaf: posed('loaf') + '<span class="zzz"><i>z</i><i>z</i><i>z</i></span>', burrito: posed('burrito') + '<span class="zzz"><i>z</i><i>z</i><i>z</i></span>',
        awake: panda('closed', 'o'), eating: panda('happy', 'chew') + `<span class="in-paw">${ART.dumpling}</span>`,
        thinking: panda('open', 'smile') + `<span class="thought">${ART.noodles}</span>`,
        held: '<div class="held"><img src="assets/img/panda-laughing.webp" alt=""><img src="assets/img/owl-winking.webp" alt=""></div>',
      };
      const r = stage.querySelector('input'), act = stage.querySelector('.act'), out = stage.querySelector('output'); let pose;
      const draw = () => {
        const t = +r.value, h = H.find(x => t >= x.from && t < x.to) || H[H.length - 1], hh = Math.floor(t), mm = String(Math.round(t % 1 * 60)).padStart(2, '0');
        const clock = `${hh % 12 || 12}:${mm} ${hh < 12 ? 'am' : 'pm'}`;
        if (h.pose !== pose) { pose = h.pose; act.className = 'act act-' + pose; act.innerHTML = poses[pose]; }
        out.textContent = clock; r.setAttribute('aria-valuetext', `${clock}, ${h.name}`);
        const day = Math.max(0, Math.sin((t - 6) / 12 * Math.PI));
        stage.style.setProperty('--day', Math.min(1, day * 1.8).toFixed(2)); stage.style.setProperty('--t', t / 24);
        const sun = t >= 6 && t < 18, p = sun ? (t - 6) / 12 : ((t + 6) % 24) / 12;
        const orb = stage.querySelector('.orb'); orb.className = 'orb ' + (sun ? 'sun' : 'moon'); orb.style.left = 8 + p * 78 + '%'; orb.style.top = 44 - Math.sin(p * Math.PI) * 38 + '%';
        const html = `<strong>${h.name}</strong><br>${h.note}`; if (live.innerHTML !== html) live.innerHTML = html;
      };
      r.addEventListener('input', draw); draw();
    } },

    eats: { thumb: `<div class="snacks">${ART.dumpling}${ART.honey}${ART.noodles}</div>`, build(stage, live) {
      stage.innerHTML = `${panda('open', 'smile')}<div class="tray">${D.eats.foods.map((f, i) => `<button type="button" data-i="${i}">${ART[f.art]}<span>${f.name}</span></button>`).join('')}</div>`;
      live.innerHTML = D.eats.start; const p = stage.querySelector('.panda'); let run = 0;
      stage.querySelector('.tray').addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b) return; const f = D.eats.foods[b.dataset.i], me = ++run;
        const wait = ms => new Promise(r => setTimeout(r, ms)), face = (a, m) => { p.dataset.eyes = a; p.dataset.mouth = m; };
        stage.querySelectorAll('.flying').forEach(x => x.remove()); p.classList.remove('no', 'munch'); face('open', f.love ? 'open' : 'smile');
        const svg = b.querySelector('svg'), a = svg.getBoundingClientRect(), s = stage.getBoundingClientRect(), h = p.getBoundingClientRect();
        const fly = document.createElement('span'); fly.className = 'flying'; fly.innerHTML = svg.outerHTML;
        Object.assign(fly.style, { left: a.left - s.left + 'px', top: a.top - s.top + 'px', width: a.width + 'px' }); stage.append(fly);
        const dx = h.left + h.width * .61 - a.left - a.width / 2, dy = h.top + h.height * .44 - a.top - a.height / 2;
        const mid = `translate(${dx * .5}px,${dy - 40}px) rotate(-14deg)`, end = `translate(${dx}px,${dy}px)`;
        const anim = fly.animate(f.love ? [{ transform: 'none' }, { transform: mid }, { transform: end, opacity: 1, offset: .9 }, { transform: end + ' scale(.3)', opacity: 0 }]
          : [{ transform: 'none' }, { transform: mid }, { transform: end, offset: .5 }, { transform: end, offset: .7 }, { transform: 'none' }], { duration: still.matches ? 1 : f.love ? 620 : 1300, easing: 'cubic-bezier(.3,.7,.3,1)' });
        if (!f.love) { await wait(480); if (me !== run) return; face('closed', 'smile'); p.classList.add('no'); }
        await anim.finished; fly.remove(); if (me !== run) return;
        if (f.love) { face('happy', 'chew'); p.classList.add('munch'); }
        const hearts = f.love ? `<span class="love" role="img" aria-label="${f.love} out of 5">${'♥'.repeat(f.love)}${'♡'.repeat(Math.max(0, 5 - f.love))}</span> ${f.love}/5` : '<span class="love" role="img" aria-label="0 out of 5">♡♡♡♡♡</span> 0/5';
        live.innerHTML = `<strong>${f.name}</strong><br>${f.note}<br>${hearts}`; b.classList.add('tried');
        await wait(1700); if (me === run) { p.classList.remove('munch', 'no'); face('open', 'smile'); }
      });
    } },

    sleeps: { thumb: posed('starfish'), build(stage, live) {
      const P = D.sleeps.positions;
      stage.innerHTML = `<div class="bed"><div class="act"></div></div><div class="picker" role="group" aria-label="Sleeping position">${P.map((p, i) => `<button type="button" data-i="${i}">${p.name}</button>`).join('')}</div>`;
      const pick = i => { const p = P[i]; stage.querySelector('.act').innerHTML = posed(p.art) + '<span class="zzz"><i>z</i><i>z</i><i>z</i></span>'; stage.querySelector('.act').className = 'act act-' + p.art;
        stage.querySelectorAll('.picker button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
        live.innerHTML = `<strong>${p.name}</strong><br>${p.note}<span class="room">Room left for Owl: ${p.room}%<i><b style="width:${p.room}%"></b></i></span>`; };
      stage.addEventListener('click', e => { const b = e.target.closest('.picker button'); if (b) pick(+b.dataset.i); }); pick(0);
    } },

    sounds: { thumb: `<div class="peek">${panda('happy', 'open')}</div>`, build(stage, live) {
      stage.innerHTML = `<div class="peek">${panda('open', 'smile')}</div><div class="calls">${D.sounds.calls.map((c, i) => `<button type="button" data-i="${i}"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${wave[c.id]}"/></svg><span>${c.name}</span></button>`).join('')}</div>`;
      live.textContent = 'He is waiting to be asked.'; const p = stage.querySelector('.panda'), mood = { squeak: ['open', 'open'], hum: ['happy', 'smile'], huff: ['closed', 'o'], snore: ['closed', 'o'] }; let timer;
      stage.querySelector('.calls').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const c = D.sounds.calls[b.dataset.i];
        const ms = window.squeak(c.id); [p.dataset.eyes, p.dataset.mouth] = mood[c.id]; live.innerHTML = `<strong>${c.name}</strong><br>${c.means}`;
        stage.querySelectorAll('.calls button').forEach(x => x.classList.remove('on')); void b.offsetWidth; b.style.setProperty('--ms', ms + 'ms'); b.classList.add('on'); p.classList.add('talk');
        clearTimeout(timer); timer = setTimeout(() => { p.classList.remove('talk'); p.dataset.eyes = 'open'; p.dataset.mouth = 'smile'; b.classList.remove('on'); }, ms + 150); });
    } },

    hugs: { thumb: '<div class="held"><img src="assets/img/panda-laughing.webp" alt=""><img src="assets/img/owl-winking.webp" alt=""></div>', build(stage, live) {
      stage.innerHTML = '<div class="hugging"><img src="assets/img/panda-laughing.webp" alt=""><img src="assets/img/owl-winking.webp" alt=""></div><button class="btn hold" type="button"><i></i><span>Press and hold to hug</span></button><p class="tally"></p>';
      const S = D.hugs.stages, btn = stage.querySelector('.hold'), box = stage.querySelector('.hugging'), tally = stage.querySelector('.tally'); let v = 0, on = false, last, raf, shown = -1, done = false, n = 0;
      try { n = +localStorage.getItem('hugs') || 0; } catch {}
      const count = () => { tally.textContent = n ? `Hugs on record: ${n}` : 'Hugs on record: none yet, which is alarming'; };
      const say = i => { if (i !== shown) { shown = i; live.textContent = S[i].note; } };
      const tick = now => { const dt = Math.min(60, now - (last || now)); last = now; v = Math.max(0, Math.min(100, v + dt * (on ? .032 : -.12)));
        stage.style.setProperty('--hug', v / 100);
        if (on) say(S.reduce((a, s, i) => v >= s.at ? i : a, 0));
        if (on && Math.random() < v / 900) hearts(box, 1);
        if (v >= 100 && !done) { done = true; n++; try { localStorage.setItem('hugs', n); } catch {} count(); hearts(box, 14); }
        raf = on || v > 0 ? requestAnimationFrame(tick) : 0; };
      const go = () => { if (on) return; on = true; done = v >= 100; box.classList.add('on'); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      const stop = () => { if (!on) return; on = false; box.classList.remove('on'); if (!done) { shown = -1; live.textContent = D.hugs.early; } };
      btn.addEventListener('pointerdown', e => { if (e.button) return; try { btn.setPointerCapture(e.pointerId); } catch {} go(); });
      ['pointerup', 'pointercancel', 'blur'].forEach(t => btn.addEventListener(t, stop)); btn.addEventListener('contextmenu', e => e.preventDefault());
      btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } }); btn.addEventListener('keyup', stop);
      say(0); count();
    } },
  };

  const order = Object.keys(notes); let from = null;
  list.innerHTML = order.map(k => `<button class="note note-${k}" type="button" data-note="${k}"><span class="pic" aria-hidden="true">${notes[k].thumb}</span><span class="words"><span class="q">${D[k].title}</span><span class="t">${D[k].teaser}</span></span></button>`).join('');

  const rectClip = el => { const a = page.getBoundingClientRect(), b = el.getBoundingClientRect(); return `inset(${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px round 10px)`; };
  function fill(k) {
    const d = D[k], nx = order[(order.indexOf(k) + 1) % order.length];
    sheet.className = 'sheet sheet-' + k; sheet.setAttribute('aria-label', d.title);
    sheet.innerHTML = `<div class="stage"></div><div class="read"><button class="back" type="button"><img src="assets/img/arrow-left.svg" alt="" width="20" height="20">All observations</button>
      <h2 tabindex="-1">${d.title}</h2><p class="intro">${d.intro}</p><p class="live" aria-live="polite"></p><p class="finding"><strong>Finding</strong>${d.finding}</p>
      <button class="more" type="button" data-note="${nx}">Next: ${D[nx].title}<img src="assets/img/arrow-right.svg" alt="" width="20" height="20"></button></div>`;
    notes[k].build(sheet.querySelector('.stage'), sheet.querySelector('.live'));
  }
  function open(k, swap) {
    fill(k); from = list.querySelector(`[data-note="${k}"]`); const was = sheet.hidden; sheet.hidden = false; sheet.scrollTop = 0;
    list.inert = page.querySelector('.notes-head').inert = true;
    if (still.matches) sheet.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    else if (was && !swap) sheet.animate([{ clipPath: rectClip(from) }, { clipPath: 'inset(0 0 0 0 round 10px)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    else sheet.animate([{ transform: 'translateX(60px) rotate(1.5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    sheet.querySelector('h2').focus({ preventScroll: true });
  }
  async function close(focus = true) {
    if (sheet.hidden) return; list.inert = page.querySelector('.notes-head').inert = false;
    if (!still.matches && focus) await sheet.animate([{ clipPath: 'inset(0 0 0 0 round 10px)' }, { clipPath: rectClip(from) }], { duration: 340, easing: 'cubic-bezier(.5,0,.2,1)' }).finished;
    sheet.hidden = true; sheet.innerHTML = ''; if (focus) from?.focus({ preventScroll: true });
  }
  list.addEventListener('click', e => { const b = e.target.closest('[data-note]'); if (b) open(b.dataset.note); });
  sheet.addEventListener('click', e => { if (e.target.closest('.back')) close(); const m = e.target.closest('.more'); if (m) open(m.dataset.note, true); });
  window.closeNote = close; window.noteOpen = () => !sheet.hidden;
})();

/* hearts that float up out of an element */
function hearts(el, n = 6) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = Math.min(n, 1);
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) { const h = document.createElement('span'); h.className = 'heart'; h.textContent = '♥'; h.style.left = r.left + r.width * (.2 + Math.random() * .6) + 'px'; h.style.top = r.top + r.height * (.2 + Math.random() * .4) + 'px'; h.style.fontSize = 14 + Math.random() * 18 + 'px'; document.body.append(h);
    h.animate([{ transform: 'translate(-50%,0) scale(.3)', opacity: 0 }, { transform: `translate(${(Math.random() - .5) * 40}px,-30px) scale(1)`, opacity: 1, offset: .25 }, { transform: `translate(${(Math.random() - .5) * 110}px,${-110 - Math.random() * 70}px) scale(.8) rotate(${(Math.random() - .5) * 50}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, delay: i * 45, easing: 'ease-out', fill: 'backwards' }).finished.then(() => h.remove()); }
}

/* the panda's voice, synthesised, so there are no sound files to load */
window.squeak = (() => { let ctx; return id => {
  const ms = { squeak: 620, hum: 1500, huff: 520, snore: 2000 }[id]; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return ms;
  ctx ||= new AC(); ctx.resume(); const t = ctx.currentTime + .02, out = ctx.createGain(); out.gain.value = .22; out.connect(ctx.destination);
  const tone = (at, len, pts, type = 'sine', vol = 1) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; pts.forEach(([k, f], i) => o.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](f, t + at + k * len)); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .03); g.gain.linearRampToValueAtTime(vol * .7, t + at + len * .6); g.gain.linearRampToValueAtTime(0, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len); };
  const breath = (at, len, f0, f1, vol) => { const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'bandpass'; q.Q.value = 1.4; q.frequency.setValueAtTime(f0, t + at); q.frequency.linearRampToValueAtTime(f1, t + at + len); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol, t + at + len * .3); g.gain.linearRampToValueAtTime(0, t + at + len); s.connect(q).connect(g).connect(out); s.start(t + at); };
  if (id === 'squeak') { tone(0, .22, [[0, 620], [.5, 1250], [1, 900]], 'triangle'); tone(.3, .3, [[0, 700], [.4, 1500], [1, 1050]], 'triangle'); }
  if (id === 'hum') [262, 330, 294, 392].forEach((f, i) => { tone(i * .34, .4, [[0, f], [1, f * 1.02]], 'sine', .9); tone(i * .34, .4, [[0, f * 2], [1, f * 2]], 'sine', .15); });
  if (id === 'huff') { breath(0, .45, 1500, 500, 2.2); tone(0, .3, [[0, 240], [1, 140]], 'triangle', .5); }
  if (id === 'snore') { breath(0, .85, 260, 480, 2.6); tone(.1, .7, [[0, 70], [1, 95]], 'sawtooth', .28); tone(1.05, .7, [[0, 900], [.6, 640], [1, 520]], 'sine', .35); }
  return ms;
}; })();
