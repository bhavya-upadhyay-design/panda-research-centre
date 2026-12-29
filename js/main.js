/* The folder itself: cover, page flips, tabs, and Owl's wandering eyes. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), body = document.body, book = $('.book'), cover = $('.cover');
  const pages = [...document.querySelectorAll('.page')], tabs = $('.tabs'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let at = -1, busy = false;                                 // -1 is the cover
  document.querySelectorAll('[data-art]').forEach(e => { e.innerHTML = ART[e.dataset.art]; });

  pages.forEach((p, i) => {
    p.style.zIndex = pages.length - i;
    const t = document.createElement('button'); t.type = 'button'; t.textContent = p.dataset.tab; t.onclick = () => go(i); tabs.append(t);
  });

  function settle() {
    body.dataset.state = at < 0 ? 'cover' : 'open'; body.dataset.page = at < 0 ? '' : pages[at].id;
    pages.forEach((p, i) => { p.classList.toggle('here', i === at); p.inert = i !== at; p.style.visibility = i === at || (at < 0 && i === 0) ? 'visible' : 'hidden'; });
    [...tabs.children].forEach((t, i) => i === at ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
    cover.inert = at >= 0; cover.style.visibility = at < 0 ? 'visible' : 'hidden';
    tabs.inert = $('.pager').inert = $('.flip-top').inert = at < 0;
    const last = at === pages.length - 1; $('.next').setAttribute('aria-label', last ? 'Close the folder' : 'Next page'); $('.prev').setAttribute('aria-label', at === 0 ? 'Back to the cover' : 'Previous page');
    try { history.replaceState(null, '', at < 0 ? location.pathname + location.search : '#' + pages[at].id); } catch {}
  }

  /* sheets that have been turned lie behind the folder, their edges just showing */
  const stack = $('.stack'), tints = ['var(--blue)', 'var(--peach)', 'var(--forest)', 'var(--honey)', 'var(--blue)'];
  function tuck(n, animate) {
    while (stack.children.length > n) stack.lastChild.remove();
    while (stack.children.length < n) { const i = stack.children.length, s = document.createElement('i'), rest = `translate(${(i + 1) * 3}px,${(i + 1) * 4}px) rotate(${[.12, -.1, .16, -.06, .1][i % 5]}deg)`;
      s.style.cssText = `background-color:${tints[i % tints.length]};z-index:${-i};transform:${rest}`; stack.append(s);
      if (animate) s.animate([{ transform: 'none' }, { transform: `translate(${(i + 1) * 3 + 9}px,${(i + 1) * 4 + 5}px) rotate(.5deg)`, offset: .45 }, { transform: rest }], { duration: 520, easing: 'ease-out' }); }
  }
  async function turn(el, forward, n, ms = 1200) {
    body.classList.add('flipping'); if (!forward) tuck(n);
    if (forward) setTimeout(() => tuck(n, true), ms * .86);
    const clear = await window.curl(book, el, { forward, ms, paper: el === cover ? '#6ba0c6' : '#f3e6cf' }); body.classList.remove('flipping'); return clear;
  }

  async function go(to) {
    if (busy || to === at) return; if (to >= pages.length) to = -1; if (to < -1 || to === at) return;
    busy = true; window.closeNote(false); const from = at, closing = to < 0;
    if (to >= 0) $('.paper', pages[to]).scrollTop = 0;
    if (still.matches) { at = to; body.classList.toggle('opened', at >= 0); tuck(at + 1); settle(); (at < 0 ? cover : pages[at]).animate([{ opacity: 0 }, { opacity: 1 }], 200); enter(); busy = false; return; }

    if (from < 0) {                                          // open the folder
      $('.owl').animate([{ transform: 'none' }, { transform: 'scale(1.05,.92)', offset: .25 }, { transform: 'translateY(-9%) scale(.97,1.05)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
      hearts($('.owl'), 5); await wait(260); body.classList.add('opened'); body.dataset.state = 'opening'; await wait(400);
      pages.forEach((p, i) => { p.style.visibility = i === to ? 'visible' : 'hidden'; }); enter(to);
      const clear = await turn(cover, true, to + 1); at = to; settle(); clear(); $('.next').focus({ preventScroll: true });
    } else if (closing) {                                    // and shut it again
      cover.style.visibility = 'visible'; body.dataset.state = 'opening'; const clear = await turn(cover, false, 0); clear(); at = -1; body.classList.remove('opened'); settle(); $('.open').focus({ preventScroll: true }); await wait(350);
    } else {
      const forward = to > from, sheet = pages[forward ? from : to], under = pages[forward ? to : from];
      sheet.style.visibility = under.style.visibility = 'visible'; sheet.style.zIndex = 50; if (forward) enter(to);
      [...tabs.children].forEach((t, i) => i === to ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')); body.dataset.page = pages[to].id;
      const clear = await turn(sheet, forward, to + 1); at = to; settle(); clear(); sheet.style.zIndex = pages.length - pages.indexOf(sheet); if (!forward) enter();
    }
    busy = false;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function enter(i = at) { pages.forEach((p, j) => { if (j !== i) p.classList.remove('seen'); }); if (i >= 0) requestAnimationFrame(() => pages[i].classList.add('seen')); }

  $('.open').onclick = () => go(0); $('.next').onclick = $('.flip-top').onclick = () => go(at + 1); $('.prev').onclick = () => go(at - 1);
  addEventListener('keydown', e => {
    if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' && window.noteOpen()) return window.closeNote();
    if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft' && at >= 0) go(at - 1);
  });
  let sx, sy, sok;
  book.addEventListener('touchstart', e => { sok = e.touches.length === 1 && !e.target.closest('input,.hold') && !window.noteOpen(); sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', e => { if (!sok) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) { if (dx < 0) go(at + 1); else if (at >= 0) go(at - 1); } });

  /* Owl */
  const look = $('.look'), head = $('.owl-head'), owl = $('.owl'), quip = $('.quip'); let q = 0, qt;
  const want = { x: 0, y: 0 }, now = { x: 0, y: 0 }; let raf = 0, moved = 0;      // where Owl wants to look, and where the head has got to
  const follow = () => {
    now.x += (want.x - now.x) * .11; now.y += (want.y - now.y) * .11;
    const m = 15 / Math.max(1, Math.hypot(want.x, want.y)); look.style.transform = `translate(${want.x * m}px,${want.y * m}px)`;         // eyes lead, in artwork units
    if (!still.matches) head.style.transform = `perspective(900px) translate(${now.x * 1.3}%,${now.y * .9}%) rotateY(${now.x * 17}deg) rotateX(${now.y * -13}deg) rotate(${now.x * 8 + now.y * 2}deg)`;
    raf = at < 0 && Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > .002 ? requestAnimationFrame(follow) : 0;
  };
  const lookAt = (x, y) => { want.x = Math.max(-1, Math.min(1, x)); want.y = Math.max(-1, Math.min(1, y)); raf ||= requestAnimationFrame(follow); };
  const track = e => { if (at >= 0) return; moved = Date.now(); const r = owl.getBoundingClientRect(), k = Math.max(260, r.width * .85); lookAt((e.clientX - r.left - r.width * .43) / k, (e.clientY - r.top - r.height * .34) / k); };
  addEventListener('pointermove', track); addEventListener('pointerdown', track);
  setInterval(() => { if (at < 0 && !still.matches && !document.hidden && Date.now() - moved > 4000) lookAt(Math.random() * 1.6 - .8, Math.random() * 1.2 - .5); }, 2600);   // no cursor, as on a phone: glance about
  $('.owl').onclick = () => { quip.textContent = CONTENT.owlQuips[q++ % CONTENT.owlQuips.length]; quip.classList.add('on'); clearTimeout(qt); qt = setTimeout(() => quip.classList.remove('on'), 3200);
    if (!still.matches) $('.owl').animate([{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], { duration: 520 }); };

  /* small pleasures */
  const pair = $('.pair'); pair.onclick = () => { pair.classList.add('close'); hearts(pair, 7); setTimeout(() => pair.classList.remove('close'), 1500); };
  const plate = $('.plate'); let c = 0; plate.onclick = () => { const cap = CONTENT.plateCaptions; $('.caption').textContent = cap[++c % cap.length]; crumbs(plate, .62, .72);
    if (!still.matches) $('img', plate).animate([{ transform: 'none' }, { transform: 'scale(1.03,.965)' }, { transform: 'none' }, { transform: 'scale(1.025,.97)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); };
  $('.spot').onclick = e => hearts(e.currentTarget, 9);
  $('.fireflies').innerHTML = Array.from({ length: 16 }, () => `<i style="left:${(Math.random() * 96 + 2).toFixed(1)}%;top:${(Math.random() * 72 + 16).toFixed(1)}%;animation-delay:${(-Math.random() * 9).toFixed(1)}s;animation-duration:${(6 + Math.random() * 6).toFixed(1)}s"></i>`).join('');

  const start = pages.findIndex(p => '#' + p.id === location.hash); if (start >= 0) { at = start; body.classList.add('opened'); tuck(at + 1); }
  settle(); enter();
  addEventListener('hashchange', () => { const i = pages.findIndex(p => '#' + p.id === location.hash); if (i >= 0) go(i); });
})();
