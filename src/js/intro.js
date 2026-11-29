// Intro de l'accueil : le texte n'attend plus la fin de la vidéo.
// - le contenu apparaît dès que le loader s'efface (≈ 0,5 s, ou tout de suite si
//   la page a déjà été vue pendant la visite) ;
// - la vidéo ne se charge que sur grand écran, connexion normale et sans
//   préférence « réduire les animations » : sur mobile, l'image d'affiche suffit.
const body = document.body;
const video = document.querySelector('.hero-video');
const seen = document.documentElement.classList.contains('seen');

function revealHero() {
  if (!body.classList.contains('intro')) return;
  body.classList.remove('intro');
  body.classList.add('intro-done');
}

function wantsVideo() {
  if (!video) return false;
  const conn = navigator.connection || {};
  if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return window.matchMedia('(min-width: 900px)').matches;
}

setTimeout(revealHero, seen ? 0 : 500);

if (wantsVideo()) {
  video.preload = 'auto';
  video.load();
  video.addEventListener('canplay', () => video.play().catch(() => {}), { once: true });
}
