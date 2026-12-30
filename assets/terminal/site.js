import { Spring, runner, nearestAngle } from './vendor/kinetics.js';
import { blade } from './vendor/dial-art.js';
import { initProfile } from './profile.js';
import { initExhibition, initPassages, initScenery } from './interactions.js';

/* === Motion preference; content remains readable without JavaScript. === */
const root = document.documentElement;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('.motion-toggle');
let reduced = preference.matches;
let override = null;
try { override = localStorage.getItem('binbo-motion'); } catch { /* Storage is optional. */ }
if (override !== null) reduced = override === 'off';
function setMotion(value) {
  reduced = value;
  root.dataset.motion = value ? 'off' : 'on';
  toggle?.setAttribute('aria-pressed', String(value));
  if (toggle) toggle.querySelector('span').textContent = value ? 'OFF' : 'ON';
  document.dispatchEvent(new Event('binbo-motion'));
}
setMotion(reduced);
toggle?.addEventListener('click', () => {
  setMotion(!reduced);
  override = reduced ? 'off' : 'on';
  try { localStorage.setItem('binbo-motion', override); } catch { /* Storage is optional. */ }
});
preference.addEventListener('change', event => { if (override === null) setMotion(event.matches); });

/* === Main module -> child document -> section index. === */
const content = document.querySelector('[data-document-content]');
const index = document.querySelector('[data-document-index]');
let headings = [];
if (content && index) {
  headings = [...content.querySelectorAll('h2, h3.about-section-title, .interest-detail__section > h3')];
  headings.forEach((heading, i) => {
    if (!heading.id) heading.id = `reading-section-${i + 1}`;
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    const sectionLabel = heading.previousElementSibling;
    link.textContent = sectionLabel?.classList.contains('portfolio-section__index')
      ? sectionLabel.textContent.trim() : heading.textContent.trim();
    index.append(link);
  });
  if (!headings.length) {
    const link = document.createElement('a');
    link.href = '#content';
    link.textContent = '页面正文';
    index.append(link);
  }
  const links = [...index.querySelectorAll('a')];
  const mobileIndex = document.querySelector('[data-mobile-index]');
  if (headings.length && mobileIndex) {
    links.forEach(link => mobileIndex.append(link.cloneNode(true)));
    mobileIndex.closest('details').hidden = false;
    mobileIndex.addEventListener('click', event => {
      if (event.target.closest('a')) mobileIndex.closest('details').open = false;
    });
  }
  let queued = false;
  const updateIndex = () => {
    queued = false;
    let active = 0;
    headings.forEach((heading, i) => { if (heading.getClientRects().length && heading.getBoundingClientRect().top <= 190) active = i; });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const bounds = content.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - innerHeight + 180);
    const progress = Math.round(Math.max(0, Math.min(1, (180 - bounds.top) / travel)) * 100);
    document.querySelector('[data-reading-progress]').textContent = `${progress}%`;
    document.querySelector('[data-progress-bar]').style.width = `${progress}%`;
  };
  addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(updateIndex); }
  }, { passive: true });
  addEventListener('resize', updateIndex);
  updateIndex();
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }
}

/* === YHMX-style chapter dial; spring solver reused under MIT. === */
const map = document.querySelector('#site-map');
const stops = [...document.querySelectorAll('[data-dial-index]')];
const pointer = document.querySelector('.dial-pointer');
const dial = document.querySelector('.navigation-dial');
let dialGrip = null, suppressDialClick = false;
stops.forEach((stop, i) => {
  const bearing = i * 72, angle = bearing * Math.PI / 180;
  stop.style.left = `${50 + Math.sin(angle) * 37 - 14.2}%`;
  stop.style.top = `${50 - Math.cos(angle) * 37 - 14.2}%`;
  stop.insertAdjacentHTML('afterbegin', blade(bearing, false, i));
  stop.draggable = false;
});
dial.classList.add('is-mechanical');
const dialSpring = new Spring(0, 3, .76);
const animateDial = runner(dt => {
  pointer.style.transform = `rotate(${dialSpring.step(dt)}deg)`;
  document.querySelector('.dial-gearing').style.transform = `rotate(${-dialSpring.value * .45}deg)`;
  return dialSpring.moving;
});
function selectChapter(i, free = false) {
  const stop = stops[i];
  document.querySelector('[data-dial-title]:not(a)').textContent = stop.dataset.dialTitle;
  document.querySelector('[data-dial-number]').textContent = stop.dataset.dialLabel;
  stops.forEach((item, n) => item.classList.toggle('is-selected', n === i));
  if (free) return;
  dialSpring.target = nearestAngle(dialSpring.value, i * 72);
  if (reduced) {
    dialSpring.snap();
    pointer.style.transform = `rotate(${dialSpring.value}deg)`;
  } else animateDial();
}
const moduleOrder = ['about', 'publications', 'projects', 'cv', 'interests'];
document.querySelectorAll('.map-trigger').forEach(button => button.addEventListener('click', () => {
  selectChapter(Math.max(0, moduleOrder.indexOf(root.dataset.module)));
  map.showModal();
}));
document.querySelector('.map-close')?.addEventListener('click', () => map.close());
map?.addEventListener('click', event => { if (event.target === map) {
  const box = map.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) map.close();
} });
map?.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
  if (!event.target.closest('.navigation-dial')) return;
  event.preventDefault();
  const current = stops.findIndex(stop => stop.classList.contains('is-selected'));
  const next = (current + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + stops.length) % stops.length;
  selectChapter(next);
  stops[next].focus();
});
stops.forEach((stop, i) => {
  stop.addEventListener('pointerenter', () => { if (!dialGrip) selectChapter(i); });
  stop.addEventListener('focus', () => selectChapter(i));
});
map?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => map.close()));
const selectedChapter = () => Math.max(0, stops.findIndex(stop => stop.classList.contains('is-selected')));
document.querySelector('.dial-enter').addEventListener('click', () => stops[selectedChapter()].click());
dial.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
  const box = dial.getBoundingClientRect();
  dialGrip = { id: event.pointerId, x: box.left + box.width / 2, y: box.top + box.height / 2, startX: event.clientX, startY: event.clientY, moved: false };
  suppressDialClick = false;
  dial.setPointerCapture(event.pointerId);
});
dial.addEventListener('pointermove', event => {
  if (dialGrip?.id !== event.pointerId) return;
  if (!dialGrip.moved && Math.hypot(event.clientX - dialGrip.startX, event.clientY - dialGrip.startY) < 6) return;
  dialGrip.moved = true;
  const angle = Math.atan2(event.clientX - dialGrip.x, dialGrip.y - event.clientY) * 180 / Math.PI;
  dialSpring.snap(nearestAngle(dialSpring.value, angle));
  pointer.style.transform = `rotate(${dialSpring.value}deg)`;
  selectChapter(Math.round(((angle % 360 + 360) % 360) / 72) % stops.length, true);
});
const releaseDial = event => {
  if (dialGrip?.id !== event.pointerId) return;
  suppressDialClick = dialGrip.moved;
  dialGrip = null;
  selectChapter(selectedChapter());
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => dial.addEventListener(name, releaseDial));
dial.addEventListener('click', event => {
  if (suppressDialClick) { event.preventDefault(); event.stopPropagation(); suppressDialClick = false; }
}, true);
dial.addEventListener('click', event => {
  if (!event.defaultPrevented && !event.target.closest('a,button')) stops[selectedChapter()].click();
});
let wheelSum = 0, lastWheel = 0;
dial.addEventListener('wheel', event => {
  if (event.ctrlKey || event.metaKey || dialGrip) return;
  event.preventDefault();
  if (event.timeStamp - lastWheel > 180) wheelSum = 0;
  wheelSum += event.deltaY * (event.deltaMode ? 30 : 1);
  if (Math.abs(wheelSum) >= 45) {
    selectChapter((selectedChapter() + Math.sign(wheelSum) + stops.length) % stops.length);
    wheelSum = 0;
  }
  lastWheel = event.timeStamp;
}, { passive: false });

/* === Three scenery plates, explicitly controlled by the reader. === */
const terrains = [...document.querySelectorAll('.terrain-image')];
const terrainButtons = [...document.querySelectorAll('[data-terrain]')];
terrainButtons.forEach((button, i) => button.addEventListener('click', () => {
  terrains.forEach((image, n) => image.classList.toggle('is-active', n === i));
  terrainButtons.forEach((item, n) => item.setAttribute('aria-pressed', String(n === i)));
  const passLandscape = document.querySelector('.pass-landscape img');
  if (passLandscape && terrains[i]) passLandscape.src = terrains[i].src;
  try { sessionStorage.setItem('binbo-terrain', String(i)); } catch { /* Optional display state. */ }
}));

/* === Original images can be inspected without losing the reading position. === */
const viewer = document.querySelector('.image-viewer');
const gallery = [...(content?.querySelectorAll('.portfolio-figure img') || [])];
let imageIndex = 0;
const displayImage = i => {
  imageIndex = i;
  const image = gallery[i];
  viewer.querySelector('img').src = image.currentSrc || image.src;
  viewer.querySelector('img').alt = image.alt;
  viewer.querySelector('p').textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
  viewer.querySelector('[data-viewer-count]').textContent = `${String(i + 1).padStart(2, '0')} / ${String(gallery.length).padStart(2, '0')}`;
  viewer.querySelector('.viewer-previous').disabled = i === 0;
  viewer.querySelector('.viewer-next').disabled = i === gallery.length - 1;
};
gallery.forEach((image, i) => {
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-haspopup', 'dialog');
  const open = () => {
    displayImage(i);
    viewer.showModal();
  };
  image.addEventListener('click', open);
  image.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
  });
});
viewer?.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer?.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer?.querySelector('.viewer-previous').addEventListener('click', () => { if (imageIndex > 0) displayImage(imageIndex - 1); });
viewer?.querySelector('.viewer-next').addEventListener('click', () => { if (imageIndex < gallery.length - 1) displayImage(imageIndex + 1); });
viewer?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' && imageIndex > 0) { event.preventDefault(); displayImage(imageIndex - 1); }
  if (event.key === 'ArrowRight' && imageIndex < gallery.length - 1) { event.preventDefault(); displayImage(imageIndex + 1); }
});

/* === Suntory activity images; paging is controlled by the reader. === */
document.querySelectorAll('[data-suntory-carousel]').forEach(carousel => {
  const slides = [...carousel.querySelectorAll('[data-suntory-slide]')];
  const previous = carousel.querySelector('[data-suntory-previous]');
  const next = carousel.querySelector('[data-suntory-next]');
  let selected = 0;
  const show = index => {
    selected = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => { slide.hidden = i !== selected; });
    carousel.querySelector('[data-suntory-count]').textContent = `${String(selected + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    previous.disabled = selected === 0;
    next.disabled = selected === slides.length - 1;
  };
  previous.addEventListener('click', () => show(selected - 1));
  next.addEventListener('click', () => show(selected + 1));
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(selected + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  carousel.querySelector('[data-suntory-controls]').hidden = false;
  show(0);
});

/* === Staggered reveal from frontend-slides, adapted to long-form reading. === */
if (!reduced && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  }), { threshold: .04 });
  document.querySelectorAll('.portfolio-card, .portfolio-criteria, .interest-overview-card, .interest-game-card, .interest-music-row, .home-project, .cv-entry').forEach(element => {
    element.classList.add('reveal-ready');
    reveal.observe(element);
  });
}

initProfile(() => reduced);
initExhibition(() => reduced);
initScenery(() => reduced);
initPassages(() => reduced);
