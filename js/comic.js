/* A four-panel comic. Each picture wakes up once the one before it has been solved. */
(() => {
  const C = CONTENT.comic, strip = document.querySelector('.strip'), hint = document.querySelector('.comic .hint');
  const plate = `<span class="dish"><i></i><span class="bisc">${ART.biscuit}</span></span>`;
  strip.innerHTML = `
    <button type="button" class="panel p1"><img class="who" src="assets/img/owl.webp" alt="Owl"><span class="say">${C.one.before}</span><span class="table"></span>${plate}</button>
    <button type="button" class="panel p2" disabled><span class="say">${C.two[0]}</span><span class="creep"><span class="panda" data-eyes="open" data-mouth="smile">${ART.sitting}</span></span><span class="table"></span>${plate}</button>
    <button type="button" class="panel p3" disabled><span class="say">${C.three.before}</span><span class="culprit"><img src="assets/img/panda-biscuit.webp" alt="The panda, holding the biscuit"></span></button>
    <button type="button" class="panel p4" disabled><span class="court"><img src="assets/img/panda-laughing.webp" alt="The panda, giggling"><img src="assets/img/owl-winking.webp" alt="Owl, winking"></span><span class="say">${C.four.before}</span><span class="stamp" hidden>${C.four.stamp}</span></button>`;
  const [a, b, c, d] = strip.children, say = (p, t) => { const s = p.querySelector('.say'); s.textContent = t; s.animate([{ transform: 'scale(.7) rotate(-3deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' }); };
  let peeks = 0;
  const wake = (p, n) => { hint.textContent = C.hints[n]; if (!p?.disabled) return; p.disabled = false; setTimeout(() => p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 500); };
  a.onclick = () => { a.classList.add('done'); say(a, C.one.after); wake(b, 1); };
  b.onclick = () => { if (peeks >= 3) return; peeks++; b.dataset.peek = peeks; if (peeks < 3) say(b, C.two[peeks]); else { b.querySelector('.panda').dataset.mouth = 'chew'; b.querySelector('.panda').dataset.eyes = 'happy'; b.classList.add('done'); wake(c, 2); } };
  c.onclick = () => { if (!c.classList.contains('done')) { c.classList.add('done'); say(c, C.three.after); wake(d, 3); } crumbs(c.querySelector('.culprit')); };
  d.onclick = () => { if (d.classList.contains('done')) return hearts(d, 6); d.classList.add('done'); d.querySelector('.stamp').hidden = false; setTimeout(() => say(d, C.four.after), 550); hint.textContent = C.hints[4]; };
})();

function crumbs(el, x = .6, y = .62) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < 12; i++) { const s = document.createElement('i'); s.className = 'crumb'; s.style.left = r.left + r.width * x + 'px'; s.style.top = r.top + r.height * y + 'px'; s.style.width = s.style.height = 4 + Math.random() * 7 + 'px'; document.body.append(s); const dx = (Math.random() - .5) * 170;
    s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .6}px,${-30 - Math.random() * 40}px) rotate(120deg)`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${130 + Math.random() * 60}px) rotate(400deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.3,.2,.7,1)' }).finished.then(() => s.remove()); }
}
