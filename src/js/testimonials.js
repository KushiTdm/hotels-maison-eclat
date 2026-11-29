const INTERVAL = 6500;
const SWIPE_THRESHOLD = 40;

export function initTestimonialCarousel(root) {
  if (!root) return;

  const track = root.querySelector('.testimonial-track');
  const slides = [...root.querySelectorAll('.testimonial-slide')];
  const dots = [...root.querySelectorAll('.testimonial-dot')];
  let index = 0;
  let timer = null;
  let hovering = false;
  let visible = true;

  root.style.setProperty('--interval', `${INTERVAL}ms`);

  function go(next) {
    index = (next + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-selected', String(i === index));
      // relance l'animation de la barre de progression
      if (i === index) {
        dot.classList.remove('active');
        void dot.offsetWidth;
        dot.classList.add('active');
      }
    });
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
  }

  function schedule() {
    stop();
    if (hovering || !visible || document.hidden) {
      root.classList.add('paused');
      return;
    }
    root.classList.remove('paused');
    timer = setTimeout(() => {
      go(index + 1);
      schedule();
    }, INTERVAL);
  }

  const move = delta => {
    go(index + delta);
    schedule();
  };

  root.querySelector('[data-testimonial-prev]').addEventListener('click', () => move(-1));
  root.querySelector('[data-testimonial-next]').addEventListener('click', () => move(1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    go(i);
    schedule();
  }));

  root.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  root.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  root.addEventListener('focusin', () => { hovering = true; schedule(); });
  root.addEventListener('focusout', () => { hovering = false; schedule(); });
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  });
  document.addEventListener('visibilitychange', schedule);

  // Balayage tactile
  let startX = 0;
  let startY = 0;
  root.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    hovering = true;
    schedule();
  }, { passive: true });
  root.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    hovering = false;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      move(dx < 0 ? 1 : -1);
    } else {
      schedule();
    }
  }, { passive: true });

  // Ne défile que lorsque le carrousel est visible à l'écran
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.3 }).observe(root);

  go(0);
  schedule();
}
