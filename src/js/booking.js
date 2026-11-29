// Réservations et formulaires simulés : aucune donnée n'est envoyée, tout reste dans le navigateur.

const STORAGE_KEY = 'maison-eclat-demandes';
const DAY = 86400000;

const money = n => `${n.toLocaleString('fr-FR')} €`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isoDate = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const inDays = n => isoDate(new Date(Date.now() + n * DAY));
const fmtDate = iso => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const reference = () => `ME-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

let dataPromise;
const getData = () => (dataPromise ??= fetch('/data.json').then(r => r.json()));

function saveRequest(entry) {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    list.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // stockage indisponible : la simulation continue sans historique
  }
}

/* ---------- Modale ---------- */

let overlay;
let lastFocus;

function closeModal() {
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.classList.remove('modal-open');
  const el = overlay;
  overlay = null;
  setTimeout(() => el.remove(), 300);
  lastFocus?.focus?.();
}

function openModal({ eyebrow = '', title, image = '', body }) {
  if (overlay) {
    overlay.remove();
    overlay = null;
  } else {
    lastFocus = document.activeElement;
  }

  overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <button class="modal-close" type="button" aria-label="Fermer">×</button>
      ${image ? `<div class="modal-image"><img src="${image}" alt=""></div>` : ''}
      <div class="modal-body">
        ${eyebrow ? `<p class="label modal-eyebrow">${esc(eyebrow)}</p>` : ''}
        <h3 class="modal-title">${esc(title)}</h3>
        <div class="modal-content"></div>
      </div>
    </div>`;
  overlay.querySelector('.modal-content').append(body);
  document.body.append(overlay);
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => overlay?.classList.add('open'));

  overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.closest('.modal-close') || e.target.closest('[data-close]')) closeModal();
  });
  overlay.querySelector('.modal-close').focus();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

const html = markup => {
  const t = document.createElement('div');
  t.innerHTML = markup;
  return t;
};

/* ---------- Champs de formulaire ---------- */

const field = (name, label, control) =>
  `<div class="field"><label class="label" for="f-${name}">${label}</label>${control}</div>`;
const input = (name, label, attrs = '') => field(name, label, `<input id="f-${name}" name="${name}" ${attrs}>`);
const textarea = (name, label, attrs = '') => field(name, label, `<textarea id="f-${name}" name="${name}" rows="3" ${attrs}></textarea>`);
const select = (name, label, options, selected) =>
  field(name, label, `<select id="f-${name}" name="${name}">${options
    .map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(t)}</option>`)
    .join('')}</select>`);
const range = (from, to, unit) =>
  Array.from({ length: to - from + 1 }, (_, i) => [from + i, `${from + i} ${unit}${from + i > 1 ? 's' : ''}`]);

const contactFields = () => `
  <div class="field-row">
    ${input('nom', 'Nom complet', 'required autocomplete="name" placeholder="Jean Dupont"')}
    ${input('email', 'Email', 'type="email" required autocomplete="email" placeholder="jean@example.com"')}
  </div>`;

/* ---------- Formulaire générique ---------- */

function formView({ fields, summary, submitLabel, validate, confirm }) {
  const root = html(`
    <form class="modal-form" novalidate>
      ${fields}
      ${summary ? '<div class="form-summary" aria-live="polite"></div>' : ''}
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="btn-submit">${submitLabel}</button>
      <p class="form-note">Simulation : aucune donnée n'est envoyée et aucun paiement n'est demandé.</p>
    </form>`);
  const form = root.querySelector('form');
  const errorEl = form.querySelector('.form-error');
  const summaryEl = form.querySelector('.form-summary');

  const values = () => Object.fromEntries(new FormData(form).entries());
  const refresh = () => {
    if (summaryEl) summaryEl.innerHTML = summary(values());
    errorEl.hidden = true;
  };
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = values();
    const missing = [...form.elements].find(el => el.name && el.required && !String(el.value).trim());
    const badEmail = form.elements.email && !/^\S+@\S+\.\S+$/.test(v.email || '');
    const message = missing ? 'Merci de renseigner tous les champs obligatoires.' : badEmail ? 'Adresse email invalide.' : validate?.(v);
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      (missing || (badEmail && form.elements.email))?.focus();
      return;
    }
    const result = confirm(v);
    const entry = { ref: reference(), at: new Date().toISOString(), ...result.entry };
    saveRequest(entry);
    form.replaceWith(confirmationView(entry, result));
  });
  return root;
}

function confirmationView(entry, { heading, lines, note }) {
  return html(`
    <div class="confirmation">
      <div class="confirmation-icon" aria-hidden="true">✓</div>
      <h4>${esc(heading)}</h4>
      <p class="confirmation-ref">Référence <strong>${entry.ref}</strong></p>
      <ul class="confirmation-list">${lines.map(([k, v]) => `<li><span>${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('')}</ul>
      <p class="form-note">${esc(note)}</p>
      <button type="button" class="btn-submit" data-close>Fermer</button>
    </div>`);
}

/* ---------- Chambres ---------- */

function roomDetails(room) {
  const body = html(`
    <p class="modal-lead">${esc(room.description)}</p>
    <dl class="spec-grid">
      <div><dt>Surface</dt><dd>${room.size} m²</dd></div>
      <div><dt>Capacité</dt><dd>${room.maxGuests} personnes</dd></div>
      <div><dt>Vue</dt><dd>${esc(room.view)}</dd></div>
      <div><dt>Lit</dt><dd>${esc(room.bedType)}</dd></div>
      <div><dt>Étage</dt><dd>${esc(room.floor)}</dd></div>
      <div><dt>Disponibilité</dt><dd>${room.available ? 'Disponible' : 'Complet'}</dd></div>
    </dl>
    <ul class="amenity-list">${room.amenities.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
    <div class="modal-footer">
      <p class="room-price"><span class="price-amount">${room.pricePerNight.toLocaleString('fr-FR')}</span> <span class="price-unit">€ / nuit</span></p>
      <button type="button" class="btn-submit" data-book="room:${room.id}">${room.available ? 'Réserver' : 'Liste d\'attente'}</button>
    </div>`);
  openModal({ eyebrow: room.category, title: room.name, image: room.image, body });
}

function roomBooking(room) {
  const nights = v => Math.round((new Date(v.depart) - new Date(v.arrivee)) / DAY);
  const body = formView({
    fields: `
      ${room.available ? '' : '<p class="form-banner">Cet hébergement est complet à ces dates : votre demande sera inscrite sur notre liste d\'attente.</p>'}
      <div class="field-row">
        ${input('arrivee', 'Arrivée', `type="date" required min="${inDays(0)}" value="${inDays(14)}"`)}
        ${input('depart', 'Départ', `type="date" required min="${inDays(1)}" value="${inDays(17)}"`)}
      </div>
      ${select('voyageurs', 'Voyageurs', range(1, room.maxGuests, 'voyageur'), Math.min(2, room.maxGuests))}
      ${contactFields()}
      ${textarea('demandes', 'Demandes particulières', 'placeholder="Heure d\'arrivée, allergies, occasion spéciale…"')}`,
    summary: v => {
      const n = nights(v);
      return n > 0
        ? `<span>${n} nuit${n > 1 ? 's' : ''} × ${money(room.pricePerNight)}</span><strong>${money(n * room.pricePerNight)}</strong>`
        : '<span>Choisissez vos dates</span>';
    },
    submitLabel: room.available ? 'Confirmer la réservation' : 'Rejoindre la liste d\'attente',
    validate: v => (nights(v) < 1 ? 'La date de départ doit suivre la date d\'arrivée.' : ''),
    confirm: v => {
      const n = nights(v);
      return {
        entry: { type: 'chambre', room: room.id, ...v },
        heading: room.available ? 'Réservation enregistrée' : 'Vous êtes sur liste d\'attente',
        lines: [
          [room.name, `${n} nuit${n > 1 ? 's' : ''}`],
          ['Arrivée', fmtDate(v.arrivee)],
          ['Départ', fmtDate(v.depart)],
          ['Voyageurs', v.voyageurs],
          ['Total estimé', money(n * room.pricePerNight)],
        ],
        note: `Un email de confirmation serait envoyé à ${v.email}. Ceci est une démonstration.`,
      };
    },
  });
  openModal({ eyebrow: room.category, title: `Réserver · ${room.name}`, image: room.image, body });
}

/* ---------- Expériences ---------- */

function experienceBooking(exp) {
  const body = formView({
    fields: `
      <p class="modal-lead">${esc(exp.description)}</p>
      <div class="field-row">
        ${input('date', 'Date souhaitée', `type="date" required min="${inDays(1)}" value="${inDays(7)}"`)}
        ${select('participants', 'Participants', range(1, 8, 'personne'), 2)}
      </div>
      ${contactFields()}
      ${textarea('message', 'Précisions', 'placeholder="Vos envies, horaires préférés…"')}`,
    submitLabel: 'Envoyer ma demande',
    confirm: v => ({
      entry: { type: 'experience', experience: exp.id, ...v },
      heading: 'Demande transmise à la conciergerie',
      lines: [[exp.title, exp.duration], ['Date souhaitée', fmtDate(v.date)], ['Participants', v.participants]],
      note: `Notre conciergerie vous répondrait à ${v.email} sous 2 heures. Ceci est une démonstration.`,
    }),
  });
  openModal({ eyebrow: exp.duration, title: exp.title, image: exp.image, body });
}

/* ---------- Restaurant ---------- */

const SERVICES = {
  dejeuner: { label: 'Déjeuner · 12h15–13h45', times: ['12:15', '12:30', '13:00', '13:30'], menu: 145, wine: 95 },
  diner: { label: 'Dîner · 19h30–21h30', times: ['19:30', '20:00', '20:30', '21:00', '21:30'], menu: 225, wine: 120 },
};

function tableBooking() {
  const total = v => {
    const s = SERVICES[v.service];
    return Number(v.couverts) * (s.menu + (v.accords === 'oui' ? s.wine : 0));
  };
  const body = formView({
    fields: `
      <div class="field-row">
        ${input('date', 'Date', `type="date" required min="${inDays(1)}" value="${inDays(10)}"`)}
        ${select('couverts', 'Couverts', range(1, 8, 'couvert'), 2)}
      </div>
      <div class="field-row">
        ${select('service', 'Service', Object.entries(SERVICES).map(([k, s]) => [k, s.label]), 'diner')}
        ${select('heure', 'Heure', SERVICES.diner.times.map(t => [t, t.replace(':', 'h')]), '20:00')}
      </div>
      ${select('accords', 'Accords mets-vins', [['non', 'Sans accords'], ['oui', 'Avec accords (6 verres)']], 'non')}
      ${contactFields()}
      ${textarea('regime', 'Allergies & régimes', 'placeholder="Végétarien, sans gluten… (prévenir 48 h à l\'avance)"')}`,
    summary: v => `<span>Menu dégustation ${SERVICES[v.service].menu} € / pers.</span><strong>${money(total(v))}</strong>`,
    submitLabel: 'Réserver la table',
    validate: v => {
      const day = new Date(`${v.date}T12:00:00`).getDay();
      return day === 0 || day === 1 ? 'Le restaurant est fermé le dimanche et le lundi.' : '';
    },
    confirm: v => ({
      entry: { type: 'restaurant', ...v },
      heading: 'Table réservée',
      lines: [
        ['Restaurant Le Cap', fmtDate(v.date)],
        ['Heure', v.heure.replace(':', 'h')],
        ['Couverts', v.couverts],
        ['Menu', v.accords === 'oui' ? 'Dégustation + accords' : 'Dégustation'],
        ['Total estimé', money(total(v))],
      ],
      note: `Confirmation envoyée à ${v.email} (simulation). Annulation gratuite jusqu'à 48 h avant.`,
    }),
  });
  const root = body.querySelector('form');
  root.addEventListener('change', e => {
    if (e.target.name !== 'service') return;
    const hours = root.elements.heure;
    hours.innerHTML = SERVICES[e.target.value].times.map(t => `<option value="${t}">${t.replace(':', 'h')}</option>`).join('');
  });
  openModal({ eyebrow: 'Gastronomie ★★', title: 'Réserver une table', image: '/images/hero-restaurant.webp', body });
}

/* ---------- Spa ---------- */

async function spaBooking(treatmentId) {
  const { spa } = await getData();
  const slots = Array.from({ length: 21 }, (_, i) => {
    const m = 9 * 60 + i * 30;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  });
  const find = id => spa.treatments.find(t => t.id === id) || spa.treatments[0];
  const body = formView({
    fields: `
      ${select('soin', 'Soin', spa.treatments.map(t => [t.id, `${t.name} · ${t.duration} min`]), find(treatmentId).id)}
      <div class="field-row">
        ${input('date', 'Date', `type="date" required min="${inDays(1)}" value="${inDays(5)}"`)}
        ${select('heure', 'Heure', slots.map(s => [s, s.replace(':', 'h')]), '15:00')}
      </div>
      ${contactFields()}
      ${textarea('notes', 'Notes', 'placeholder="Préférences, contre-indications…"')}`,
    summary: v => {
      const t = find(v.soin);
      return `<span>${esc(t.description.split('.')[0])}</span><strong>${money(t.price)}${t.duo ? ' / duo' : ''}</strong>`;
    },
    submitLabel: 'Réserver le soin',
    confirm: v => {
      const t = find(v.soin);
      return {
        entry: { type: 'spa', ...v },
        heading: 'Soin réservé',
        lines: [[t.name, `${t.duration} min`], ['Date', fmtDate(v.date)], ['Heure', `${v.heure.replace(':', 'h')} (arriver 15 min avant)`], ['Tarif', `${money(t.price)}${t.duo ? ' pour deux' : ''}`]],
        note: `Confirmation envoyée à ${v.email} (simulation). Annulation gratuite jusqu'à 24 h avant.`,
      };
    },
  });
  openModal({ eyebrow: 'Spa Lumière', title: 'Réserver un soin', image: '/images/spa-cabine.webp', body });
}

/* ---------- Pages d'information ---------- */

const INFO = {
  conciergerie: ['Services', 'Conciergerie 24h', 'Notre équipe de concierges est à votre écoute jour et nuit : tables introuvables, billets de spectacle, location de voiture, courses personnalisées. Appelez le +33 4 93 76 50 00 ou écrivez-nous depuis la page Contact.'],
  transferts: ['Services', 'Transferts privés', 'Berline avec chauffeur depuis l\'aéroport de Nice (25 min), hélicoptère vers Monaco en 7 minutes, ou navette maritime depuis le port de Saint-Jean-Cap-Ferrat. Transferts offerts avec la Suite Azur.'],
  evenements: ['Services', 'Événements privés', 'Mariages intimistes, dîners de gala sur la terrasse, séminaires de direction jusqu\'à 120 convives. Notre équipe événementielle compose chaque soirée sur mesure.'],
  mentions: ['Informations', 'Mentions légales', 'Maison Éclat est un site de démonstration. Les établissements, personnes, prix et avis présentés sont fictifs. Aucune réservation réelle n\'est possible.'],
  confidentialite: ['Informations', 'Politique de confidentialité', 'Ce site de démonstration ne collecte aucune donnée personnelle : les formulaires sont simulés et les informations saisies restent uniquement dans votre navigateur.'],
};

function infoModal(key) {
  const [eyebrow, title, text] = INFO[key];
  const body = html(`
    <p class="modal-lead">${esc(text)}</p>
    <div class="modal-footer"><a href="/contact.html" class="btn-submit">Nous contacter</a></div>`);
  openModal({ eyebrow, title, body });
}

/* ---------- Délégation des clics ---------- */

document.addEventListener('click', async e => {
  const trigger = e.target.closest('[data-book], [data-details], [data-info]');
  if (!trigger) return;
  e.preventDefault();

  const { book, details, info } = trigger.dataset;
  if (info) return infoModal(info);

  const [kind, id] = (book || details).split(':');
  const data = await getData();
  if (kind === 'room') {
    const room = data.rooms.find(r => r.id === id);
    return room && (details ? roomDetails(room) : roomBooking(room));
  }
  if (kind === 'exp') {
    const exp = data.experiences.find(x => x.id === id);
    return exp && experienceBooking(exp);
  }
  if (kind === 'table') return tableBooking();
  if (kind === 'spa') return spaBooking(id);
});

/* ---------- Formulaire de contact ---------- */

function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const topic = new URLSearchParams(location.search).get('sujet');
  const applyTopic = () => {
    if (topic && form.elements.sujet) form.elements.sujet.value = topic;
  };
  applyTopic();
  window.addEventListener('load', () => setTimeout(applyTopic, 0));

  const errorEl = form.querySelector('.form-error');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form).entries());
    const message = !v.nom.trim() || !v.message.trim() ? 'Merci de renseigner votre nom et votre message.'
      : !/^\S+@\S+\.\S+$/.test(v.email) ? 'Adresse email invalide.' : '';
    errorEl.hidden = !message;
    errorEl.textContent = message;
    if (message) return;

    const entry = { ref: reference(), at: new Date().toISOString(), type: 'contact', ...v };
    saveRequest(entry);
    form.replaceWith(confirmationView(entry, {
      heading: 'Message envoyé',
      lines: [['Sujet', v.sujet], ['Réponse à', v.email]],
      note: 'Notre conciergerie vous répondrait sous 2 heures (simulation).',
    }));
    const done = document.querySelector('.confirmation [data-close]');
    if (done) {
      done.textContent = 'Retour à l\'accueil';
      done.addEventListener('click', () => location.assign('/'));
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactForm);
} else {
  initContactForm();
}
