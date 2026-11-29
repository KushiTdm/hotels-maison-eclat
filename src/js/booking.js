// Réservations et formulaires de la démo : les demandes partent vers l'API
// portfolio NeuraWeb et apparaissent dans l'espace admin (/admin).
// Données de démonstration effacées automatiquement sous 1 heure.

import { api, getHotelData, siteLang } from './portfolio.js';

const DAY = 86400000;
const LANG = siteLang();
const LOCALE = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[LANG];

const T = {
  fr: {
    arrival: 'Arrivée', departure: 'Départ', guests: 'Voyageurs', guest: 'voyageur', guestPl: 'voyageurs', name: 'Nom complet', email: 'Email',
    phone: 'Téléphone (facultatif)', requests: 'Demandes particulières', requestsPh: "Heure d'arrivée, allergies, occasion spéciale…",
    chooseDates: 'Choisissez vos dates', night: 'nuit', nights: 'nuits', checking: 'Calcul du tarif…',
    available: 'Disponible à ces dates', full: 'Complet à ces dates : votre demande ira sur liste d\'attente',
    send: 'Envoyer la demande', sendWait: "Rejoindre la liste d'attente", sending: 'Envoi…',
    badDates: "La date de départ doit suivre la date d'arrivée.", required: 'Merci de renseigner tous les champs obligatoires.',
    badEmail: 'Adresse email invalide.', book: 'Réserver', waitlist: "Liste d'attente", reserveTitle: 'Réserver',
    sentHead: 'Demande envoyée', waitHead: "Inscrit sur liste d'attente", ref: 'Référence', total: 'Total',
    size: 'Surface', capacity: 'Capacité', persons: 'personnes', view: 'Vue', bed: 'Lit', floor: 'Étage',
    availability: 'Disponibilité', availableShort: 'Disponible', fullShort: 'Complet', perNight: '€ / nuit', close: 'Fermer',
    demo: "Démo NeuraWeb : votre demande arrive en direct dans l'espace admin de l'hôtel. N'entrez pas de données réelles ; tout est effacé sous 1 heure.",
    offline: 'La démo est momentanément indisponible. Réessayez dans quelques minutes.',
    errors: {
      rate_limited: 'Trop de demandes depuis votre connexion. Réessayez dans une heure.',
      booking_arrival: "Date d'arrivée invalide.", booking_nights: 'Séjour de 1 à 30 nuits.', booking_guests: 'Nombre de voyageurs trop élevé.',
      bad_email: 'Adresse email invalide.',
    },
  },
  es: {
    arrival: 'Llegada', departure: 'Salida', guests: 'Huéspedes', guest: 'huésped', guestPl: 'huéspedes', name: 'Nombre completo', email: 'Correo electrónico',
    phone: 'Teléfono (opcional)', requests: 'Peticiones especiales', requestsPh: 'Hora de llegada, alergias, ocasión especial…',
    chooseDates: 'Elija sus fechas', night: 'noche', nights: 'noches', checking: 'Calculando la tarifa…',
    available: 'Disponible en estas fechas', full: 'Completo en estas fechas: su solicitud irá a lista de espera',
    send: 'Enviar la solicitud', sendWait: 'Unirse a la lista de espera', sending: 'Enviando…',
    badDates: 'La fecha de salida debe ser posterior a la de llegada.', required: 'Complete todos los campos obligatorios.',
    badEmail: 'Correo electrónico no válido.', book: 'Reservar', waitlist: 'Lista de espera', reserveTitle: 'Reservar',
    sentHead: 'Solicitud enviada', waitHead: 'En lista de espera', ref: 'Referencia', total: 'Total',
    size: 'Superficie', capacity: 'Capacidad', persons: 'personas', view: 'Vista', bed: 'Cama', floor: 'Planta',
    availability: 'Disponibilidad', availableShort: 'Disponible', fullShort: 'Completo', perNight: '€ / noche', close: 'Cerrar',
    demo: 'Demo NeuraWeb: su solicitud llega en directo al panel de administración del hotel. No introduzca datos reales; todo se borra en menos de 1 hora.',
    offline: 'La demo no está disponible en este momento. Inténtelo de nuevo en unos minutos.',
    errors: {
      rate_limited: 'Demasiadas solicitudes desde su conexión. Inténtelo dentro de una hora.',
      booking_arrival: 'Fecha de llegada no válida.', booking_nights: 'Estancia de 1 a 30 noches.', booking_guests: 'Demasiados huéspedes para esta habitación.',
      bad_email: 'Correo electrónico no válido.',
    },
  },
  en: {
    arrival: 'Arrival', departure: 'Departure', guests: 'Guests', guest: 'guest', guestPl: 'guests', name: 'Full name', email: 'Email',
    phone: 'Phone (optional)', requests: 'Special requests', requestsPh: 'Arrival time, allergies, special occasion…',
    chooseDates: 'Choose your dates', night: 'night', nights: 'nights', checking: 'Checking the rate…',
    available: 'Available on these dates', full: 'Fully booked on these dates: your request will join the waiting list',
    send: 'Send request', sendWait: 'Join the waiting list', sending: 'Sending…',
    badDates: 'Departure must be after arrival.', required: 'Please fill in all required fields.',
    badEmail: 'Invalid email address.', book: 'Book', waitlist: 'Waiting list', reserveTitle: 'Book',
    sentHead: 'Request sent', waitHead: 'Added to the waiting list', ref: 'Reference', total: 'Total',
    size: 'Size', capacity: 'Capacity', persons: 'guests', view: 'View', bed: 'Bed', floor: 'Floor',
    availability: 'Availability', availableShort: 'Available', fullShort: 'Fully booked', perNight: '€ / night', close: 'Close',
    demo: "NeuraWeb demo: your request reaches the hotel's admin area live. Don't enter real data; everything is erased within 1 hour.",
    offline: 'The demo is temporarily unavailable. Please try again in a few minutes.',
    errors: {
      rate_limited: 'Too many requests from your connection. Please try again in an hour.',
      booking_arrival: 'Invalid arrival date.', booking_nights: 'Stays of 1 to 30 nights.', booking_guests: 'Too many guests for this room.',
      bad_email: 'Invalid email address.',
    },
  },
}[LANG];

const money = n => new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isoDate = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const inDays = n => isoDate(new Date(Date.now() + n * DAY));
const fmtDate = iso => new Date(`${iso}T12:00:00`).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const errorText = e => T.errors[e?.code] || (e?.status === 0 ? T.offline : T.offline);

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
      <button class="modal-close" type="button" aria-label="${T.close}">×</button>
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
const range = (from, to, unit, units = `${unit}s`) =>
  Array.from({ length: to - from + 1 }, (_, i) => [from + i, `${from + i} ${from + i > 1 ? units : unit}`]);

// Champ invisible : les robots le remplissent, les humains non.
const honeypot = '<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;height:0;width:0">';

const contactFields = (withPhone = false) => `
  <div class="field-row">
    ${input('nom', T.name, 'required autocomplete="name" maxlength="80" placeholder="Jean Dupont"')}
    ${input('email', T.email, 'type="email" required autocomplete="email" maxlength="200" placeholder="jean@example.com"')}
  </div>
  ${withPhone ? input('tel', T.phone, 'type="tel" autocomplete="tel" maxlength="30"') : ''}
  ${honeypot}`;

/* ---------- Formulaire générique ---------- */

function formView({ fields, summary, submitLabel, validate, confirm }) {
  const root = html(`
    <form class="modal-form" novalidate>
      ${fields}
      ${summary ? '<div class="form-summary" aria-live="polite"></div>' : ''}
      <p class="form-error" role="alert" hidden></p>
      <button type="submit" class="btn-submit">${submitLabel}</button>
      <p class="form-note">${T.demo}</p>
    </form>`);
  const form = root.querySelector('form');
  const errorEl = form.querySelector('.form-error');
  const summaryEl = form.querySelector('.form-summary');
  const submit = form.querySelector('.btn-submit');

  const values = () => Object.fromEntries(new FormData(form).entries());
  const showError = message => {
    errorEl.textContent = message;
    errorEl.hidden = !message;
  };
  const refresh = () => {
    if (summaryEl) summary(values(), summaryEl, form);
    showError('');
  };
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const v = values();
    const missing = [...form.elements].find(el => el.name && el.required && !String(el.value).trim());
    const badEmail = form.elements.email && !/^\S+@\S+\.\S+$/.test(v.email || '');
    const message = missing ? T.required : badEmail ? T.badEmail : validate?.(v);
    if (message) {
      showError(message);
      (missing || (badEmail && form.elements.email))?.focus();
      return;
    }
    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = T.sending;
    try {
      const result = await confirm(v);
      form.replaceWith(confirmationView(result));
    } catch (err) {
      showError(errorText(err));
      submit.disabled = false;
      submit.textContent = label;
    }
  });
  return root;
}

function confirmationView({ ref, heading, lines, note }) {
  return html(`
    <div class="confirmation">
      <div class="confirmation-icon" aria-hidden="true">✓</div>
      <h4>${esc(heading)}</h4>
      <p class="confirmation-ref">${T.ref} <strong>${esc(ref)}</strong></p>
      <ul class="confirmation-list">${lines.map(([k, v]) => `<li><span>${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('')}</ul>
      <p class="form-note">${esc(note)}</p>
      <button type="button" class="btn-submit" data-close>${T.close}</button>
    </div>`);
}

const customerOf = v => ({ name: v.nom, email: v.email, phone: v.tel || undefined, website: v.website || undefined, locale: LANG });

async function sendLead(kind, v, payload) {
  const clean = Object.fromEntries(Object.entries(payload).filter(([, x]) => x !== undefined && x !== ''));
  return api('leads', { method: 'POST', body: { kind, ...customerOf(v), payload: clean } });
}

/* ---------- Chambres ---------- */

function roomDetails(room) {
  const body = html(`
    <p class="modal-lead">${esc(room.description)}</p>
    <dl class="spec-grid">
      <div><dt>${T.size}</dt><dd>${room.size} m²</dd></div>
      <div><dt>${T.capacity}</dt><dd>${room.maxGuests} ${T.persons}</dd></div>
      <div><dt>${T.view}</dt><dd>${esc(room.view)}</dd></div>
      <div><dt>${T.bed}</dt><dd>${esc(room.bedType)}</dd></div>
      <div><dt>${T.floor}</dt><dd>${esc(room.floor)}</dd></div>
      <div><dt>${T.availability}</dt><dd>${room.available ? T.availableShort : T.fullShort}</dd></div>
    </dl>
    <ul class="amenity-list">${room.amenities.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
    <div class="modal-footer">
      <p class="room-price"><span class="price-amount">${room.pricePerNight.toLocaleString(LOCALE)}</span> <span class="price-unit">${T.perNight}</span></p>
      <button type="button" class="btn-submit" data-book="room:${room.id}">${room.available ? T.book : T.waitlist}</button>
    </div>`);
  openModal({ eyebrow: room.category, title: room.name, image: room.image, body });
}

function roomBooking(room) {
  const nights = v => Math.round((new Date(v.depart) - new Date(v.arrivee)) / DAY);
  let quoteSeq = 0;
  let timer;

  // Devis calculé par le serveur (tarifs saisonniers, disponibilité réelle)
  const summary = (v, el, form) => {
    const n = nights(v);
    const submit = form.querySelector('.btn-submit');
    clearTimeout(timer);
    if (!(n > 0)) {
      el.innerHTML = `<span>${T.chooseDates}</span>`;
      return;
    }
    el.innerHTML = `<span>${plural(n, T.night, T.nights)} · ${T.checking}</span><strong>…</strong>`;
    const seq = ++quoteSeq;
    timer = setTimeout(async () => {
      try {
        const q = await api('quote', { method: 'POST', body: { item: room.id, arrival: v.arrivee, departure: v.depart } });
        if (seq !== quoteSeq) return;
        el.innerHTML = `<span>${plural(q.nights, T.night, T.nights)} · ${q.available ? T.available : T.full}</span><strong>${money(q.total)}</strong>`;
        submit.textContent = q.available ? T.send : T.sendWait;
      } catch {
        if (seq !== quoteSeq) return;
        el.innerHTML = `<span>${plural(n, T.night, T.nights)} × ${money(room.pricePerNight)}</span><strong>${money(n * room.pricePerNight)}</strong>`;
      }
    }, 350);
  };

  const body = formView({
    fields: `
      <div class="field-row">
        ${input('arrivee', T.arrival, `type="date" required min="${inDays(0)}" value="${inDays(14)}"`)}
        ${input('depart', T.departure, `type="date" required min="${inDays(1)}" value="${inDays(17)}"`)}
      </div>
      ${select('voyageurs', T.guests, range(1, room.maxGuests, T.guest, T.guestPl), Math.min(2, room.maxGuests))}
      ${contactFields(true)}
      ${textarea('demandes', T.requests, `maxlength="500" placeholder="${esc(T.requestsPh)}"`)}`,
    summary,
    submitLabel: room.available ? T.send : T.sendWait,
    validate: v => (nights(v) < 1 ? T.badDates : ''),
    confirm: async v => {
      const r = await api('bookings', {
        method: 'POST',
        body: {
          item: room.id, arrival: v.arrivee, departure: v.depart, guests: Number(v.voyageurs),
          notes: v.demandes || undefined, ...customerOf(v),
        },
      });
      return {
        ref: r.reference,
        heading: r.status === 'waitlist' ? T.waitHead : T.sentHead,
        lines: [
          [room.name, plural(r.nights, T.night, T.nights)],
          [T.arrival, fmtDate(v.arrivee)],
          [T.departure, fmtDate(v.depart)],
          [T.guests, v.voyageurs],
          [T.total, money(r.total)],
        ],
        note: T.demo,
      };
    },
  });
  openModal({ eyebrow: room.category, title: `${T.reserveTitle} · ${room.name}`, image: room.image, body });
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
      ${textarea('message', 'Précisions', 'maxlength="500" placeholder="Vos envies, horaires préférés…"')}`,
    submitLabel: 'Envoyer ma demande',
    confirm: async v => {
      const r = await sendLead('experience', v, { experience: exp.title, date: v.date, participants: v.participants, message: v.message });
      return {
        ref: r.reference,
        heading: 'Demande transmise à la conciergerie',
        lines: [[exp.title, exp.duration], ['Date souhaitée', fmtDate(v.date)], ['Participants', v.participants]],
        note: T.demo,
      };
    },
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
      ${textarea('regime', 'Allergies & régimes', 'maxlength="500" placeholder="Végétarien, sans gluten… (prévenir 48 h à l\'avance)"')}`,
    summary: (v, el) => {
      el.innerHTML = `<span>Menu dégustation ${SERVICES[v.service].menu} € / pers.</span><strong>${money(total(v))}</strong>`;
    },
    submitLabel: 'Réserver la table',
    validate: v => {
      const day = new Date(`${v.date}T12:00:00`).getDay();
      return day === 0 || day === 1 ? 'Le restaurant est fermé le dimanche et le lundi.' : '';
    },
    confirm: async v => {
      const r = await sendLead('restaurant', v, {
        date: v.date, heure: v.heure, couverts: v.couverts, service: v.service, accords: v.accords, message: v.regime,
        total: money(total(v)),
      });
      return {
        ref: r.reference,
        heading: 'Demande de table envoyée',
        lines: [
          ['Restaurant Le Cap', fmtDate(v.date)],
          ['Heure', v.heure.replace(':', 'h')],
          ['Couverts', v.couverts],
          ['Menu', v.accords === 'oui' ? 'Dégustation + accords' : 'Dégustation'],
          ['Total estimé', money(total(v))],
        ],
        note: T.demo,
      };
    },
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
  const { spa } = await getHotelData();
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
      ${textarea('notes', 'Notes', 'maxlength="500" placeholder="Préférences, contre-indications…"')}`,
    summary: (v, el) => {
      const t = find(v.soin);
      el.innerHTML = `<span>${esc(t.description.split('.')[0])}</span><strong>${money(t.price)}${t.duo ? ' / duo' : ''}</strong>`;
    },
    submitLabel: 'Réserver le soin',
    confirm: async v => {
      const t = find(v.soin);
      const r = await sendLead('spa', v, { soin: t.name, date: v.date, heure: v.heure, message: v.notes, tarif: money(t.price) });
      return {
        ref: r.reference,
        heading: 'Demande de soin envoyée',
        lines: [[t.name, `${t.duration} min`], ['Date', fmtDate(v.date)], ['Heure', `${v.heure.replace(':', 'h')} (arriver 15 min avant)`], ['Tarif', `${money(t.price)}${t.duo ? ' pour deux' : ''}`]],
        note: T.demo,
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
  mentions: ['Informations', 'Mentions légales', 'Maison Éclat est un site de démonstration réalisé par NeuraWeb. Les établissements, personnes, prix et avis présentés sont fictifs. Aucune réservation réelle n\'est possible.'],
  confidentialite: ['Informations', 'Politique de confidentialité', 'Les formulaires de cette démonstration envoient les informations saisies (nom, email, téléphone, message) à la base de démonstration de NeuraWeb (Supabase, hébergée dans l\'Union européenne) afin de les afficher dans l\'espace administrateur de démonstration. Elles sont effacées automatiquement moins d\'une heure après leur envoi et ne sont utilisées à aucune autre fin. Merci de ne pas saisir de données réelles. Contact : contact@neuraweb.fr.'],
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
  const data = await getHotelData();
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
  form.insertAdjacentHTML('beforeend', honeypot);

  const topic = new URLSearchParams(location.search).get('sujet');
  const applyTopic = () => {
    if (topic && form.elements.sujet) form.elements.sujet.value = topic;
  };
  applyTopic();
  window.addEventListener('load', () => setTimeout(applyTopic, 0));

  const errorEl = form.querySelector('.form-error');
  const submit = form.querySelector('[type="submit"]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form).entries());
    const message = !v.nom.trim() || !v.message.trim() ? 'Merci de renseigner votre nom et votre message.'
      : !/^\S+@\S+\.\S+$/.test(v.email) ? 'Adresse email invalide.' : '';
    errorEl.hidden = !message;
    errorEl.textContent = message;
    if (message || submit?.disabled) return;

    if (submit) submit.disabled = true;
    try {
      const r = await sendLead('contact', v, { sujet: v.sujet, message: v.message });
      form.replaceWith(confirmationView({
        ref: r.reference,
        heading: 'Message envoyé',
        lines: [['Sujet', v.sujet], ['Réponse à', v.email]],
        note: T.demo,
      }));
      const done = document.querySelector('.confirmation [data-close]');
      if (done) {
        done.textContent = 'Retour à l\'accueil';
        done.addEventListener('click', () => location.assign('/'));
      }
    } catch (err) {
      errorEl.hidden = false;
      errorEl.textContent = errorText(err);
      if (submit) submit.disabled = false;
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactForm);
} else {
  initContactForm();
}
