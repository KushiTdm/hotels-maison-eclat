const body = document.body;
const video = document.querySelector('.hero-video');

const LOADER_DELAY = 1300;   // laisse le loader disparaître avant de lancer la vidéo
const START_TIMEOUT = 8000;  // vidéo jamais démarrée (autoplay bloqué, fichier absent…)

function revealHero() {
  if (!body.classList.contains('intro')) return;
  body.classList.remove('intro');
  body.classList.add('intro-done');
  window.removeEventListener('wheel', revealHero);
  window.removeEventListener('touchmove', revealHero);
  window.removeEventListener('keydown', revealHero);
}

function whenLoaded() {
  return new Promise(resolve => {
    if (video.readyState >= 3) return resolve();
    video.addEventListener('canplay', resolve, { once: true });
  });
}

function initIntro() {
  if (!body.classList.contains('intro')) return;

  if (!video) {
    revealHero();
    return;
  }

  video.addEventListener('ended', revealHero);
  video.addEventListener('error', revealHero);
  video.querySelector('source')?.addEventListener('error', revealHero);

  // Le garde-fou ne démarre qu'une fois la lecture réellement lancée.
  const startTimer = setTimeout(revealHero, START_TIMEOUT);
  video.addEventListener('playing', () => {
    clearTimeout(startTimer);
    setTimeout(revealHero, (video.duration + 2) * 1000);
  }, { once: true });

  const loaderDelay = new Promise(resolve => setTimeout(resolve, LOADER_DELAY));
  Promise.all([whenLoaded(), loaderDelay])
    .then(() => video.play())
    .catch(revealHero);

  // L'utilisateur peut passer l'intro en faisant défiler la page.
  window.addEventListener('wheel', revealHero, { passive: true });
  window.addEventListener('touchmove', revealHero, { passive: true });
  window.addEventListener('keydown', revealHero);
}

initIntro();
