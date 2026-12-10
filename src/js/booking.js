// Réservations et formulaires de la démo : les demandes partent vers l'API
// portfolio NeuraWeb et apparaissent dans l'espace admin (/admin).
// Données de démonstration effacées automatiquement sous 1 heure.

import { api, getHotelData, siteLang } from './portfolio.js';
import { cardGallery, initGalleries } from './gallery.js';

const DAY = 86400000;
const LANG = siteLang();
const LOCALE = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[LANG];

const T = {
  fr: {
    next: 'Continuer', back: 'Retour', step: 'Étape', stDates: 'Dates', stContact: 'Coordonnées', stRequests: 'Demandes', stTreatment: 'Soin et date', stTime: 'Horaire', stTable: 'Votre table', stExperience: 'Votre demande',
    desiredDate: 'Date souhaitée', participants: 'Participants', person: 'personne', persons2: 'personnes', details: 'Précisions', detailsPh: 'Vos envies, horaires préférés…',
    sendRequest: 'Envoyer ma demande', expHead: 'Demande transmise à la conciergerie',
    date: 'Date', covers: 'Couverts', cover: 'couvert', coversPl: 'couverts', service: 'Service', time: 'Heure', pairing: 'Accords mets-vins', noPairing: 'Sans accords', withPairing: 'Avec accords (6 verres)',
    diet: 'Allergies et régimes', dietPh: "Végétarien, sans gluten… (prévenir 48 h à l'avance)", tastingMenu: 'Menu dégustation', perPerson: '/ pers.', bookTable: 'Réserver la table',
    tableTitle: 'Réserver une table', tableHead: 'Demande de table envoyée', closedDays: 'Le restaurant est fermé le dimanche et le lundi.',
    lunch: 'Déjeuner · 12h15–13h45', dinner: 'Dîner · 19h30–21h30', menu: 'Menu', tasting: 'Dégustation', tastingPairing: 'Dégustation + accords', estTotal: 'Total estimé', gastro: 'Gastronomie ★★',
    treatment: 'Soin', spaTitle: 'Réserver un soin', chooseSlot: 'Choisissez un horaire', loadingSlots: 'Recherche des horaires libres…', noSlots: 'Aucun horaire libre ce jour-là : essayez une autre date.',
    slotTaken: "Cet horaire vient d'être réservé. Choisissez-en un autre.", bookTreatment: 'Réserver le soin', spaHead: 'Soin réservé', arriveEarly: 'arrivée 15 min avant', forTwo: 'pour deux', price: 'Tarif',
    spaNote: 'Réservation confirmée immédiatement si un horaire est libre. Annulation gratuite jusqu\'à 24 h avant.', notes: 'Notes', notesPh: 'Préférences, contre-indications…', duo: 'duo',
    contactHead: 'Message envoyé', subject: 'Sujet', replyTo: 'Réponse à', backHome: "Retour à l'accueil", contactRequired: 'Merci de renseigner votre nom et votre message.',
    cName: 'Nom complet', cEmail: 'Email', cPhone: 'Téléphone', cSubject: 'Type de demande', cMessage: 'Message', cMessagePh: 'Décrivez votre demande...', cSend: 'Envoyer le message',
    cTopics: ['Réservation de chambre', 'Réservation restaurant', 'Réservation spa', 'Événement privé', 'Autre demande'],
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
    demo: "Votre demande arrive directement à la réception. Vos informations servent uniquement à la traiter et sont effacées automatiquement sous 1 heure.",
    offline: 'La réservation en ligne est momentanément indisponible. Réessayez dans quelques minutes.',
    errors: {
      rate_limited: 'Trop de demandes depuis votre connexion. Réessayez dans une heure.',
      booking_arrival: "Date d'arrivée invalide.", booking_nights: 'Séjour de 1 à 30 nuits.', booking_guests: 'Nombre de voyageurs trop élevé.',
      bad_email: 'Adresse email invalide.', slot_slot_taken: "Cet horaire vient d'être réservé. Choisissez-en un autre.", slot_day: 'Date trop lointaine.',
    },
  },
  es: {
    next: 'Continuar', back: 'Atrás', step: 'Paso', stDates: 'Fechas', stContact: 'Sus datos', stRequests: 'Peticiones', stTreatment: 'Tratamiento y fecha', stTime: 'Horario', stTable: 'Su mesa', stExperience: 'Su solicitud',
    desiredDate: 'Fecha deseada', participants: 'Participantes', person: 'persona', persons2: 'personas', details: 'Detalles', detailsPh: 'Sus deseos, horarios preferidos…',
    sendRequest: 'Enviar mi solicitud', expHead: 'Solicitud enviada a la conserjería',
    date: 'Fecha', covers: 'Comensales', cover: 'comensal', coversPl: 'comensales', service: 'Servicio', time: 'Hora', pairing: 'Maridaje', noPairing: 'Sin maridaje', withPairing: 'Con maridaje (6 copas)',
    diet: 'Alergias y dietas', dietPh: 'Vegetariano, sin gluten… (avisar con 48 h de antelación)', tastingMenu: 'Menú degustación', perPerson: '/ pers.', bookTable: 'Reservar la mesa',
    tableTitle: 'Reservar una mesa', tableHead: 'Solicitud de mesa enviada', closedDays: 'El restaurante cierra los domingos y lunes.',
    lunch: 'Almuerzo · 12:15–13:45', dinner: 'Cena · 19:30–21:30', menu: 'Menú', tasting: 'Degustación', tastingPairing: 'Degustación + maridaje', estTotal: 'Total estimado', gastro: 'Gastronomía ★★',
    treatment: 'Tratamiento', spaTitle: 'Reservar un tratamiento', chooseSlot: 'Elija un horario', loadingSlots: 'Buscando horarios libres…', noSlots: 'No hay horarios libres ese día: pruebe otra fecha.',
    slotTaken: 'Este horario acaba de reservarse. Elija otro.', bookTreatment: 'Reservar el tratamiento', spaHead: 'Tratamiento reservado', arriveEarly: 'llegar 15 min antes', forTwo: 'para dos', price: 'Precio',
    spaNote: 'Reserva confirmada al instante si el horario está libre. Cancelación gratuita hasta 24 h antes.', notes: 'Notas', notesPh: 'Preferencias, contraindicaciones…', duo: 'para dos',
    contactHead: 'Mensaje enviado', subject: 'Asunto', replyTo: 'Respuesta a', backHome: 'Volver al inicio', contactRequired: 'Indique su nombre y su mensaje.',
    cName: 'Nombre completo', cEmail: 'Correo electrónico', cPhone: 'Teléfono', cSubject: 'Tipo de solicitud', cMessage: 'Mensaje', cMessagePh: 'Describa su solicitud...', cSend: 'Enviar el mensaje',
    cTopics: ['Reserva de habitación', 'Reserva en el restaurante', 'Reserva en el spa', 'Evento privado', 'Otra solicitud'],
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
    demo: 'Su solicitud llega directamente a recepción. Sus datos solo se usan para tramitarla y se borran automáticamente en menos de 1 hora.',
    offline: 'La reserva en línea no está disponible en este momento. Inténtelo de nuevo en unos minutos.',
    errors: {
      rate_limited: 'Demasiadas solicitudes desde su conexión. Inténtelo dentro de una hora.',
      booking_arrival: 'Fecha de llegada no válida.', booking_nights: 'Estancia de 1 a 30 noches.', booking_guests: 'Demasiados huéspedes para esta habitación.',
      bad_email: 'Correo electrónico no válido.', slot_slot_taken: 'Este horario acaba de reservarse. Elija otro.', slot_day: 'Fecha demasiado lejana.',
    },
  },
  en: {
    next: 'Continue', back: 'Back', step: 'Step', stDates: 'Dates', stContact: 'Your details', stRequests: 'Requests', stTreatment: 'Treatment and date', stTime: 'Time', stTable: 'Your table', stExperience: 'Your request',
    desiredDate: 'Preferred date', participants: 'Participants', person: 'person', persons2: 'people', details: 'Details', detailsPh: 'Your wishes, preferred times…',
    sendRequest: 'Send my request', expHead: 'Request sent to the concierge',
    date: 'Date', covers: 'Guests', cover: 'guest', coversPl: 'guests', service: 'Service', time: 'Time', pairing: 'Wine pairing', noPairing: 'No pairing', withPairing: 'With pairing (6 glasses)',
    diet: 'Allergies and diets', dietPh: 'Vegetarian, gluten-free… (48 h notice)', tastingMenu: 'Tasting menu', perPerson: 'pp', bookTable: 'Book the table',
    tableTitle: 'Book a table', tableHead: 'Table request sent', closedDays: 'The restaurant is closed on Sundays and Mondays.',
    lunch: 'Lunch · 12:15–1:45 pm', dinner: 'Dinner · 7:30–9:30 pm', menu: 'Menu', tasting: 'Tasting', tastingPairing: 'Tasting + pairing', estTotal: 'Estimated total', gastro: 'Gastronomy ★★',
    treatment: 'Treatment', spaTitle: 'Book a treatment', chooseSlot: 'Choose a time', loadingSlots: 'Looking for free times…', noSlots: 'No free times on that day: try another date.',
    slotTaken: 'This time was just booked. Please choose another.', bookTreatment: 'Book the treatment', spaHead: 'Treatment booked', arriveEarly: 'arrive 15 min early', forTwo: 'for two', price: 'Price',
    spaNote: 'Booking confirmed instantly when a time is free. Free cancellation up to 24 h before.', notes: 'Notes', notesPh: 'Preferences, contraindications…', duo: 'for two',
    contactHead: 'Message sent', subject: 'Subject', replyTo: 'Reply to', backHome: 'Back to home', contactRequired: 'Please enter your name and message.',
    cName: 'Full name', cEmail: 'Email', cPhone: 'Phone', cSubject: 'Type of request', cMessage: 'Message', cMessagePh: 'Describe your request...', cSend: 'Send message',
    cTopics: ['Room booking', 'Restaurant booking', 'Spa booking', 'Private event', 'Other request'],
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
    demo: "Your request goes straight to reception. Your details are used only to handle it and are deleted automatically within 1 hour.",
    offline: 'Online booking is temporarily unavailable. Please try again in a few minutes.',
    errors: {
      rate_limited: 'Too many requests from your connection. Please try again in an hour.',
      booking_arrival: 'Invalid arrival date.', booking_nights: 'Stays of 1 to 30 nights.', booking_guests: 'Too many guests for this room.',
      bad_email: 'Invalid email address.', slot_slot_taken: 'This time was just booked. Please choose another.', slot_day: 'Date too far ahead.',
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
  ${withPhone ? input('tel', T.phone, 'type="tel" autocomplete="tel" maxlength="30"') : ''}`;

/* ---------- Formulaire générique ---------- */

// Assistant par étapes : chaque étape tient dans l'écran d'un téléphone ;
// le récapitulatif et les boutons restent fixés en bas.
function formView({ fields, steps, summary, submitLabel, validate, confirm }) {
  steps = steps || [{ label: '', fields }];
  const multi = steps.length > 1;
  const root = html(`
    <form class="modal-form wizard" novalidate>
      ${multi ? `<div class="wizard-progress"><span class="wizard-label"></span><div class="wizard-bar"><i></i></div></div>` : ''}
      <div class="wizard-steps">
        ${steps.map((st, i) => `<fieldset class="wizard-step" data-step="${i}" ${i ? 'hidden' : ''}><legend class="sr-only">${esc(st.label)}</legend>${st.fields}</fieldset>`).join('')}
      </div>
      <div class="wizard-foot">
        ${summary ? '<div class="form-summary" aria-live="polite"></div>' : ''}
        <p class="form-error" role="alert" hidden></p>
        <div class="wizard-actions">
          ${multi ? `<button type="button" class="btn-back" hidden>${T.back}</button>` : ''}
          <button type="submit" class="btn-submit">${multi ? T.next : submitLabel}</button>
        </div>
        <p class="form-note">${T.demo}</p>
      </div>
      ${honeypot}
    </form>`);
  const form = root.querySelector('form');
  const errorEl = form.querySelector('.form-error');
  const summaryEl = form.querySelector('.form-summary');
  const submit = form.querySelector('.btn-submit');
  const back = form.querySelector('.btn-back');
  const stepEls = [...form.querySelectorAll('.wizard-step')];
  let current = 0;
  let finalLabel = submitLabel;

  const values = () => Object.fromEntries(new FormData(form).entries());
  const showError = message => {
    errorEl.textContent = message;
    errorEl.hidden = !message;
  };
  const refresh = () => {
    if (summaryEl) summary(values(), summaryEl, form);
    showError('');
  };
  // Le libellé final peut changer (ex. « liste d'attente ») : on le mémorise.
  form.setFinalLabel = label => {
    finalLabel = label;
    if (current === steps.length - 1) submit.textContent = label;
  };
  const go = i => {
    current = i;
    stepEls.forEach((el, k) => { el.hidden = k !== i; });
    if (multi) {
      form.querySelector('.wizard-label').textContent = `${T.step} ${i + 1}/${steps.length} · ${steps[i].label}`;
      form.querySelector('.wizard-bar i').style.width = `${((i + 1) / steps.length) * 100}%`;
      back.hidden = i === 0;
    }
    submit.textContent = i === steps.length - 1 ? finalLabel : T.next;
    showError('');
    form.querySelector('.wizard-steps').scrollTop = 0;
    const first = stepEls[i].querySelector('input:not([type=hidden]):not([name=website]), select, textarea');
    if (i > 0 && first && window.matchMedia('(hover: hover)').matches) first.focus();
  };
  const checkStep = (i, v) => {
    const scope = stepEls[i];
    const missing = [...scope.querySelectorAll('[required]')].find(el => !String(el.value).trim());
    if (missing) { missing.focus(); return T.required; }
    const email = scope.querySelector('[name=email]');
    if (email && !/^\S+@\S+\.\S+$/.test(v.email || '')) { email.focus(); return T.badEmail; }
    return steps[i].validate?.(v) || '';
  };

  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  back?.addEventListener('click', () => go(current - 1));
  go(0);
  refresh();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const v = values();
    const message = checkStep(current, v) || (current === steps.length - 1 ? validate?.(v) : '');
    if (message) return showError(message);
    if (current < steps.length - 1) return go(current + 1);
    const label = submit.textContent;
    submit.disabled = true;
    if (back) back.disabled = true;
    submit.textContent = T.sending;
    try {
      const result = await confirm(v);
      form.closest('.modal')?.classList.add('is-done');
      form.replaceWith(confirmationView(result));
    } catch (err) {
      showError(errorText(err));
      submit.disabled = false;
      if (back) back.disabled = false;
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
    <div class="modal-gallery">${cardGallery(room)}</div>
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
  openModal({ eyebrow: room.category, title: room.name, body });
  initGalleries(body);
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
        form.setFinalLabel(q.available ? T.send : T.sendWait);
      } catch {
        if (seq !== quoteSeq) return;
        el.innerHTML = `<span>${plural(n, T.night, T.nights)} × ${money(room.pricePerNight)}</span><strong>${money(n * room.pricePerNight)}</strong>`;
      }
    }, 350);
  };

  const body = formView({
    steps: [
      { label: T.stDates, validate: v => (nights(v) < 1 ? T.badDates : ''), fields: `
        <div class="field-row">
          ${input('arrivee', T.arrival, `type="date" required min="${inDays(0)}" value="${inDays(14)}"`)}
          ${input('depart', T.departure, `type="date" required min="${inDays(1)}" value="${inDays(17)}"`)}
        </div>
        ${select('voyageurs', T.guests, range(1, room.maxGuests, T.guest, T.guestPl), Math.min(2, room.maxGuests))}` },
      { label: T.stContact, fields: contactFields(true) },
      { label: T.stRequests, fields: textarea('demandes', T.requests, `maxlength="500" rows="4" placeholder="${esc(T.requestsPh)}"`) },
    ],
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
    steps: [
      { label: T.stExperience, fields: `
        <p class="modal-lead clamp3">${esc(exp.description)}</p>
        <div class="field-row">
          ${input('date', T.desiredDate, `type="date" required min="${inDays(1)}" value="${inDays(7)}"`)}
          ${select('participants', T.participants, range(1, 8, T.person, T.persons2), 2)}
        </div>
        ${textarea('message', T.details, `maxlength="500" rows="3" placeholder="${esc(T.detailsPh)}"`)}` },
      { label: T.stContact, fields: contactFields(true) },
    ],
    submitLabel: T.sendRequest,
    confirm: async v => {
      const r = await sendLead('experience', v, { experience: exp.title, date: v.date, participants: v.participants, message: v.message });
      return {
        ref: r.reference,
        heading: T.expHead,
        lines: [[exp.title, exp.duration], [T.desiredDate, fmtDate(v.date)], [T.participants, v.participants]],
        note: T.demo,
      };
    },
  });
  openModal({ eyebrow: exp.duration, title: exp.title, image: exp.image, body });
}

/* ---------- Restaurant ---------- */

const SERVICES = {
  dejeuner: { label: T.lunch, times: ['12:15', '12:30', '13:00', '13:30'], menu: 145, wine: 95 },
  diner: { label: T.dinner, times: ['19:30', '20:00', '20:30', '21:00', '21:30'], menu: 225, wine: 120 },
};
const fmtTime = hm => (LANG === 'fr' ? hm.replace(':', 'h') : hm);

function tableBooking() {
  const total = v => {
    const s = SERVICES[v.service];
    return Number(v.couverts) * (s.menu + (v.accords === 'oui' ? s.wine : 0));
  };
  const body = formView({
    steps: [
      { label: T.stTable, validate: v => {
          const day = new Date(`${v.date}T12:00:00`).getDay();
          return day === 0 || day === 1 ? T.closedDays : '';
        }, fields: `
        <div class="field-row">
          ${input('date', T.date, `type="date" required min="${inDays(1)}" value="${inDays(10)}"`)}
          ${select('couverts', T.covers, range(1, 8, T.cover, T.coversPl), 2)}
        </div>
        <div class="field-row">
          ${select('service', T.service, Object.entries(SERVICES).map(([k, s]) => [k, s.label]), 'diner')}
          ${select('heure', T.time, SERVICES.diner.times.map(t => [t, fmtTime(t)]), '20:00')}
        </div>
        ${select('accords', T.pairing, [['non', T.noPairing], ['oui', T.withPairing]], 'non')}` },
      { label: T.stContact, fields: `${contactFields(true)}${textarea('regime', T.diet, `maxlength="500" rows="2" placeholder="${esc(T.dietPh)}"`)}` },
    ],
    summary: (v, el) => {
      el.innerHTML = `<span>${T.tastingMenu} ${money(SERVICES[v.service].menu)} ${T.perPerson}</span><strong>${money(total(v))}</strong>`;
    },
    submitLabel: T.bookTable,
    confirm: async v => {
      const r = await sendLead('restaurant', v, {
        date: v.date, heure: v.heure, couverts: v.couverts, service: v.service, accords: v.accords, message: v.regime,
        total: money(total(v)),
      });
      return {
        ref: r.reference,
        heading: T.tableHead,
        lines: [
          ['Restaurant Le Cap', fmtDate(v.date)],
          [T.time, fmtTime(v.heure)],
          [T.covers, v.couverts],
          [T.menu, v.accords === 'oui' ? T.tastingPairing : T.tasting],
          [T.estTotal, money(total(v))],
        ],
        note: T.demo,
      };
    },
  });
  const root = body.querySelector('form');
  root.addEventListener('change', e => {
    if (e.target.name !== 'service') return;
    const hours = root.elements.heure;
    hours.innerHTML = SERVICES[e.target.value].times.map(t => `<option value="${t}">${fmtTime(t)}</option>`).join('');
  });
  openModal({ eyebrow: T.gastro, title: T.tableTitle, image: '/images/hero-restaurant.webp', body });
}

/* ---------- Spa : réservation d'un créneau ---------- */

async function spaBooking(treatmentId) {
  const { spa } = await getHotelData();
  const find = id => spa.treatments.find(t => t.id === id) || spa.treatments[0];
  let slotsKey = '';
  let slotSeq = 0;
  let formRef = null;

  const loadSlots = async (form, v) => {
    const box = form.querySelector('.slot-grid');
    const key = `${v.soin}|${v.date}`;
    if (!box || key === slotsKey) return;
    slotsKey = key;
    form.elements.heure.value = '';
    box.innerHTML = `<p class="slot-msg">${T.loadingSlots}</p>`;
    const seq = ++slotSeq;
    try {
      const r = await api(`slots?item=${encodeURIComponent(v.soin)}&date=${v.date}`);
      if (seq !== slotSeq) return;
      const free = r.slots.filter(x => x.free);
      box.innerHTML = free.length
        ? r.slots.map(x => `<button type="button" class="slot-btn" data-time="${x.time}" ${x.free ? '' : 'disabled aria-disabled="true"'}>${fmtTime(x.time)}</button>`).join('')
        : `<p class="slot-msg">${T.noSlots}</p>`;
    } catch (e) {
      if (seq === slotSeq) box.innerHTML = `<p class="slot-msg">${esc(errorText(e))}</p>`;
    }
  };

  const body = formView({
    steps: [
      { label: T.stTreatment, fields: `
        ${select('soin', T.treatment, spa.treatments.map(t => [t.id, `${t.name} · ${t.duration} min${t.duo ? ` · ${T.duo}` : ''}`]), find(treatmentId).id)}
        ${input('date', T.date, `type="date" required min="${inDays(0)}" max="${inDays(90)}" value="${inDays(1)}"`)}` },
      { label: T.stTime, validate: v => (v.heure ? '' : T.chooseSlot), fields: `
        <div class="field"><span class="label">${T.chooseSlot}</span><div class="slot-grid" role="group" aria-label="${esc(T.chooseSlot)}"></div></div>
        <input type="hidden" name="heure" value="">` },
      { label: T.stContact, fields: `${contactFields(true)}${textarea('notes', T.notes, `maxlength="500" rows="2" placeholder="${esc(T.notesPh)}"`)}` },
    ],
    summary: (v, el, form) => {
      const t = find(v.soin);
      el.innerHTML = `<span>${v.heure ? `${fmtTime(v.heure)}&nbsp;· ` : ''}${t.duration}&nbsp;min</span><strong>${money(t.price)}${t.duo ? ` ${T.forTwo}` : ''}</strong>`;
      loadSlots(form, v);
    },
    submitLabel: T.bookTreatment,
    confirm: async v => {
      const t = find(v.soin);
      try {
        const r = await api('bookings', {
          method: 'POST',
          body: { item: t.id, date: v.date, time: v.heure, notes: v.notes || undefined, ...customerOf(v) },
        });
        return {
          ref: r.reference,
          heading: T.spaHead,
          lines: [[t.name, `${t.duration} min`], [T.date, fmtDate(v.date)], [T.time, `${fmtTime(v.heure)} (${T.arriveEarly})`], [T.price, `${money(r.total)}${t.duo ? ` ${T.forTwo}` : ''}`]],
          note: `${T.spaNote} ${T.demo}`,
        };
      } catch (e) {
        if (e.code === 'slot_slot_taken' && formRef) {
          slotsKey = '';
          setTimeout(() => loadSlots(formRef, Object.fromEntries(new FormData(formRef).entries())), 0);
        }
        throw e;
      }
    },
  });
  const form = body.querySelector('form');
  formRef = form;
  form.addEventListener('click', e => {
    const b = e.target.closest('.slot-btn');
    if (!b || b.disabled) return;
    form.querySelectorAll('.slot-btn').forEach(x => x.classList.toggle('on', x === b));
    form.elements.heure.value = b.dataset.time;
    form.dispatchEvent(new Event('change'));
  });
  openModal({ eyebrow: 'Spa Lumière', title: T.spaTitle, image: '/images/spa-cabine.webp', body });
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

function translateContactForm(form) {
  if (LANG === 'fr') return;
  const labels = form.querySelectorAll('label');
  const texts = [T.cName, T.cEmail, T.cPhone, T.cSubject, T.cMessage];
  labels.forEach((l, i) => { if (texts[i]) l.textContent = texts[i]; });
  form.elements.message.placeholder = T.cMessagePh;
  [...form.elements.sujet.options].forEach((o, i) => {
    o.value = o.value || o.textContent; // la valeur reste en français pour l'hôtel
    if (T.cTopics[i]) o.textContent = T.cTopics[i];
  });
  const btn = form.querySelector('[type="submit"]');
  if (btn) btn.textContent = T.cSend;
}

function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  form.insertAdjacentHTML('beforeend', honeypot);
  translateContactForm(form);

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
    const message = !v.nom.trim() || !v.message.trim() ? T.contactRequired
      : !/^\S+@\S+\.\S+$/.test(v.email) ? T.badEmail : '';
    errorEl.hidden = !message;
    errorEl.textContent = message;
    if (message || submit?.disabled) return;

    if (submit) submit.disabled = true;
    try {
      const r = await sendLead('contact', { ...v, tel: v.telephone }, { sujet: v.sujet, message: v.message });
      const topicLabel = form.elements.sujet.selectedOptions[0]?.textContent || v.sujet;
      form.replaceWith(confirmationView({
        ref: r.reference,
        heading: T.contactHead,
        lines: [[T.subject, topicLabel], [T.replyTo, v.email]],
        note: T.demo,
      }));
      const done = document.querySelector('.confirmation [data-close]');
      if (done) {
        done.textContent = T.backHome;
        done.addEventListener('click', () => location.assign(LANG === 'fr' ? '/' : `/?lang=${LANG}`));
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
