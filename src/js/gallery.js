// Galeries de photos des chambres, sur le modèle des sites d'hôtels haut de gamme :
// - carte : carrousel à balayer (scroll-snap), compteur « 1 / 4 », points, flèches au survol ;
// - visionneuse plein écran : glisser, flèches, clavier, légende (chambre, salle de bain, vue…),
//   zoom à deux doigts natif.
import { siteLang } from './portfolio.js';

const LANG = siteLang();
const LABELS = {
  chambre: { fr: 'Chambre', es: 'Habitación', en: 'Bedroom', vi: 'Phòng ngủ' },
  salon: { fr: 'Salon', es: 'Salón', en: 'Living room', vi: 'Phòng khách' },
  bain: { fr: 'Salle de bain', es: 'Baño', en: 'Bathroom', vi: 'Phòng tắm' },
  vue: { fr: 'Vue', es: 'Vista', en: 'View', vi: 'Tầm nhìn' },
  terrasse: { fr: 'Terrasse', es: 'Terraza', en: 'Terrace', vi: 'Sân hiên' },
  jardin: { fr: 'Jardin', es: 'Jardín', en: 'Garden', vi: 'Khu vườn' },
  piscine: { fr: 'Piscine', es: 'Piscina', en: 'Pool', vi: 'Hồ bơi' },
  detail: { fr: 'Détails', es: 'Detalles', en: 'Details', vi: 'Chi tiết' },
  exterieur: { fr: 'Extérieur', es: 'Exterior', en: 'Exterior', vi: 'Bên ngoài' },
};
const UI = {
  fr: { prev: 'Photo précédente', next: 'Photo suivante', close: 'Fermer', photos: 'photos', open: 'Agrandir la photo' },
  es: { prev: 'Foto anterior', next: 'Foto siguiente', close: 'Cerrar', photos: 'fotos', open: 'Ampliar la foto' },
  en: { prev: 'Previous photo', next: 'Next photo', close: 'Close', photos: 'photos', open: 'Enlarge photo' },
  vi: { prev: 'Ảnh trước', next: 'Ảnh tiếp theo', close: 'Đóng', photos: 'ảnh', open: 'Phóng to ảnh' },
}[LANG] || {};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// La légende vient du nom du fichier : …-bain.webp, …-vue.webp
export function photoLabel(src) {
  const key = String(src).split('/').pop().replace(/\.[a-z0-9]+$/i, '').split('-').pop();
  return LABELS[key]?.[LANG] || LABELS[key]?.fr || '';
}

export function photosOf(room) {
  const list = room.gallery?.length ? room.gallery : [room.image];
  return [...new Set(list.filter(Boolean))];
}

export function cardGallery(room) {
  const photos = photosOf(room);
  const n = photos.length;
  return `
    <div class="rc" data-photos="${esc(encodeURIComponent(JSON.stringify(photos)))}" data-title="${esc(room.name)}">
      <div class="rc-track">${photos.map((src, i) => `
        <button type="button" class="rc-slide" data-i="${i}" aria-label="${esc(UI.open)} ${i + 1}/${n}">
          <img src="${esc(src)}" alt="${esc(room.name)}${photoLabel(src) ? ` · ${esc(photoLabel(src))}` : ''}" ${i ? 'loading="lazy"' : ''} decoding="async" width="800" height="600">
        </button>`).join('')}
      </div>
      ${n > 1 ? `
        <span class="rc-count" aria-live="polite">1 / ${n}</span>
        <button type="button" class="rc-nav rc-prev" aria-label="${esc(UI.prev)}">‹</button>
        <button type="button" class="rc-nav rc-next" aria-label="${esc(UI.next)}">›</button>
        <div class="rc-dots" aria-hidden="true">${photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
    </div>`;
}

export function initGalleries(root = document) {
  root.querySelectorAll('.rc:not([data-ready])').forEach(rc => {
    rc.dataset.ready = '1';
    const track = rc.querySelector('.rc-track');
    const photos = JSON.parse(decodeURIComponent(rc.dataset.photos));
    const count = rc.querySelector('.rc-count');
    const dots = [...rc.querySelectorAll('.rc-dots i')];
    let current = 0;
    const update = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i === current) return;
      current = i;
      if (count) count.textContent = `${i + 1} / ${photos.length}`;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    };
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    const go = dir => track.scrollTo({ left: (current + dir) * track.clientWidth, behavior: 'smooth' });
    rc.querySelector('.rc-prev')?.addEventListener('click', e => { e.stopPropagation(); go(-1); });
    rc.querySelector('.rc-next')?.addEventListener('click', e => { e.stopPropagation(); go(1); });
    track.addEventListener('click', e => {
      const s = e.target.closest('.rc-slide');
      if (s) openLightbox(photos, Number(s.dataset.i), rc.dataset.title);
    });
  });
}

/* ---------- Visionneuse plein écran ---------- */
export function openLightbox(photos, start = 0, title = '') {
  const last = document.activeElement;
  const box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', title);
  box.innerHTML = `
    <div class="lb-top"><p class="lb-title">${esc(title)}</p><span class="lb-count"></span>
      <button type="button" class="lb-close" aria-label="${esc(UI.close)}">×</button></div>
    <div class="lb-track">${photos.map(src => `
      <figure class="lb-slide"><img src="${esc(src)}" alt="${esc(title)}${photoLabel(src) ? ` · ${esc(photoLabel(src))}` : ''}" decoding="async">
      ${photoLabel(src) ? `<figcaption>${esc(photoLabel(src))}</figcaption>` : ''}</figure>`).join('')}</div>
    ${photos.length > 1 ? `<button type="button" class="lb-nav lb-prev" aria-label="${esc(UI.prev)}">‹</button>
    <button type="button" class="lb-nav lb-next" aria-label="${esc(UI.next)}">›</button>
    <div class="lb-thumbs">${photos.map((src, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`;
  document.body.append(box);
  document.body.classList.add('lb-open');
  const track = box.querySelector('.lb-track');
  const count = box.querySelector('.lb-count');
  const thumbs = [...box.querySelectorAll('.lb-thumbs button')];
  let current = -1;
  const update = () => {
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i === current) return;
    current = i;
    count.textContent = `${i + 1} / ${photos.length}`;
    thumbs.forEach((b, k) => b.classList.toggle('on', k === i));
    thumbs[i]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  const go = i => track.scrollTo({ left: Math.max(0, Math.min(photos.length - 1, i)) * track.clientWidth, behavior: 'smooth' });
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  requestAnimationFrame(() => { track.scrollLeft = start * track.clientWidth; update(); requestAnimationFrame(() => box.classList.add('open')); });
  const close = () => {
    box.classList.remove('open');
    document.body.classList.remove('lb-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => box.remove(), 200);
    last?.focus?.();
  };
  const onKey = e => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'ArrowLeft') go(current - 1);
  };
  document.addEventListener('keydown', onKey);
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev')?.addEventListener('click', () => go(current - 1));
  box.querySelector('.lb-next')?.addEventListener('click', () => go(current + 1));
  thumbs.forEach(b => b.addEventListener('click', () => go(Number(b.dataset.i))));
  box.querySelector('.lb-close').focus();
}
