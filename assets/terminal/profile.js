import { Spring, runner, limit } from './vendor/kinetics.js';
import { Suspension } from './vendor/suspension.js';

/* YHMX's constrained lanyard physics, fitted to binbo's personal information. */
export function initProfile(isReduced) {
  const dialog = document.querySelector('#personal-pass');
  const stage = dialog.querySelector('.pass-stage');
  const carrier = dialog.querySelector('.pass-carrier');
  const card = dialog.querySelector('.pass-sleeve');
  const faceFront = card.querySelector('.pass-front');
  const faceBack = card.querySelector('.pass-back');
  const cords = [...dialog.querySelectorAll('[data-cord]')];
  const rig = new Suspension();
  const flip = new Spring(0, 2.3, .72);
  const lean = new Spring(0, 3.2, .75);
  let unit = 350, centerX = 0, centerY = 0, grab = null, blockClick = false;
  let reverse = false;
  const paint = () => {
    const body = rig.body;
    carrier.style.transform = `translate3d(${body.x * unit}px,${body.y * unit}px,0) rotate(${body.angle}rad)`;
    card.style.transform = `rotateY(${flip.value * 180 + lean.value * 7}deg)`;
    card.style.setProperty('--pass-gloss', `${50 + lean.value * 30 + body.angle * 40}%`);
    const pin = rig.pin();
    cords.forEach((cord, i) => {
      const points = [...rig.cords[i], pin];
      cord.setAttribute('d', points.map((point, n) => `${n ? 'L' : 'M'}${centerX + point.x * unit},${centerY + point.y * unit}`).join(' '));
    });
  };
  const tick = runner(dt => {
    if (!dialog.open || document.hidden) return false;
    if (isReduced()) { flip.snap(); lean.snap(0); rig.reset(centerY / unit, .55); }
    else { rig.step(dt); flip.step(dt); lean.step(dt); }
    paint();
    return rig.awake || flip.moving || lean.moving;
  });
  function resize() {
    if (!dialog.open) return;
    unit = card.offsetHeight;
    centerX = stage.clientWidth / 2;
    centerY = Math.min(stage.clientHeight * .56, unit * .85);
    carrier.style.left = `${centerX - card.offsetWidth / 2}px`;
    carrier.style.top = `${centerY - unit / 2}px`;
    const svg = dialog.querySelector('.pass-lanyards');
    svg.setAttribute('viewBox', `0 0 ${stage.clientWidth} ${stage.clientHeight}`);
    rig.reset(centerY / unit, Math.min(.62, stage.clientWidth / unit * .35));
    paint();
  }
  function face(back) {
    reverse = back;
    flip.target = back ? 1 : 0;
    card.setAttribute('aria-pressed', String(back));
    faceFront.setAttribute('aria-hidden', String(back));
    faceBack.setAttribute('aria-hidden', String(!back));
    dialog.querySelector('.pass-flip').textContent = back ? '翻到正面 ↻' : '翻到背面 ↻';
    if (isReduced()) flip.snap(); else rig.bounce(back ? .38 : -.38);
    tick();
  }
  document.querySelectorAll('.profile-trigger').forEach(button => button.addEventListener('click', () => {
    document.querySelector('#site-map')?.close();
    dialog.showModal();
    resize();
    face(false);
    if (!isReduced()) { rig.bounce(.7); tick(); }
  }));
  dialog.querySelector('.pass-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.pass-flip').addEventListener('click', () => face(!reverse));
  card.addEventListener('click', event => {
    if (blockClick && event.detail) { blockClick = false; return; }
    face(!reverse);
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); face(!reverse); }
  });
  card.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    grab = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    blockClick = false;
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointermove', event => {
    if (grab?.id !== event.pointerId || isReduced()) return;
    if (!grab.moved && Math.hypot(event.clientX - grab.x, event.clientY - grab.y) < 6) return;
    const box = stage.getBoundingClientRect();
    if (!grab.moved) {
      grab.moved = true;
      rig.grab((grab.x - box.left - centerX) / unit, (grab.y - box.top - centerY) / unit);
    }
    rig.follow((event.clientX - box.left - centerX) / unit, (event.clientY - box.top - centerY) / unit);
    lean.target = limit((event.clientX - grab.x) / unit, -1.5, 1.5);
    tick();
  });
  const release = event => {
    if (grab?.id !== event.pointerId) return;
    blockClick = grab.moved;
    grab = null;
    rig.release(); lean.target = 0; tick();
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => card.addEventListener(name, release));
  dialog.addEventListener('close', () => { rig.release(); tick.stop(); grab = null; });
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (document.hidden) tick.stop(); else if (dialog.open) tick(); });
  document.addEventListener('binbo-motion', () => { if (dialog.open) tick(); });
}
