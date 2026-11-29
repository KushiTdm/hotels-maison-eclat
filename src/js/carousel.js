let currentSlide = 0;
let totalSlides = 0;
let autoplayInterval = null;

function initCarousel() {
  const track = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const currentSlideEl = document.getElementById('current-slide');

  if (!track) return;

  setTimeout(() => {
    totalSlides = track.children.length;

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
      });
    }

    const container = document.querySelector('.carousel-container');
    let startX = 0;
    container?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    container?.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) goToSlide(currentSlide + (dx < 0 ? 1 : -1));
    }, { passive: true });

    updateCarousel();
  }, 1500);
}

function goToSlide(index) {
  if (index < 0) {
    currentSlide = totalSlides - 1;
  } else if (index >= totalSlides) {
    currentSlide = 0;
  } else {
    currentSlide = index;
  }

  updateCarousel();
  resetAutoplay();
}

function updateCarousel() {
  const track = document.getElementById('carousel-track');
  const currentSlideEl = document.getElementById('current-slide');

  if (!track) return;

  const slideWidth = track.children[0]?.offsetWidth || 0;
  track.style.transform = `translateX(-${currentSlide * slideWidth}px)`;

  if (currentSlideEl) {
    currentSlideEl.textContent = currentSlide + 1;
  }
}

function resetAutoplay() {
  if (autoplayInterval) {
    clearInterval(autoplayInterval);
  }
}

function startAutoplay() {
  autoplayInterval = setInterval(() => {
    goToSlide(currentSlide + 1);
  }, 5000);
}

window.addEventListener('resize', updateCarousel);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCarousel);
} else {
  initCarousel();
}
