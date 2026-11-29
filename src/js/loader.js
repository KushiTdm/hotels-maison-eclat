import { initTestimonialCarousel } from './testimonials.js';
import { onHotelData } from './portfolio.js';
import { cardGallery, initGalleries } from './gallery.js';

function loadHotelData() {
  let first = true;
  onHotelData((data, update) => {
    renderRooms(data.rooms);
    if (first) {
      renderExperiences(data.experiences);
      renderTestimonials(data.testimonials);
      first = false;
    }
    initScrollReveal(update);
    hideLoader();
  }).catch(error => {
    console.error('Error loading hotel data:', error);
    hideLoader();
  });
}

function renderRooms(rooms) {
  const container = document.getElementById('rooms-grid');
  if (!container) return;

  const featured = rooms.filter(r => r.featured);

  container.innerHTML = featured.map(room => `
    <article class="room-card reveal" data-category="${room.category}">
      <div class="room-image">
        ${cardGallery(room)}
        ${room.featured ? '<span class="badge-featured">Featured</span>' : ''}
        ${!room.available ? '<span class="badge-unavailable">Complet</span>' : ''}
      </div>
      <div class="room-info">
        <span class="room-category category">${room.category}</span>
        <h3 class="room-name">${room.name}</h3>
        <p class="room-size">${room.size} m² · ${room.view}</p>
        <p class="room-price">
          <span class="price-amount">${room.pricePerNight.toLocaleString('fr-FR')}</span>
          <span class="price-unit">€ / nuit</span>
        </p>
        <div class="room-actions"><button type="button" class="btn-explore" data-details="room:${room.id}">Découvrir</button></div>
      </div>
    </article>
  `).join('');
  initGalleries(container);
}

function renderExperiences(experiences) {
  const container = document.getElementById('carousel-track');
  if (!container) return;

  container.innerHTML = experiences.map((exp, index) => `
    <div class="experience-card" id="exp-${exp.id}">
      <div class="experience-image">
        <img src="${exp.image}"
             alt="${exp.title}"
             loading="lazy">
      </div>
      <div class="experience-content">
        <div class="experience-icon">${exp.icon}</div>
        <p class="label" style="color: var(--gold); margin-bottom: 1rem;">${exp.duration}</p>
        <h3 class="experience-title">${exp.title}</h3>
        <p class="experience-description">${exp.description}</p>
        <a href="${{ spa: '/spa.html', gastronomie: '/restaurant.html' }[exp.id] || `/experiences.html#${exp.id}`}" class="btn-explore">En savoir plus</a>
      </div>
    </div>
  `).join('');

  const totalSlides = document.getElementById('total-slides');
  if (totalSlides) {
    totalSlides.textContent = experiences.length;
  }
}

function renderTestimonials(testimonials) {
  const container = document.getElementById('testimonials-grid');
  if (!container) return;

  container.innerHTML = `
    <div class="testimonial-carousel reveal" role="region" aria-roledescription="carrousel" aria-label="Avis de nos hôtes">
      <div class="testimonial-viewport">
        <div class="testimonial-track">
          ${testimonials.map((t, i) => `
            <figure class="testimonial-slide" role="group" aria-roledescription="diapositive" aria-label="${i + 1} sur ${testimonials.length}">
              <div class="testimonial-card">
                <div class="testimonial-stars" aria-label="${t.rating} étoiles sur 5">${'★'.repeat(t.rating)}</div>
                <blockquote class="testimonial-text testimonial">« ${t.text} »</blockquote>
                <figcaption>
                  <p class="testimonial-author">${t.author}</p>
                  <p class="testimonial-country">${t.country} · ${t.room}</p>
                </figcaption>
              </div>
            </figure>`).join('')}
        </div>
      </div>
      <div class="testimonial-controls">
        <button type="button" class="carousel-btn" data-testimonial-prev aria-label="Avis précédent">‹</button>
        <div class="testimonial-dots" role="tablist" aria-label="Choisir un avis">
          ${testimonials.map((t, i) => `<button type="button" class="testimonial-dot" role="tab" aria-label="Avis ${i + 1}"></button>`).join('')}
        </div>
        <button type="button" class="carousel-btn" data-testimonial-next aria-label="Avis suivant">›</button>
      </div>
    </div>`;

  initTestimonialCarousel(container.querySelector('.testimonial-carousel'));
}

function initScrollReveal(update = false) {
  const revealElements = document.querySelectorAll('.reveal:not(.visible)');
  if (update) revealElements.forEach(el => { if (el.closest('#rooms-grid')) el.classList.add('visible'); });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });
}

function hideLoader() {
  const loader = document.querySelector('.loader');
  if (loader) {
    loader.classList.add('hidden');
    setTimeout(() => {
      loader.style.display = 'none';
    }, 600);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadHotelData);
} else {
  loadHotelData();
}
