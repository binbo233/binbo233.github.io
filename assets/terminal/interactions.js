import { Spring, runner, limit } from './vendor/kinetics.js';

/* === A three-file exhibition; uses the original cards and their full text. === */
export function initExhibition(isReduced) {
  const grid = document.querySelector('.portfolio-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.portfolio-card')];
  if (cards.length < 2) return;
  grid.dataset.exhibition = 'true';
  const selector = document.createElement('div');
  selector.className = 'project-switcher';
  selector.setAttribute('role', 'tablist');
  selector.setAttribute('aria-label', '选择项目档案');
  const footer = document.createElement('div');
  footer.className = 'exhibition-footer';
  footer.innerHTML = '<span class="exhibition-count" aria-live="polite"></span><div><button type="button" aria-label="上一个项目">←</button><button type="button" aria-label="下一个项目">→</button></div>';
  let selected = 0;
  const tabs = cards.map((card, i) => {
    const title = card.querySelector('.portfolio-card__title').textContent.split('｜')[0];
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `project-tab-${i + 1}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `project-panel-${i + 1}`);
    const code = document.createElement('span');
    code.textContent = `0${i + 1} / CASE FILE`;
    tab.append(code, title);
    card.id = `project-panel-${i + 1}`;
    card.setAttribute('role', 'tabpanel');
    card.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => choose(i));
    selector.append(tab);
    return tab;
  });
  function choose(i, focus = false) {
    const direction = i >= selected ? 1 : -1;
    selected = (i + cards.length) % cards.length;
    cards.forEach((card, n) => card.classList.toggle('is-exhibited', n === selected));
    tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', String(n === selected)); tab.tabIndex = n === selected ? 0 : -1; });
    footer.querySelector('span').textContent = `0${selected + 1} / 0${cards.length} · SELECTED WORK`;
    if (!isReduced()) cards[selected].animate([{ opacity: .3, transform: `translateX(${direction * 20}px)`, clipPath: 'inset(0 5% 0 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0)' }], { duration: 460, easing: 'cubic-bezier(.16,.92,.22,1)' });
    if (focus) tabs[selected].focus({ preventScroll: true });
    try { sessionStorage.setItem('binbo-project', String(selected)); } catch { /* Selection is optional state. */ }
  }
  grid.before(selector); grid.after(footer);
  selector.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const focused = tabs.indexOf(event.target.closest('[role="tab"]'));
    const cursor = focused >= 0 ? focused : selected;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 : cursor + (event.key === 'ArrowRight' ? 1 : -1);
    choose(next, true);
  });
  const arrows = footer.querySelectorAll('button');
  arrows[0].addEventListener('click', () => choose(selected - 1));
  arrows[1].addEventListener('click', () => choose(selected + 1));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    const card = target?.closest('.portfolio-card');
    if (card) choose(cards.indexOf(card));
  });
  let startX = null, swiped = false;
  grid.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') { startX = event.clientX; swiped = false; } }, { passive: true });
  grid.addEventListener('pointerup', event => {
    if (startX !== null && Math.abs(event.clientX - startX) > 65) { swiped = true; choose(selected + (event.clientX < startX ? 1 : -1)); }
    startX = null;
  }, { passive: true });
  grid.addEventListener('pointercancel', () => { startX = null; });
  grid.addEventListener('click', event => { if (swiped) { event.preventDefault(); event.stopPropagation(); swiped = false; } }, true);
  try { const saved = Number(sessionStorage.getItem('binbo-project')); if (Number.isInteger(saved) && saved >= 0 && saved < cards.length) selected = saved; } catch { /* Default to the first file. */ }
  choose(selected);
}

/* === Landscape camera, with spring easing and explicit drag mode. === */
export function initScenery(isReduced) {
  const home = document.querySelector('.home-landscape');
  if (!home) return;
  const art = home.querySelector('.landscape-art');
  const inspect = home.querySelector('.terrain-inspect');
  const x = new Spring(0, 2.5, .82), y = new Spring(0, 2.5, .82);
  let inspecting = false, grip = null;
  const tick = runner(dt => {
    if (isReduced()) { x.snap(); y.snap(); } else { x.step(dt); y.step(dt); }
    art.style.setProperty('--pan-x', `${x.value}px`);
    art.style.setProperty('--pan-y', `${y.value}px`);
    return x.moving || y.moving;
  });
  inspect.addEventListener('click', () => {
    inspecting = !inspecting;
    home.classList.toggle('is-inspecting', inspecting);
    inspect.setAttribute('aria-pressed', String(inspecting));
    inspect.textContent = inspecting ? '完成取景 ✓' : '自由取景 ⤢';
    if (!inspecting) { x.target = y.target = 0; tick(); }
  });
  home.addEventListener('pointerdown', event => {
    if (!inspecting || event.target.closest('button,a') || event.button !== 0) return;
    grip = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: x.value, panY: y.value };
    home.setPointerCapture(event.pointerId);
  });
  home.addEventListener('pointermove', event => {
    if (grip?.id === event.pointerId) {
      x.target = limit(grip.panX + event.clientX - grip.x, -110, 110);
      y.target = limit(grip.panY + event.clientY - grip.y, -70, 70);
      tick();
    } else if (!inspecting && event.pointerType === 'mouse' && !isReduced()) {
      const box = home.getBoundingClientRect();
      x.target = ((event.clientX - box.left) / box.width - .5) * -15;
      y.target = ((event.clientY - box.top) / box.height - .5) * -9;
      tick();
    }
  }, { passive: true });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => home.addEventListener(name, () => { grip = null; }));
  home.addEventListener('pointerleave', () => { if (!inspecting) { x.target = y.target = 0; tick(); } });
  home.addEventListener('keydown', event => { if (event.key === 'Escape' && inspecting) inspect.click(); });
  try { const saved = sessionStorage.getItem('binbo-terrain'); if (saved !== null && ['0', '1', '2'].includes(saved)) home.querySelector(`[data-terrain="${saved}"]`).click(); } catch { /* Default scenery remains available. */ }
}

/* === Mechanical chapter gates; ordinary document navigation stays native. === */
export function initPassages(isReduced) {
  const html = document.documentElement;
  const labels = { projects: 'PROJECTS', publications: 'RESEARCH', cv: 'EXPERIENCE', interests: 'AFTER HOURS', about: 'PROFILE' };
  document.querySelector('[data-passage-label]').textContent = labels[html.dataset.module] || 'BINBO';
  let leaving = false;
  const clear = () => { delete html.dataset.depart; delete html.dataset.arrival; leaving = false; };
  setTimeout(() => { delete html.dataset.arrival; }, 850);
  addEventListener('pageshow', event => { if (event.persisted) clear(); });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin || /\.[a-z0-9]+$/i.test(target.pathname) || (target.pathname === location.pathname && target.search === location.search)) return;
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    if (isReduced() || leaving) return;
    event.preventDefault(); leaving = true;
    const module = target.pathname.split('/')[1] || 'home';
    const kind = ['publications', 'cv'].includes(module) ? 'print' : module === 'about' ? 'profile' : module === 'interests' ? 'interests' : 'projects';
    document.querySelector('[data-passage-label]').textContent = labels[module] || 'BINBO';
    html.dataset.depart = kind;
    try { sessionStorage.setItem('binbo-passage', JSON.stringify({ kind, path: target.pathname, time: Date.now() })); } catch { /* A missing arrival animation does not affect navigation. */ }
    setTimeout(() => location.assign(target.href), kind === 'print' ? 310 : 240);
  });
}
