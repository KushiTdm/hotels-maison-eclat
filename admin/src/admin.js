// Espace d'administration (PWA) de la démo Maison Éclat.
// Servie par le Worker uniquement après connexion : la session est un cookie
// HttpOnly que ce code ne voit jamais. Toutes les données passent par /admin/api/*.
import './admin.css';

class ApiError extends Error {
  constructor(code, status) { super(code); this.code = code; this.status = status; }
}

/* ======================================================================
   Langue
   ====================================================================== */
const DICT = {
  es: {
    tab_rooms: 'Catálogo', seg_rooms: 'Habitaciones', seg_spa: 'Spa', treatment: 'Tratamiento', time: 'Hora', duration: 'Duración', cabin: 'Cabina', day: 'Día', spa_free: 'Libre', no_spa: 'No hay tratamientos este día.', st_confirmed_spa: 'Reservado', mail_spa_subject: 'Su tratamiento en {hotel} está reservado', mail_spa_body: 'Hola {name}:\n\nSu tratamiento «{item}» está reservado el {arrival} a las {time} ({duration} min).\nLe esperamos 15 minutos antes en el spa.\n\nHasta muy pronto,\n{hotel}', mail_spa_cancel_subject: 'Su tratamiento en {hotel} ha sido cancelado', mail_spa_cancel_body: 'Hola {name}:\n\nLamentamos informarle que su tratamiento «{item}» del {arrival} a las {time} ha sido cancelado.\nNo dude en reservar otro horario.\n\nAtentamente,\n{hotel}',
    login_title: 'Acceso de administración', login_lead: 'Introduzca el código de acceso que le hemos enviado.',
    code: 'Código de acceso', enter: 'Entrar', entering: 'Comprobando…',
    code_invalid: 'Código no válido o caducado.', code_exhausted: 'Este código ya se usó en el número máximo de dispositivos.',
    rate_limited: 'Demasiados intentos. Espere unos minutos.', network: 'Sin conexión con el servidor. Inténtelo de nuevo.',
    session: 'Su acceso ha caducado. Introduzca un nuevo código.',
    ios_install_first: 'En iPhone: instale primero la app (botón Compartir → «Añadir a pantalla de inicio») y escriba el código dentro de la app. Así recibirá las notificaciones.',
    tab_requests: 'Solicitudes', tab_calendar: 'Calendario', tab_messages: 'Mensajes', tab_settings: 'Ajustes',
    demo_chip: 'Demo · los cambios se borran en 1 h', access_until: 'Acceso válido hasta',
    pending: 'Pendientes', upcoming: 'Próximas', history: 'Historial',
    st_pending: 'Pendiente', st_waitlist: 'Lista de espera', st_confirmed: 'Confirmada', st_declined: 'Rechazada', st_cancelled: 'Cancelada', st_blocked: 'Bloqueada',
    empty_requests: 'No hay solicitudes pendientes.', empty_upcoming: 'No hay estancias próximas.', empty_history: 'Nada por aquí todavía.',
    night: 'noche', nights: 'noches', guest: 'huésped', guests: 'huéspedes', received: 'Recibida', ago: 'hace', ref: 'Referencia',
    accept: 'Aceptar', decline: 'Rechazar', cancel_booking: 'Cancelar la reserva', no_unit: 'No queda ninguna habitación libre en esas fechas.',
    customer: 'Cliente', notes: 'Peticiones', price_detail: 'Detalle del precio', total: 'Total', room: 'Habitación', unit: 'Habitación asignada',
    email_preview: 'Correo que recibe el cliente', email_preview_note: 'Vista previa: en la demo no se envía ningún correo.',
    done_confirm: 'Reserva confirmada', done_decline: 'Solicitud rechazada', done_cancel: 'Reserva cancelada',
    conflict: 'Otra reserva acaba de ocupar esas fechas.', state: 'Esta solicitud ya fue tratada.',
    notif_banner: 'Active las notificaciones para enterarse de cada nueva solicitud.', notif_enable: 'Activar notificaciones',
    notif_on: 'Notificaciones activadas en este dispositivo.', notif_denied: 'Las notificaciones están bloqueadas en los ajustes del teléfono.',
    notif_unsupported: 'Este navegador no admite notificaciones.', notif_test: 'Enviar una notificación de prueba', notif_test_sent: 'Notificación enviada.',
    notif_ios: 'En iPhone, las notificaciones solo funcionan desde la app instalada: Compartir → «Añadir a pantalla de inicio», luego abra la app desde el icono.',
    install: 'Instalar la app', installed: 'App instalada',
    prev: 'Anterior', next: 'Siguiente', today: 'Hoy', block: 'Bloquear', unblock: 'Desbloquear', block_title: 'Bloquear fechas',
    from: 'Desde', to: 'Hasta (salida)', reason: 'Motivo (opcional)', reason_ph: 'Mantenimiento, uso propio…', overlap: 'Esas fechas ya están ocupadas.',
    blocked: 'Bloqueada', legend_confirmed: 'Reservada', legend_blocked: 'Bloqueada', legend_free: 'Libre: toque para bloquear',
    price_night: 'Precio por noche', name: 'Nombre', description: 'Descripción', photo: 'Foto principal', featured: 'Destacada en la portada',
    active: 'Visible en el sitio', seasons: 'Tarifas por temporada', add_season: 'Añadir una tarifa', label: 'Nombre de la temporada', price: 'Precio',
    save: 'Guardar', saving: 'Guardando…', saved: 'Guardado: ya es visible en el sitio.', delete: 'Eliminar', view_site: 'Ver en el sitio',
    unit_one: 'habitación', units_count: 'habitaciones', from_price: 'desde', bad_price: 'Precio no válido.',
    empty_messages: 'No hay mensajes.', mark_handled: 'Marcar como tratado', archive: 'Archivar', handled: 'Tratado', new: 'Nuevo',
    k_contact: 'Contacto', k_restaurant: 'Mesa en el restaurante', k_spa: 'Spa', k_experience: 'Experiencia', k_other: 'Solicitud',
    language: 'Idioma', session_info: 'Sesión', logout: 'Cerrar sesión', demo_title: 'Demo NeuraWeb',
    demo_text: 'Esta es una demostración: las solicitudes son ficticias y cada cambio se borra automáticamente una hora después. El mismo sistema se instala en su propio sitio, con sus habitaciones y sus fotos.',
    reply: 'Responder por correo', call: 'Llamar', error: 'Algo salió mal. Inténtelo de nuevo.', close: 'Cerrar', back: 'Volver',
    mail_ok_subject: 'Su reserva en {hotel} está confirmada', mail_ok_body: 'Hola {name}:\n\nNos alegra confirmar su estancia en {item} del {arrival} al {departure} ({nights}, {guests}).\nTotal: {total}.\nLlegada a partir de las {checkin}, salida antes de las {checkout}.\n\nHasta muy pronto,\n{hotel}',
    mail_no_subject: 'Su solicitud en {hotel}', mail_no_body: 'Hola {name}:\n\nGracias por su interés. Lamentablemente no podemos aceptar su solicitud del {arrival} al {departure} para {item}.\nNo dude en proponernos otras fechas.\n\nAtentamente,\n{hotel}',
  },
  fr: {
    tab_rooms: 'Catalogue', seg_rooms: 'Chambres', seg_spa: 'Spa', treatment: 'Soin', time: 'Heure', duration: 'Durée', cabin: 'Cabine', day: 'Jour', spa_free: 'Libre', no_spa: 'Aucun soin ce jour-là.', st_confirmed_spa: 'Réservé', mail_spa_subject: 'Votre soin à {hotel} est réservé', mail_spa_body: 'Bonjour {name},\n\nVotre soin « {item} » est réservé le {arrival} à {time} ({duration} min).\nNous vous attendons au spa 15 minutes avant.\n\nÀ très bientôt,\n{hotel}', mail_spa_cancel_subject: 'Votre soin à {hotel} est annulé', mail_spa_cancel_body: 'Bonjour {name},\n\nNous sommes au regret de vous informer que votre soin « {item} » du {arrival} à {time} est annulé.\nN\'hésitez pas à réserver un autre créneau.\n\nBien cordialement,\n{hotel}',
    login_title: 'Accès administration', login_lead: "Saisissez le code d'accès que nous vous avons envoyé.",
    code: "Code d'accès", enter: 'Entrer', entering: 'Vérification…',
    code_invalid: 'Code invalide ou expiré.', code_exhausted: "Ce code a déjà servi sur le nombre maximum d'appareils.",
    rate_limited: 'Trop de tentatives. Patientez quelques minutes.', network: 'Pas de connexion au serveur. Réessayez.',
    session: 'Votre accès a expiré. Saisissez un nouveau code.',
    ios_install_first: "Sur iPhone : installez d'abord l'app (bouton Partager → « Sur l'écran d'accueil ») puis saisissez le code dans l'app. C'est ce qui permet les notifications.",
    tab_requests: 'Demandes', tab_calendar: 'Calendrier', tab_messages: 'Messages', tab_settings: 'Réglages',
    demo_chip: 'Démo · modifications effacées sous 1 h', access_until: "Accès valable jusqu'à",
    pending: 'En attente', upcoming: 'À venir', history: 'Historique',
    st_pending: 'En attente', st_waitlist: "Liste d'attente", st_confirmed: 'Confirmée', st_declined: 'Refusée', st_cancelled: 'Annulée', st_blocked: 'Bloquée',
    empty_requests: 'Aucune demande en attente.', empty_upcoming: 'Aucun séjour à venir.', empty_history: "Rien pour l'instant.",
    night: 'nuit', nights: 'nuits', guest: 'voyageur', guests: 'voyageurs', received: 'Reçue', ago: 'il y a', ref: 'Référence',
    accept: 'Accepter', decline: 'Refuser', cancel_booking: 'Annuler la réservation', no_unit: 'Plus aucune chambre libre à ces dates.',
    customer: 'Client', notes: 'Demandes', price_detail: 'Détail du prix', total: 'Total', room: 'Chambre', unit: 'Chambre attribuée',
    email_preview: 'E-mail reçu par le client', email_preview_note: "Aperçu : dans la démo, aucun e-mail n'est envoyé.",
    done_confirm: 'Réservation confirmée', done_decline: 'Demande refusée', done_cancel: 'Réservation annulée',
    conflict: 'Une autre réservation vient de prendre ces dates.', state: 'Cette demande a déjà été traitée.',
    notif_banner: 'Activez les notifications pour être prévenu de chaque nouvelle demande.', notif_enable: 'Activer les notifications',
    notif_on: 'Notifications activées sur cet appareil.', notif_denied: 'Les notifications sont bloquées dans les réglages du téléphone.',
    notif_unsupported: 'Ce navigateur ne gère pas les notifications.', notif_test: 'Envoyer une notification de test', notif_test_sent: 'Notification envoyée.',
    notif_ios: "Sur iPhone, les notifications ne marchent que depuis l'app installée : Partager → « Sur l'écran d'accueil », puis ouvrez l'app depuis l'icône.",
    install: "Installer l'app", installed: 'App installée',
    prev: 'Précédent', next: 'Suivant', today: "Aujourd'hui", block: 'Bloquer', unblock: 'Débloquer', block_title: 'Bloquer des dates',
    from: 'Du', to: 'Au (départ)', reason: 'Motif (facultatif)', reason_ph: 'Travaux, usage personnel…', overlap: 'Ces dates sont déjà occupées.',
    blocked: 'Bloquée', legend_confirmed: 'Réservée', legend_blocked: 'Bloquée', legend_free: 'Libre : touchez pour bloquer',
    price_night: 'Prix par nuit', name: 'Nom', description: 'Description', photo: 'Photo principale', featured: "Mise en avant sur l'accueil",
    active: 'Visible sur le site', seasons: 'Tarifs par saison', add_season: 'Ajouter un tarif', label: 'Nom de la saison', price: 'Prix',
    save: 'Enregistrer', saving: 'Enregistrement…', saved: 'Enregistré : déjà visible sur le site.', delete: 'Supprimer', view_site: 'Voir sur le site',
    unit_one: 'chambre', units_count: 'chambres', from_price: 'à partir de', bad_price: 'Prix invalide.',
    empty_messages: 'Aucun message.', mark_handled: 'Marquer comme traité', archive: 'Archiver', handled: 'Traité', new: 'Nouveau',
    k_contact: 'Contact', k_restaurant: 'Table au restaurant', k_spa: 'Spa', k_experience: 'Expérience', k_other: 'Demande',
    language: 'Langue', session_info: 'Session', logout: 'Se déconnecter', demo_title: 'Démo NeuraWeb',
    demo_text: "Ceci est une démonstration : les demandes sont fictives et chaque modification est effacée automatiquement une heure après. Le même système s'installe sur votre propre site, avec vos chambres et vos photos.",
    reply: 'Répondre par e-mail', call: 'Appeler', error: 'Une erreur est survenue. Réessayez.', close: 'Fermer', back: 'Retour',
    mail_ok_subject: 'Votre réservation à {hotel} est confirmée', mail_ok_body: "Bonjour {name},\n\nNous avons le plaisir de confirmer votre séjour en {item} du {arrival} au {departure} ({nights}, {guests}).\nTotal : {total}.\nArrivée à partir de {checkin}, départ avant {checkout}.\n\nÀ très bientôt,\n{hotel}",
    mail_no_subject: 'Votre demande à {hotel}', mail_no_body: "Bonjour {name},\n\nMerci pour votre intérêt. Nous ne pouvons malheureusement pas accepter votre demande du {arrival} au {departure} pour {item}.\nN'hésitez pas à nous proposer d'autres dates.\n\nBien cordialement,\n{hotel}",
  },
  en: {
    tab_rooms: 'Catalogue', seg_rooms: 'Rooms', seg_spa: 'Spa', treatment: 'Treatment', time: 'Time', duration: 'Duration', cabin: 'Room', day: 'Day', spa_free: 'Free', no_spa: 'No treatments on this day.', st_confirmed_spa: 'Booked', mail_spa_subject: 'Your treatment at {hotel} is booked', mail_spa_body: 'Dear {name},\n\nYour “{item}” treatment is booked on {arrival} at {time} ({duration} min).\nPlease arrive at the spa 15 minutes early.\n\nSee you soon,\n{hotel}', mail_spa_cancel_subject: 'Your treatment at {hotel} is cancelled', mail_spa_cancel_body: 'Dear {name},\n\nWe regret to inform you that your “{item}” treatment on {arrival} at {time} has been cancelled.\nFeel free to book another time.\n\nKind regards,\n{hotel}',
    login_title: 'Admin access', login_lead: 'Enter the access code we sent you.',
    code: 'Access code', enter: 'Sign in', entering: 'Checking…',
    code_invalid: 'Invalid or expired code.', code_exhausted: 'This code was already used on the maximum number of devices.',
    rate_limited: 'Too many attempts. Please wait a few minutes.', network: 'Cannot reach the server. Please try again.',
    session: 'Your access has expired. Enter a new code.',
    ios_install_first: 'On iPhone: install the app first (Share → “Add to Home Screen”), then enter the code inside the app. That is what enables notifications.',
    tab_requests: 'Requests', tab_calendar: 'Calendar', tab_messages: 'Messages', tab_settings: 'Settings',
    demo_chip: 'Demo · changes erased within 1 h', access_until: 'Access valid until',
    pending: 'Pending', upcoming: 'Upcoming', history: 'History',
    st_pending: 'Pending', st_waitlist: 'Waiting list', st_confirmed: 'Confirmed', st_declined: 'Declined', st_cancelled: 'Cancelled', st_blocked: 'Blocked',
    empty_requests: 'No pending requests.', empty_upcoming: 'No upcoming stays.', empty_history: 'Nothing here yet.',
    night: 'night', nights: 'nights', guest: 'guest', guests: 'guests', received: 'Received', ago: '', ref: 'Reference',
    accept: 'Accept', decline: 'Decline', cancel_booking: 'Cancel booking', no_unit: 'No room left on these dates.',
    customer: 'Guest', notes: 'Requests', price_detail: 'Price detail', total: 'Total', room: 'Room', unit: 'Assigned room',
    email_preview: 'Email sent to the guest', email_preview_note: 'Preview: no email is sent in the demo.',
    done_confirm: 'Booking confirmed', done_decline: 'Request declined', done_cancel: 'Booking cancelled',
    conflict: 'Another booking just took these dates.', state: 'This request was already handled.',
    notif_banner: 'Turn on notifications to hear about every new request.', notif_enable: 'Turn on notifications',
    notif_on: 'Notifications are on for this device.', notif_denied: 'Notifications are blocked in the phone settings.',
    notif_unsupported: 'This browser does not support notifications.', notif_test: 'Send a test notification', notif_test_sent: 'Notification sent.',
    notif_ios: 'On iPhone, notifications only work from the installed app: Share → “Add to Home Screen”, then open the app from its icon.',
    install: 'Install the app', installed: 'App installed',
    prev: 'Previous', next: 'Next', today: 'Today', block: 'Block', unblock: 'Unblock', block_title: 'Block dates',
    from: 'From', to: 'To (check-out)', reason: 'Reason (optional)', reason_ph: 'Maintenance, own use…', overlap: 'These dates are already taken.',
    blocked: 'Blocked', legend_confirmed: 'Booked', legend_blocked: 'Blocked', legend_free: 'Free: tap to block',
    price_night: 'Price per night', name: 'Name', description: 'Description', photo: 'Main photo', featured: 'Featured on the home page',
    active: 'Visible on the site', seasons: 'Seasonal rates', add_season: 'Add a rate', label: 'Season name', price: 'Price',
    save: 'Save', saving: 'Saving…', saved: 'Saved: already live on the site.', delete: 'Delete', view_site: 'View on the site',
    unit_one: 'room', units_count: 'rooms', from_price: 'from', bad_price: 'Invalid price.',
    empty_messages: 'No messages.', mark_handled: 'Mark as handled', archive: 'Archive', handled: 'Handled', new: 'New',
    k_contact: 'Contact', k_restaurant: 'Restaurant table', k_spa: 'Spa', k_experience: 'Experience', k_other: 'Request',
    language: 'Language', session_info: 'Session', logout: 'Sign out', demo_title: 'NeuraWeb demo',
    demo_text: 'This is a demo: requests are fictitious and every change is erased automatically after one hour. The same system can run on your own site, with your rooms and photos.',
    reply: 'Reply by email', call: 'Call', error: 'Something went wrong. Please try again.', close: 'Close', back: 'Back',
    mail_ok_subject: 'Your stay at {hotel} is confirmed', mail_ok_body: 'Dear {name},\n\nWe are delighted to confirm your stay in the {item} from {arrival} to {departure} ({nights}, {guests}).\nTotal: {total}.\nCheck-in from {checkin}, check-out by {checkout}.\n\nSee you soon,\n{hotel}',
    mail_no_subject: 'Your request at {hotel}', mail_no_body: 'Dear {name},\n\nThank you for your interest. Unfortunately we cannot accept your request from {arrival} to {departure} for the {item}.\nFeel free to suggest other dates.\n\nKind regards,\n{hotel}',
  },
};
const LANGS = ['es', 'fr', 'en'];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* indisponible */ } },
};
let lang = store.get('me-admin-lang');
if (!LANGS.includes(lang)) lang = LANGS.find(l => (navigator.language || '').toLowerCase().startsWith(l)) || 'es';
const t = k => DICT[lang][k] ?? DICT.es[k] ?? k;
const LOC = () => ({ es: 'es-ES', fr: 'fr-FR', en: 'en-GB' }[lang]);
document.documentElement.lang = lang;

/* ======================================================================
   Utilitaires
   ====================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (j, l = lang) => (j && typeof j === 'object' ? j[l] ?? j.es ?? j.fr ?? Object.values(j)[0] : j) ?? '';
const money = (n, cur = 'EUR', l = LOC()) => new Intl.NumberFormat(l, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);
const DAY = 86400000;
const isoToday = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const addDays = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const diffDays = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DAY);
const fmtDay = (iso, l = LOC(), opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(l, { ...opts, timeZone: 'UTC' });
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const timeAgo = iso => {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  const rtf = new Intl.RelativeTimeFormat(LOC(), { numeric: 'auto' });
  if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  return rtf.format(-Math.round(s / 86400), 'day');
};
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ADMIN_PATH = '/admin/';

/* ======================================================================
   Session (cookie HttpOnly géré par le Worker)
   ====================================================================== */
const session = { expires: null };

async function call(path, { method = 'GET', body, timeout = 15000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(`/admin/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: { 'X-Admin': '1', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new ApiError(e.name === 'AbortError' ? 'timeout' : 'network', 0);
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    location.replace(`/admin/${location.hash}`);   // le Worker affichera la page de connexion
    throw new ApiError('session', 401);
  }
  if (!res.ok) throw new ApiError(data.error || 'server', res.status);
  return data;
}

/* ======================================================================
   État et rendu
   ====================================================================== */
const state = {
  overview: null,
  route: 'solicitudes',
  param: null,
  scope: 'requests',
  calFrom: isoToday(),
  calMode: 'rooms',
  spaDay: isoToday(),
  catMode: 'room',
  flash: null,
};
const app = $('#app');
let viewSeq = 0;
const stale = seq => seq !== viewSeq;

function parseHash() {
  const [, route = 'solicitudes', param = null] = (location.hash || '#/solicitudes').split('/');
  state.route = ['solicitudes', 'calendario', 'habitaciones', 'mensajes', 'ajustes'].includes(route) ? route : 'solicitudes';
  state.param = param;
}

function toast(msg, kind = 'ok') {
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = msg;
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
}

function errMsg(e) {
  if (!(e instanceof ApiError)) return t('error');
  return {
    decision_no_unit: t('no_unit'), decision_conflict: t('conflict'), decision_state: t('state'), overlap: t('overlap'),
    rate_limited: t('rate_limited'), network: t('network'), timeout: t('network'), bad_price: t('bad_price'),
  }[e.code] || t('error');
}

// Feuille (bottom sheet) réutilisable
function sheet(html, { onMount } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button class="sheet-close" aria-label="${t('close')}">×</button>${html}</div>`;
  document.body.append(wrap);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => {
    wrap.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => wrap.remove(), 250);
  };
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('.sheet-close') || e.target.closest('[data-dismiss]')) close(); });
  onMount?.(wrap.querySelector('.sheet'), close);
  return close;
}

async function loadOverview() {
  try {
    state.overview = await call('overview');
    session.expires = state.overview.session_expires_at;
  } catch { /* géré par call() */ }
}

function render() {
  parseHash();
  const ov = state.overview;
  const c = ov?.counts || {};
  const badge = n => (n ? `<span class="badge">${n}</span>` : '');
  const tabs = [
    ['solicitudes', t('tab_requests'), ICON.inbox, badge((c.pending || 0) + (c.waitlist || 0))],
    ['calendario', t('tab_calendar'), ICON.calendar, ''],
    ['habitaciones', t('tab_rooms'), ICON.bed, ''],
    ['mensajes', t('tab_messages'), ICON.mail, badge(c.leads)],
    ['ajustes', t('tab_settings'), ICON.gear, ''],
  ];
  const until = session.expires ? new Date(session.expires).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  app.innerHTML = `
    <header class="top">
      <div class="brand"><span class="mono">ME</span><div><strong>${esc(ov?.tenant?.name || 'Maison Éclat')}</strong>
        <small>${ov?.tenant?.is_demo ? esc(t('demo_chip')) : ''}${until ? ` · ${esc(t('access_until'))} ${esc(until)}` : ''}</small></div></div>
    </header>
    <main id="view" class="view"></main>
    <nav class="tabs">${tabs.map(([r, label, icon, b]) => `
      <a href="#/${r}" class="${state.route === r ? 'active' : ''}" ${state.route === r ? 'aria-current="page"' : ''}>${icon}${b}<span>${esc(label)}</span></a>`).join('')}
    </nav>`;
  const view = $('#view');
  ({ solicitudes: viewRequests, calendario: viewCalendar, habitaciones: viewRooms, mensajes: viewMessages, ajustes: viewSettings })[state.route](view);
}

function langButtons() {
  return LANGS.map(l => `<button type="button" class="chip ${l === lang ? 'on' : ''}" data-lang="${l}">${l.toUpperCase()}</button>`).join('');
}
function bindLang(root) {
  root.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    store.set('me-admin-lang', lang);
    document.documentElement.lang = lang;
    render();
  }));
}

/* ======================================================================
   Demandes
   ====================================================================== */
function notifBanner() {
  if (pushState() === 'on' || pushState() === 'unsupported-hidden') return '';
  if (isIOS && !isStandalone()) return `<div class="banner">${ICON.share}<p>${esc(t('notif_ios'))}</p></div>`;
  if (pushState() === 'denied') return `<div class="banner warn"><p>${esc(t('notif_denied'))}</p></div>`;
  if (pushState() === 'unsupported') return '';
  return `<div class="banner">${ICON.bell}<p>${esc(t('notif_banner'))}</p><button class="btn small primary" data-enable-push>${esc(t('notif_enable'))}</button></div>`;
}

async function viewRequests(view) {
  const seq = ++viewSeq;
  const scopes = [['requests', t('pending')], ['upcoming', t('upcoming')], ['history', t('history')]];
  view.innerHTML = `
    ${notifBanner()}
    <div class="segment">${scopes.map(([s, l]) => `<button class="${state.scope === s ? 'on' : ''}" data-scope="${s}">${esc(l)}</button>`).join('')}</div>
    <div id="list" class="list"><div class="skeleton"></div><div class="skeleton"></div></div>`;
  view.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', () => { state.scope = b.dataset.scope; viewRequests(view); }));
  view.querySelector('[data-enable-push]')?.addEventListener('click', enablePush);
  let rows;
  try {
    rows = await call(`bookings?scope=${state.scope}`);
    if (stale(seq)) return;
  } catch (e) {
    if (stale(seq)) return;
    $('#list', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`;
    return;
  }
  const list = $('#list', view);
  if (!rows.length) {
    list.innerHTML = `<p class="empty">${esc(t({ requests: 'empty_requests', upcoming: 'empty_upcoming', history: 'empty_history' }[state.scope]))}</p>`;
  } else {
    list.innerHTML = rows.map(b => {
      const slot = b.kind === 'slot';
      const n = slot ? 0 : diffDays(b.arrival, b.departure);
      return `
      <button class="card booking ${slot ? 'is-slot' : ''}" data-id="${b.id}">
        <div class="row"><strong>${slot ? `<span class="tag">${esc(t('seg_spa'))}</span> ` : ''}${esc(pick(b.item_name))}</strong><span class="status st-${b.status}">${esc(t(`st_${b.status}`))}</span></div>
        <div class="dates">${slot
          ? `${esc(fmtDay(b.arrival))} · ${esc(b.start_time)}–${esc(b.end_time)}`
          : `${esc(fmtDay(b.arrival))} → ${esc(fmtDay(b.departure))} · ${esc(plural(n, t('night'), t('nights')))}`}</div>
        <div class="row muted"><span>${esc(b.customer?.name)} · ${esc(plural(b.guests || 1, t('guest'), t('guests')))}${b.unit_label ? ` · ${esc(b.unit_label)}` : ''}</span><span class="amount">${esc(money(b.total, b.currency))}</span></div>
        ${state.scope === 'requests' ? `<div class="muted tiny">${esc(t('received'))} ${esc(timeAgo(b.created_at))}</div>` : ''}
      </button>`;
    }).join('');
    list.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () => {
      const b = rows.find(r => r.id === el.dataset.id);
      bookingSheet(b, () => { loadOverview().then(render); });
    }));
  }
  // Ouverture directe depuis une notification
  if (state.param) {
    const b = rows.find(r => r.id === state.param);
    history.replaceState(null, '', `${ADMIN_PATH}#/solicitudes`);
    if (b) bookingSheet(b, () => { loadOverview().then(render); });
    else if (state.scope === 'requests') { state.scope = 'upcoming'; state.param = null; }
  }
}

function minutesBetween(a, b) {
  const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number);
  return h2 * 60 + m2 - (h1 * 60 + m1);
}

function mailFor(b, kind) {
  const ov = state.overview;
  const l = DICT[b.locale] ? b.locale : 'es';
  const loc = { es: 'es-ES', fr: 'fr-FR', en: 'en-GB' }[l];
  const D = DICT[l];
  const n = diffDays(b.arrival, b.departure);
  const vars = {
    hotel: ov?.tenant?.name || 'Maison Éclat', name: b.customer?.name || '', item: pick(b.item_name, l),
    arrival: fmtDay(b.arrival, loc, { day: 'numeric', month: 'long' }), departure: fmtDay(b.departure, loc, { day: 'numeric', month: 'long' }),
    nights: plural(n, D.night, D.nights), guests: plural(b.guests || 1, D.guest, D.guests), total: money(b.total, b.currency, loc),
    checkin: '15:00', checkout: '12:00',
    time: b.start_time || '', duration: b.start_time ? minutesBetween(b.start_time, b.end_time) : '',
  };
  const fill = s => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return { subject: fill(D[`mail_${kind}_subject`]), body: fill(D[`mail_${kind}_body`]), to: b.customer?.email };
}

function mailPreview(m) {
  return `<details class="mail"><summary>${ICON.mail} ${esc(t('email_preview'))}</summary>
    <p class="muted tiny">${esc(t('email_preview_note'))}</p>
    <div class="mail-box"><div class="muted tiny">À / To : ${esc(m.to)}</div><strong>${esc(m.subject)}</strong><pre>${esc(m.body)}</pre></div></details>`;
}

function slotSheet(b, onChange) {
  const dur = minutesBetween(b.start_time, b.end_time);
  sheet(`
    <p class="eyebrow">${esc(t('ref'))} ${esc(b.reference)} · ${esc(t('seg_spa'))}</p>
    <h2>${esc(pick(b.item_name))}</h2>
    <span class="status st-${b.status}">${esc(t(`st_${b.status}`))}</span>
    <div class="facts">
      <div><small>${esc(t('day'))}</small><strong>${esc(fmtDay(b.arrival))}</strong></div>
      <div><small>${esc(t('time'))}</small><strong>${esc(b.start_time)}</strong></div>
      <div><small>${esc(t('duration'))}</small><strong>${dur} min</strong></div>
      <div><small>${esc(t('cabin'))}</small><strong>${esc(b.unit_label || '—')}</strong></div>
    </div>
    <h3>${esc(t('customer'))}</h3>
    <p><strong>${esc(b.customer?.name)}</strong><br>
      <a href="mailto:${esc(b.customer?.email)}">${esc(b.customer?.email)}</a>${b.customer?.phone ? `<br><a href="tel:${esc(b.customer.phone)}">${esc(b.customer.phone)}</a>` : ''}</p>
    ${b.notes ? `<h3>${esc(t('notes'))}</h3><p class="note">${esc(b.notes)}</p>` : ''}
    <div class="total-row"><span>${esc(t('total'))}</span><strong>${esc(money(b.total, b.currency))}</strong></div>
    ${b.status === 'confirmed' ? mailPreview(mailFor(b, 'spa')) : ''}
    <div class="actions">
      ${b.status === 'confirmed' ? `<button class="btn ghost danger" data-act="cancel">${esc(t('cancel_booking'))}</button>` : ''}
      <button class="btn primary" data-dismiss>${esc(t('close'))}</button>
    </div>`, {
    onMount(el, close) {
      el.querySelector('[data-act="cancel"]')?.addEventListener('click', async e => {
        e.currentTarget.disabled = true;
        try {
          await call(`bookings/${b.id}/decision`, { method: 'POST', body: { action: 'cancel' } });
          close();
          sheet(`<div class="done">${ICON.check}<h2>${esc(t('done_cancel'))}</h2></div>${mailPreview(mailFor(b, 'spa_cancel')).replace('<details', '<details open')}
                 <div class="actions"><button class="btn primary" data-dismiss>${esc(t('close'))}</button></div>`);
          onChange?.();
        } catch (ex) { toast(errMsg(ex), 'err'); e.currentTarget.disabled = false; }
      });
    },
  });
}

function bookingSheet(b, onChange) {
  if (b.kind === 'slot') return slotSheet(b, onChange);
  const n = diffDays(b.arrival, b.departure);
  const open = b.status === 'pending' || b.status === 'waitlist';
  const detail = (b.price_detail?.detail || []).map(d =>
    `<li><span>${esc(fmtDay(d.date))}${d.label ? ` · <em>${esc(d.label)}</em>` : ''}</span><span>${esc(money(d.price, b.currency))}</span></li>`).join('');
  sheet(`
    <p class="eyebrow">${esc(t('ref'))} ${esc(b.reference)}</p>
    <h2>${esc(pick(b.item_name))}</h2>
    <span class="status st-${b.status}">${esc(t(`st_${b.status}`))}</span>
    <div class="facts">
      <div><small>${esc(t('from'))}</small><strong>${esc(fmtDay(b.arrival))}</strong></div>
      <div><small>${esc(t('to'))}</small><strong>${esc(fmtDay(b.departure))}</strong></div>
      <div><small>${esc(t('nights'))}</small><strong>${n}</strong></div>
      <div><small>${esc(t('guests'))}</small><strong>${b.guests || 1}</strong></div>
    </div>
    <h3>${esc(t('customer'))}</h3>
    <p><strong>${esc(b.customer?.name)}</strong><br>
      <a href="mailto:${esc(b.customer?.email)}">${esc(b.customer?.email)}</a>${b.customer?.phone ? `<br><a href="tel:${esc(b.customer.phone)}">${esc(b.customer.phone)}</a>` : ''}</p>
    ${b.notes ? `<h3>${esc(t('notes'))}</h3><p class="note">${esc(b.notes)}</p>` : ''}
    ${b.unit_label ? `<p class="muted">${esc(t('unit'))} : <strong>${esc(b.unit_label)}</strong></p>` : ''}
    ${detail ? `<details><summary>${esc(t('price_detail'))}</summary><ul class="price-list">${detail}</ul></details>` : ''}
    <div class="total-row"><span>${esc(t('total'))}</span><strong>${esc(money(b.total, b.currency))}</strong></div>
    ${open ? mailPreview(mailFor(b, 'ok')) : ''}
    ${open && !b.can_confirm ? `<p class="alert">${esc(t('no_unit'))}</p>` : ''}
    <div class="actions">
      ${open ? `<button class="btn ghost" data-act="decline">${esc(t('decline'))}</button>
                <button class="btn primary" data-act="confirm" ${b.can_confirm ? '' : 'disabled'}>${esc(t('accept'))}</button>` : ''}
      ${b.status === 'confirmed' ? `<button class="btn ghost danger" data-act="cancel">${esc(t('cancel_booking'))}</button>` : ''}
    </div>`, {
    onMount(el, close) {
      el.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', async () => {
        const action = btn.dataset.act;
        el.querySelectorAll('[data-act]').forEach(x => { x.disabled = true; });
        try {
          await call(`bookings/${b.id}/decision`, { method: 'POST', body: { action } });
          close();
          const kind = action === 'confirm' ? 'ok' : action === 'decline' ? 'no' : null;
          sheet(`<div class="done">${ICON.check}<h2>${esc(t(`done_${action}`))}</h2></div>${kind ? mailPreview(mailFor(b, kind)).replace('<details', '<details open') : ''}
                 <div class="actions"><button class="btn primary" data-dismiss>${esc(t('close'))}</button></div>`);
          onChange?.();
        } catch (e) {
          toast(errMsg(e), 'err');
          el.querySelectorAll('[data-act]').forEach(x => { x.disabled = false; });
        }
      }));
    },
  });
}

/* ======================================================================
   Calendrier
   ====================================================================== */
function calSegment() {
  return `<div class="segment">${[['rooms', t('seg_rooms')], ['spa', t('seg_spa')]].map(([m, l]) =>
    `<button class="${state.calMode === m ? 'on' : ''}" data-cal="${m}">${esc(l)}</button>`).join('')}</div>`;
}
function bindCalSegment(view) {
  view.querySelectorAll('[data-cal]').forEach(b => b.addEventListener('click', () => { state.calMode = b.dataset.cal; viewCalendar(view); }));
}

async function viewSpa(view) {
  const seq = ++viewSeq;
  const day = state.spaDay;
  view.innerHTML = `
    ${calSegment()}
    <div class="cal-nav">
      <button class="btn small ghost" data-move="-1" aria-label="${esc(t('prev'))}">‹</button>
      <button class="btn small ghost" data-move="0">${esc(t('today'))}</button>
      <strong>${esc(fmtDay(day, LOC(), { weekday: 'long', day: 'numeric', month: 'long' }))}</strong>
      <button class="btn small ghost" data-move="1" aria-label="${esc(t('next'))}">›</button>
    </div>
    <div id="cal" class="cal"><div class="skeleton tall"></div></div>`;
  bindCalSegment(view);
  view.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
    const m = Number(b.dataset.move);
    state.spaDay = m === 0 ? isoToday() : addDays(state.spaDay, m);
    viewSpa(view);
  }));
  let data;
  try { data = await call(`agenda?date=${day}`); if (stale(seq)) return; } catch (e) { if (stale(seq)) return; $('#cal', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; return; }
  const toMin = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const open = toMin(data.open), close = toMin(data.close), step = data.step;
  const cols = Math.ceil((close - open) / step);
  const head = `<div class="cal-row cal-head"><div class="cal-label"></div><div class="cal-grid spa" style="--days:${cols}">${Array.from({ length: cols }, (_, i) => {
    const m = open + i * step;
    return `<div class="cal-day" style="grid-column:${i + 1}">${m % 60 === 0 ? `${m / 60}h` : ''}</div>`;
  }).join('')}</div></div>`;
  const rows = data.units.map(u => {
    const cells = Array.from({ length: cols }, (_, i) => `<div class="cal-free idle" style="grid-column:${i + 1}"></div>`).join('');
    const bks = data.bookings.filter(b => b.unit_id === u.id).map(b => {
      const s = Math.max(0, Math.round((toMin(b.start_time) - open) / step));
      const e = Math.min(cols, Math.round((toMin(b.end_time) - open) / step));
      return `<button class="cal-bk confirmed" style="grid-column:${s + 1} / ${e + 1}" data-bk="${b.id}"><span>${esc(b.start_time)} · ${esc(b.name || '')}</span></button>`;
    }).join('');
    return `<div class="cal-row"><div class="cal-label">${esc(u.label.replace(/^Cabine\s+/, ''))}${u.capacity > 1 ? ' ×2' : ''}</div><div class="cal-grid spa" style="--days:${cols}">${cells}${bks}</div></div>`;
  }).join('');
  const cal = $('#cal', view);
  cal.innerHTML = data.bookings.length || data.units.length
    ? `<div class="cal-scroll">${head}${rows}</div>${data.bookings.length ? '' : `<p class="empty">${esc(t('no_spa'))}</p>`}`
    : `<p class="empty">${esc(t('no_spa'))}</p>`;
  cal.querySelectorAll('[data-bk]').forEach(btn => btn.addEventListener('click', () => {
    const b = data.bookings.find(x => x.id === btn.dataset.bk);
    const u = data.units.find(x => x.id === b.unit_id);
    sheet(`<p class="eyebrow">${esc(t('ref'))} ${esc(b.reference)}</p><h2>${esc(pick(b.item_name))}</h2>
      <p><strong>${esc(b.name || '')}</strong></p>
      <p>${esc(fmtDay(day))} · ${esc(b.start_time)}–${esc(b.end_time)} · ${esc(u?.label || '')}</p>
      <div class="total-row"><span>${esc(t('total'))}</span><strong>${esc(money(b.total || 0, state.overview?.tenant?.currency))}</strong></div>
      <div class="actions"><button class="btn primary" data-dismiss>${esc(t('close'))}</button></div>`);
  }));
}

async function viewCalendar(view) {
  if (state.calMode === 'spa') return viewSpa(view);
  const seq = ++viewSeq;
  const days = window.innerWidth >= 900 ? 21 : 14;
  const from = state.calFrom;
  view.innerHTML = `
    ${calSegment()}
    <div class="cal-nav">
      <button class="btn small ghost" data-move="-7" aria-label="${esc(t('prev'))}">‹</button>
      <button class="btn small ghost" data-move="0">${esc(t('today'))}</button>
      <strong>${esc(fmtDay(from, LOC(), { day: 'numeric', month: 'short' }))} – ${esc(fmtDay(addDays(from, days - 1), LOC(), { day: 'numeric', month: 'short' }))}</strong>
      <button class="btn small ghost" data-move="7" aria-label="${esc(t('next'))}">›</button>
    </div>
    <div class="legend"><span class="lg lg-c"></span>${esc(t('legend_confirmed'))}<span class="lg lg-b"></span>${esc(t('legend_blocked'))}<span class="lg lg-f"></span>${esc(t('legend_free'))}</div>
    <div id="cal" class="cal"><div class="skeleton tall"></div></div>`;
  bindCalSegment(view);
  view.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
    const m = Number(b.dataset.move);
    state.calFrom = m === 0 ? isoToday() : addDays(state.calFrom, m);
    viewCalendar(view);
  }));
  let data;
  try {
    data = await call(`calendar?from=${from}&days=${days}`);
    if (stale(seq)) return;
  } catch (e) {
    if (stale(seq)) return;
    $('#cal', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`;
    return;
  }
  const dayList = Array.from({ length: days }, (_, i) => addDays(from, i));
  const today = isoToday();
  const head = `<div class="cal-row cal-head"><div class="cal-label"></div><div class="cal-grid" style="--days:${days}">${dayList.map((d, i) =>
    `<div class="cal-day ${d === today ? 'today' : ''}" style="grid-column:${i + 1}"><small>${esc(fmtDay(d, LOC(), { weekday: 'narrow' }))}</small>${Number(d.slice(8))}</div>`).join('')}</div></div>`;
  let lastItem = null;
  const rows = data.units.map(u => {
    const groupHead = u.item_slug !== lastItem ? `<div class="cal-group">${esc(pick(u.item_name))}</div>` : '';
    lastItem = u.item_slug;
    const free = dayList.map((d, i) => `<button class="cal-free" style="grid-column:${i + 1}" data-unit="${u.id}" data-day="${d}" aria-label="${esc(t('block'))} ${esc(u.label)} ${esc(d)}"></button>`).join('');
    const bks = data.bookings.filter(b => b.unit_id === u.id).map(b => {
      const s = Math.max(0, diffDays(from, b.arrival));
      const e = Math.min(days, diffDays(from, b.departure));
      if (e <= s) return '';
      return `<button class="cal-bk ${b.status === 'blocked' ? 'blocked' : 'confirmed'}" style="grid-column:${s + 1} / ${e + 1}" data-bk="${b.id}">
        <span>${esc(b.status === 'blocked' ? (b.notes || t('blocked')) : b.name)}</span></button>`;
    }).join('');
    return `${groupHead}<div class="cal-row"><div class="cal-label">${esc(u.label)}</div><div class="cal-grid" style="--days:${days}">${free}${bks}</div></div>`;
  }).join('');
  const cal = $('#cal', view);
  cal.innerHTML = `<div class="cal-scroll">${head}${rows}</div>`;

  cal.querySelectorAll('.cal-free').forEach(btn => btn.addEventListener('click', () => {
    const u = data.units.find(x => x.id === btn.dataset.unit);
    blockSheet(u, btn.dataset.day, () => viewCalendar(view));
  }));
  cal.querySelectorAll('[data-bk]').forEach(btn => btn.addEventListener('click', () => {
    const b = data.bookings.find(x => x.id === btn.dataset.bk);
    const u = data.units.find(x => x.id === b.unit_id);
    if (b.status === 'blocked') {
      sheet(`<p class="eyebrow">${esc(pick(u.item_name))} · ${esc(u.label)}</p><h2>${esc(t('blocked'))}</h2>
        <p>${esc(fmtDay(b.arrival))} → ${esc(fmtDay(b.departure))}</p>${b.notes ? `<p class="note">${esc(b.notes)}</p>` : ''}
        <div class="actions"><button class="btn primary" data-unblock>${esc(t('unblock'))}</button></div>`, {
        onMount(el, close) {
          el.querySelector('[data-unblock]').addEventListener('click', async () => {
            try { await call(`blocks/${b.id}`, { method: 'DELETE' }); close(); viewCalendar(view); } catch (e) { toast(errMsg(e), 'err'); }
          });
        },
      });
    } else {
      sheet(`<p class="eyebrow">${esc(t('ref'))} ${esc(b.reference)}</p><h2>${esc(b.name || '')}</h2>
        <p>${esc(pick(u.item_name))} · ${esc(u.label)}</p>
        <p>${esc(fmtDay(b.arrival))} → ${esc(fmtDay(b.departure))} · ${esc(plural(diffDays(b.arrival, b.departure), t('night'), t('nights')))}${b.guests ? ` · ${esc(plural(b.guests, t('guest'), t('guests')))}` : ''}</p>
        <div class="actions"><button class="btn primary" data-dismiss>${esc(t('close'))}</button></div>`);
    }
  }));
}

function blockSheet(u, day, onDone) {
  sheet(`
    <p class="eyebrow">${esc(pick(u.item_name))} · ${esc(u.label)}</p>
    <h2>${esc(t('block_title'))}</h2>
    <form id="block-form" class="form">
      <div class="two"><label>${esc(t('from'))}<input type="date" name="from" value="${day}" required></label>
      <label>${esc(t('to'))}<input type="date" name="to" value="${addDays(day, 1)}" required></label></div>
      <label>${esc(t('reason'))}<input name="note" maxlength="200" placeholder="${esc(t('reason_ph'))}"></label>
      <div class="actions"><button class="btn primary" type="submit">${esc(t('block'))}</button></div>
    </form>`, {
    onMount(el, close) {
      el.querySelector('form').addEventListener('submit', async e => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(e.target).entries());
        try {
          await call('blocks', { method: 'POST', body: { unit_id: u.id, from: v.from, to: v.to, note: v.note || undefined } });
          close();
          onDone();
        } catch (ex) { toast(errMsg(ex), 'err'); }
      });
    },
  });
}

/* ======================================================================
   Chambres
   ====================================================================== */
async function viewRooms(view) {
  const seq = ++viewSeq;
  view.innerHTML = `<div class="segment">${[['room', t('seg_rooms')], ['service', t('seg_spa')]].map(([m, l]) =>
      `<button class="${state.catMode === m ? 'on' : ''}" data-cat="${m}">${esc(l)}</button>`).join('')}</div>
    <div id="rooms" class="list"><div class="skeleton tall"></div></div>`;
  view.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { state.catMode = b.dataset.cat; viewRooms(view); }));
  let items;
  try { items = await call('items'); if (stale(seq)) return; } catch (e) { if (stale(seq)) return; $('#rooms', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; return; }
  items = items.filter(i => i.kind === state.catMode);
  const cur = state.overview?.tenant?.currency || 'EUR';
  if (state.catMode === 'service') {
    $('#rooms', view).innerHTML = items.map(i => `
      <button class="card" data-id="${i.id}">
        <div class="row"><strong>${esc(pick(i.name))}</strong><span class="amount">${esc(money(i.price, cur))}</span></div>
        <div class="muted">${esc(pick(i.attributes?.group) || i.category || '')} · ${i.duration_min} min${i.capacity > 1 ? ' · duo' : ''}${i.active ? '' : ` · <span class="chip warn">${esc(t('active'))}: ✕</span>`}</div>
      </button>`).join('');
    view.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () =>
      roomSheet(items.find(i => i.id === el.dataset.id), () => viewRooms(view))));
    return;
  }
  $('#rooms', view).innerHTML = items.map(i => `
    <button class="card room" data-id="${i.id}">
      <img src="${esc(i.image)}" alt="" loading="lazy">
      <div>
        <strong>${esc(pick(i.name))}</strong>
        <div class="muted">${esc(money(i.price, cur))} / ${esc(t('night'))} · ${esc(plural(i.units, t('unit_one'), t('units_count')))}</div>
        <div class="chips">${i.featured ? `<span class="chip on">★</span>` : ''}${i.active ? '' : `<span class="chip warn">${esc(t('active'))}: ✕</span>`}${i.rates.length ? `<span class="chip">${esc(t('seasons'))} : ${i.rates.length}</span>` : ''}</div>
      </div>
    </button>`).join('');
  view.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () =>
    roomSheet(items.find(i => i.id === el.dataset.id), () => viewRooms(view))));
}

function roomSheet(item, onDone) {
  const ov = state.overview;
  const locales = ov?.tenant?.locales || ['es'];
  let editLang = locales.includes(lang) ? lang : locales[0];
  const gallery = [...new Set([...(item.images || []), ...(ov?.tenant?.gallery || [])])];
  const draft = { name: { ...item.name }, description: { ...item.description }, image: item.image };
  const cur = ov?.tenant?.currency || 'EUR';

  const service = item.kind === 'service';
  sheet(`
    <p class="eyebrow">${esc(pick(item.attributes?.group) || item.category || '')}${service ? ` · ${item.duration_min} min` : ''}</p>
    <h2>${esc(pick(item.name))}</h2>
    <form id="room-form" class="form">
      <label>${esc(service ? t('price') : t('price_night'))} (${esc(cur)})<input type="number" name="price" min="0" step="1" inputmode="decimal" value="${item.price}" required></label>
      <div class="segment small" role="tablist">${locales.map(l => `<button type="button" data-el="${l}" class="${l === editLang ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</div>
      <label>${esc(t('name'))}<input name="name" maxlength="80" required></label>
      <label>${esc(t('description'))}<textarea name="description" rows="5" maxlength="1200" required></textarea></label>
      <fieldset ${service ? 'hidden' : ''}><legend>${esc(t('photo'))}</legend><div class="gallery">${gallery.map(src => `
        <button type="button" class="thumb ${src === draft.image ? 'on' : ''}" data-img="${esc(src)}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join('')}</div></fieldset>
      <label class="switch" ${service ? 'hidden' : ''}><input type="checkbox" name="featured" ${item.featured ? 'checked' : ''}><span>${esc(t('featured'))}</span></label>
      <label class="switch"><input type="checkbox" name="active" ${item.active ? 'checked' : ''}><span>${esc(t('active'))}</span></label>
      <div class="actions"><a class="btn ghost" href="${service ? '/spa' : '/chambres'}" target="_blank" rel="noopener">${esc(t('view_site'))}</a>
        <button class="btn primary" type="submit">${esc(t('save'))}</button></div>
    </form>
    <div ${service ? 'hidden' : ''}><h3>${esc(t('seasons'))}</h3>
    <ul class="rates">${item.rates.map(r => `<li><span>${esc(r.label || '—')}<br><small class="muted">${esc(fmtDay(r.from))} → ${esc(fmtDay(r.to))}</small></span>
      <strong>${esc(money(r.price, cur))}</strong><button class="btn small ghost danger" data-rate="${r.id}">${esc(t('delete'))}</button></li>`).join('') || '<li class="muted">—</li>'}</ul>
    <form id="rate-form" class="form compact">
      <div class="two"><label>${esc(t('from'))}<input type="date" name="from" required></label><label>${esc(t('to'))}<input type="date" name="to" required></label></div>
      <div class="two"><label>${esc(t('label'))}<input name="label" maxlength="60"></label><label>${esc(t('price'))}<input type="number" name="price" min="0" step="1" required></label></div>
      <div class="actions"><button class="btn ghost" type="submit">${esc(t('add_season'))}</button></div>
    </form></div>`, {
    onMount(el, close) {
      const f = el.querySelector('#room-form');
      const syncFields = () => { f.name.value = draft.name[editLang] || ''; f.description.value = draft.description[editLang] || ''; };
      syncFields();
      f.name.addEventListener('input', () => { draft.name[editLang] = f.name.value; });
      f.description.addEventListener('input', () => { draft.description[editLang] = f.description.value; });
      el.querySelectorAll('[data-el]').forEach(b => b.addEventListener('click', () => {
        editLang = b.dataset.el;
        el.querySelectorAll('[data-el]').forEach(x => x.classList.toggle('on', x === b));
        syncFields();
      }));
      el.querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => {
        draft.image = b.dataset.img;
        el.querySelectorAll('[data-img]').forEach(x => x.classList.toggle('on', x === b));
      }));
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const btn = f.querySelector('[type="submit"]');
        btn.disabled = true; btn.textContent = t('saving');
        const patch = { price: Number(f.price.value), active: f.active.checked };
        if (!service) patch.featured = f.featured.checked;
        const changed = obj => Object.fromEntries(locales.filter(l => obj.draft[l] && obj.draft[l] !== obj.orig[l]).map(l => [l, obj.draft[l]]));
        const name = changed({ draft: draft.name, orig: item.name });
        const description = changed({ draft: draft.description, orig: item.description });
        if (Object.keys(name).length) patch.name = name;
        if (Object.keys(description).length) patch.description = description;
        if (draft.image !== item.image) patch.image = draft.image;
        try {
          await call(`items/${item.id}`, { method: 'PATCH', body: patch });
          toast(t('saved'));
          close();
          onDone();
        } catch (ex) {
          toast(errMsg(ex), 'err');
          btn.disabled = false; btn.textContent = t('save');
        }
      });
      el.querySelectorAll('[data-rate]').forEach(b => b.addEventListener('click', async () => {
        try { await call(`rates/${b.dataset.rate}`, { method: 'DELETE' }); close(); onDone(); } catch (ex) { toast(errMsg(ex), 'err'); }
      }));
      el.querySelector('#rate-form').addEventListener('submit', async e => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(e.target).entries());
        try {
          await call(`items/${item.id}/rates`, { method: 'POST', body: { from: v.from, to: v.to, price: Number(v.price), label: v.label || undefined } });
          toast(t('saved'));
          close();
          onDone();
        } catch (ex) { toast(errMsg(ex), 'err'); }
      });
    },
  });
}

/* ======================================================================
   Messages
   ====================================================================== */
async function viewMessages(view) {
  const seq = ++viewSeq;
  view.innerHTML = `<div id="leads" class="list"><div class="skeleton"></div></div>`;
  let rows;
  try { rows = await call('leads'); if (stale(seq)) return; } catch (e) { if (stale(seq)) return; $('#leads', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; return; }
  const list = $('#leads', view);
  if (!rows.length) { list.innerHTML = `<p class="empty">${esc(t('empty_messages'))}</p>`; return; }
  list.innerHTML = rows.map(l => `
    <button class="card lead ${l.status}" data-id="${l.id}">
      <div class="row"><strong>${esc(t(`k_${l.kind}`))}</strong><span class="status ${l.status === 'new' ? 'st-pending' : 'st-confirmed'}">${esc(t(l.status === 'new' ? 'new' : 'handled'))}</span></div>
      <div>${esc(l.customer?.name)}</div>
      ${l.payload?.message ? `<div class="muted clamp">${esc(l.payload.message)}</div>` : ''}
      <div class="muted tiny">${esc(timeAgo(l.created_at))}</div>
    </button>`).join('');
  const open = l => {
    const fields = Object.entries(l.payload || {}).filter(([k]) => k !== 'message')
      .map(([k, v]) => `<li><span>${esc(k.replace(/_/g, ' '))}</span><strong>${esc(v)}</strong></li>`).join('');
    sheet(`
      <p class="eyebrow">${esc(t('ref'))} ${esc(l.reference)}</p>
      <h2>${esc(t(`k_${l.kind}`))}</h2>
      <p><strong>${esc(l.customer?.name)}</strong><br><a href="mailto:${esc(l.customer?.email)}">${esc(l.customer?.email)}</a>
        ${l.customer?.phone ? `<br><a href="tel:${esc(l.customer.phone)}">${esc(l.customer.phone)}</a>` : ''}</p>
      ${fields ? `<ul class="price-list">${fields}</ul>` : ''}
      ${l.payload?.message ? `<p class="note">${esc(l.payload.message)}</p>` : ''}
      <div class="actions">
        <button class="btn ghost" data-status="archived">${esc(t('archive'))}</button>
        ${l.status === 'new' ? `<button class="btn primary" data-status="handled">${esc(t('mark_handled'))}</button>` : ''}
      </div>`, {
      onMount(el, close) {
        el.querySelectorAll('[data-status]').forEach(b => b.addEventListener('click', async () => {
          try {
            await call(`leads/${l.id}`, { method: 'POST', body: { status: b.dataset.status } });
            close();
            await loadOverview();
            render();
          } catch (ex) { toast(errMsg(ex), 'err'); }
        }));
      },
    });
  };
  list.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () => open(rows.find(r => r.id === el.dataset.id))));
  if (state.param) {
    const l = rows.find(r => r.id === state.param);
    history.replaceState(null, '', `${ADMIN_PATH}#/mensajes`);
    if (l) open(l);
  }
}

/* ======================================================================
   Réglages
   ====================================================================== */
function viewSettings(view) {
  ++viewSeq;
  const ps = pushState();
  const until = session.expires ? new Date(session.expires).toLocaleString(LOC(), { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  view.innerHTML = `
    <section class="panel">
      <h3>${ICON.bell} ${esc(t('tab_settings'))} · Push</h3>
      ${ps === 'on' ? `<p>${esc(t('notif_on'))}</p><button class="btn ghost" data-test>${esc(t('notif_test'))}</button>`
        : isIOS && !isStandalone() ? `<p>${esc(t('notif_ios'))}</p>`
        : ps === 'denied' ? `<p>${esc(t('notif_denied'))}</p>`
        : ps === 'unsupported' ? `<p>${esc(t('notif_unsupported'))}</p>`
        : `<button class="btn primary" data-enable-push>${esc(t('notif_enable'))}</button>`}
      ${deferredInstall && !isStandalone() ? `<button class="btn ghost" data-install>${esc(t('install'))}</button>` : ''}
    </section>
    <section class="panel">
      <h3>${esc(t('language'))}</h3>
      <div class="lang-row">${langButtons()}</div>
    </section>
    <section class="panel">
      <h3>${esc(t('session_info'))}</h3>
      <p>${esc(t('access_until'))} <strong>${esc(until)}</strong></p>
      <button class="btn ghost danger" data-logout>${esc(t('logout'))}</button>
    </section>
    ${state.overview?.tenant?.is_demo ? `<section class="panel demo"><h3>${esc(t('demo_title'))}</h3><p>${esc(t('demo_text'))}</p>
      <p class="tiny muted">Site : <a href="/" target="_blank" rel="noopener">maison-eclat</a> · <a href="https://neuraweb.fr" target="_blank" rel="noopener">neuraweb.fr</a></p></section>` : ''}`;
  bindLang(view);
  view.querySelector('[data-enable-push]')?.addEventListener('click', enablePush);
  view.querySelector('[data-install]')?.addEventListener('click', async () => { deferredInstall.prompt(); deferredInstall = null; render(); });
  view.querySelector('[data-test]')?.addEventListener('click', async () => {
    try { const r = await call('push-test', { method: 'POST' }); toast(r.sent ? t('notif_test_sent') : t('error'), r.sent ? 'ok' : 'err'); } catch (e) { toast(errMsg(e), 'err'); }
  });
  view.querySelector('[data-logout]').addEventListener('click', async () => {
    try { const reg = await navigator.serviceWorker?.getRegistration('/admin/'); const sub = await reg?.pushManager.getSubscription(); await sub?.unsubscribe(); } catch { /* rien */ }
    try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* rien */ }
    await fetch('/admin/logout', { method: 'POST', headers: { 'X-Admin': '1' }, credentials: 'same-origin' }).catch(() => {});
    location.replace('/admin/');
  });
}

/* ======================================================================
   Notifications push et installation
   ====================================================================== */
let swReg = null;
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (state.route === 'ajustes') render(); });

function pushState() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  if (Notification.permission === 'granted' && state.overview?.counts?.push_devices > 0) return 'on';
  return 'off';
}

const b64ToBytes = s => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
};

async function enablePush() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast(t('notif_denied'), 'err'); render(); return; }
    swReg ??= await navigator.serviceWorker.ready;
    const key = state.overview?.vapid_public_key;
    let sub = await swReg.pushManager.getSubscription();
    if (!sub) sub = await swReg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) });
    const json = sub.toJSON();
    await call('push', { method: 'POST', body: { endpoint: json.endpoint, keys: json.keys, locale: lang } });
    await loadOverview();
    toast(t('notif_on'));
    render();
  } catch (e) {
    toast(e instanceof ApiError ? errMsg(e) : t('notif_unsupported'), 'err');
  }
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/admin/sw.js', { scope: '/admin/' }).then(r => { swReg = r; }).catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data?.type === 'refresh') loadOverview().then(render);
    if (e.data?.type === 'navigate') { location.href = e.data.url; }
  });
}

/* ======================================================================
   Icônes (inline, aucun appel externe)
   ====================================================================== */
const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  inbox: svg('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>'),
  calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  bed: svg('<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  share: svg('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>'),
  check: svg('<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>'),
};

/* ======================================================================
   Démarrage
   ====================================================================== */
window.addEventListener('hashchange', () => render());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !document.querySelector('.sheet-wrap')) loadOverview().then(render);
});
setInterval(async () => {
  if (document.visibilityState !== 'visible' || document.querySelector('.sheet-wrap')) return;
  const before = JSON.stringify(state.overview?.counts);
  await loadOverview();
  if (JSON.stringify(state.overview?.counts) !== before) render();
}, 45000);

(async () => {
  await loadOverview();
  render();
})();
