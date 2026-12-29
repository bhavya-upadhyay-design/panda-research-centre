/* Case studies: short four-panel strips, each ending in an observation. The words live in content.js. */
(() => {
  const cases = CONTENT.comics, box = document.querySelector('.strip'), picks = document.querySelector('.cases'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#26312f', cream = '#fae8d1', lens = [[470, 463], [616, 403]];
  const eye = {
    open: ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="29" fill="${ink}"/><circle cx="${x + 7}" cy="${y - 13}" r="5" fill="${cream}"/>`,
    flat: ([x, y]) => `<g transform="rotate(-22 ${x} ${y})"><path d="M${x - 25} ${y}a25 27 0 0 0 50 0z" fill="${ink}"/><path d="M${x - 40} ${y}h80" stroke="${ink}" stroke-width="8" stroke-linecap="round"/></g>`,
    sleep: ([x, y]) => `<path transform="rotate(-22 ${x} ${y})" d="M${x - 27} ${y - 2}q27 26 54 0" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`,
  };
  const draw = c => {
    if (c.who === 'owl') return `<span class="owlet"><span><img src="assets/img/owl.webp" alt=""><svg viewBox="0 0 1254 1254"><g fill="${cream}"><circle cx="472" cy="463" r="37"/><circle cx="617" cy="403" r="37"/></g>${lens.map(eye[c.eyes || 'open']).join('')}</svg></span></span>`;
    const art = c.who === 'panda' ? 'sitting' : c.who;
    return `<span class="panda is-${art}" data-eyes="${c.eyes || 'closed'}" data-mouth="${c.mouth || 'smile'}">${ART[art]}${c.holding ? `<span class="in-paw">${ART[c.holding]}</span>` : ''}</span>`;
  };
  const name = c => c.who === 'owl' ? 'Owl' : 'Panda';
  function show(n) {
    const c = cases[n];
    box.innerHTML = `<h2>${c.title}</h2><ol>${c.panels.map(p => `<li class="${p.cast.length > 1 ? 'both' : ''} ${p.from || ''}"><p><span class="sr">${name(p.cast[p.from === 'right' ? p.cast.length - 1 : 0])}: </span>${p.say}</p><div class="cast" aria-hidden="true">${p.cast.map(draw).join('')}</div></li>`).join('')}</ol><p class="observed"><strong>Observation:</strong> ${c.observation}</p>`;
    [...picks.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  }
  picks.innerHTML = cases.map((c, i) => `<button type="button" data-i="${i}">${c.title}</button>`).join('');
  picks.onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
  box.onclick = e => { const c = e.target.closest('li')?.querySelector('.cast'); if (c && !calm.matches) c.animate([{ transform: 'none' }, { transform: 'scale(1.06,.9)' }, { transform: 'translateY(-9%) scale(.97,1.05)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
  show(0);
})();

function crumbs(el, x = .6, y = .62) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < 12; i++) { const s = document.createElement('i'); s.className = 'crumb'; s.style.left = r.left + r.width * x + 'px'; s.style.top = r.top + r.height * y + 'px'; s.style.width = s.style.height = 4 + Math.random() * 7 + 'px'; document.body.append(s); const dx = (Math.random() - .5) * 170;
    s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .6}px,${-30 - Math.random() * 40}px) rotate(120deg)`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${130 + Math.random() * 60}px) rotate(400deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.3,.2,.7,1)' }).finished.then(() => s.remove()); }
}
