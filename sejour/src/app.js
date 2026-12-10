// « Mi estancia » : application des clients de l'hôtel pendant leur séjour.
// Servie par le Worker uniquement avec un lien de séjour valide (cookie HttpOnly).
import './app.css';

/* ======================================================================
   Langue
   ====================================================================== */
const D = {
  es: {
    hello: 'Bienvenido', helloName: 'Bienvenido, {name}', room: 'Su habitación', checkout: 'Salida', checkin: 'Llegada',
    tab_home: 'Inicio', tab_services: 'Servicios', tab_guide: 'Guía', tab_chat: 'Recepción', tab_stay: 'Mi estancia',
    wifi: 'Wi-Fi', network: 'Red', password: 'Contraseña', copy: 'Copiar', copied: 'Copiado',
    dnd: 'No molestar', dnd_on: 'Activado: no entraremos en su habitación.', dnd_off: 'Desactivado',
    quick: 'Acceso rápido', q_breakfast: 'Desayuno', q_clean: 'Limpieza', q_amenities: 'Toallas y más', q_chat: 'Escribir a recepción',
    q_spa: 'Spa', q_extend: 'Prolongar', q_late: 'Salida tardía', q_taxi: 'Taxi',
    g_dining: 'En la habitación', g_room: 'Habitación', g_laundry: 'Lavandería', g_rental: 'Alquiler', g_transfer: 'Traslados', g_stay: 'Estancia', g_spa: 'Spa',
    free: 'Incluido', per_person: '/ persona', per_item: '/ prenda', per_day: '/ día', per_unit: '',
    qty_person: 'Personas', qty_item: 'Prendas', qty_day: 'Días', qty_unit: 'Cantidad',
    when: '¿Cuándo?', asap: 'Lo antes posible', other_time: 'Otra hora', note: 'Comentario (opcional)', note_ph: 'Alergias, preferencias…',
    options: '¿Qué necesita?', opt_pillows: 'Almohadas', opt_towels: 'Toallas', opt_toiletries: 'Artículos de aseo', opt_blanket: 'Manta', opt_iron: 'Plancha',
    total: 'Total', send: 'Enviar el pedido', sending: 'Enviando…', sent: 'Pedido enviado. Recepción le confirma enseguida.',
    my_requests: 'Mis pedidos', none_requests: 'Todavía no ha hecho ningún pedido.', cancel: 'Anular',
    st_new: 'Enviado', st_accepted: 'Confirmado', st_done: 'Hecho', st_declined: 'No disponible', st_cancelled: 'Anulado',
    extend_title: 'Prolongar su estancia', extend_lead: 'Quédese más tiempo con un {pct} % de descuento sobre la tarifa del día.',
    nights: 'noches', night: 'noche', check: 'Ver el precio', instead: 'en lugar de', not_available: 'Su habitación ya está reservada para esas fechas. Escriba a recepción: buscaremos una solución.',
    request_ext: 'Solicitar la prolongación', ext_sent: 'Solicitud enviada. Recepción la confirma en unos minutos.',
    late_title: 'Salida tardía', late_lead: 'Disfrute de su habitación hasta las {until}.',
    feedback_title: '¿Todo va bien?', feedback_lead: 'Su opinión nos ayuda a mejorar su estancia ahora mismo.', feedback_text: '¿Algo que debamos saber?',
    feedback_thanks: '¡Gracias!', feedback_sorry: 'Lo sentimos. Recepción ya está avisada y se pondrá en contacto con usted.',
    review_cta: 'Compartir su opinión en Google', send_feedback: 'Enviar',
    guide_all: 'Todo', emergency: 'Urgencias', directions: 'Cómo llegar', call: 'Llamar', recommended: 'Recomendado',
    cat_restaurant: 'Restaurantes', cat_cafe: 'Cafés', cat_shop: 'Tiendas', cat_market: 'Supermercados', cat_pharmacy: 'Farmacias', cat_doctor: 'Médicos',
    cat_hospital: 'Hospitales', cat_atm: 'Cajeros', cat_transport: 'Transporte', cat_sight: 'Visitas', cat_beach: 'Playas', cat_emergency: 'Urgencias',
    chat_ph: 'Escriba su mensaje…', chat_send: 'Enviar', chat_empty: 'Escríbanos: le respondemos en persona.', reception: 'Recepción', you: 'Usted',
    hours: 'Recepción', notif: 'Notificaciones', notif_enable: 'Recibir los avisos de recepción', notif_on: 'Avisos activados en este teléfono.',
    notif_ios: 'En iPhone: Compartir → «Añadir a pantalla de inicio», y abra «Mi estancia» desde el icono para recibir los avisos.',
    notif_denied: 'Las notificaciones están bloqueadas en este teléfono.',
    notif_denied_android: 'Android: abra esta página en su navegador → menú ⋮ (o el icono a la izquierda de la dirección) → Permisos → Notificaciones → activar «Mostrar notificaciones». Luego vuelva aquí y pulse el botón.',
    notif_denied_ios: 'iPhone: Ajustes → Notificaciones → Mi estancia → Permitir notificaciones.',
    notif_retry: 'Ya está, volver a intentar',
    install_hint: 'Añada «Mi estancia» a su pantalla de inicio para tenerla siempre a mano.',
    language: 'Idioma', spa_title: 'Reservar en el spa', treatment: 'Tratamiento', day: 'Día', today: 'Hoy', tomorrow: 'Mañana', time: 'Horario',
    no_slots: 'No queda horario libre ese día.', book: 'Reservar', booked: 'Tratamiento reservado. Le esperamos 15 min antes.',
    demo: 'Demo NeuraWeb · los datos se borran en 1 h', error: 'No se pudo enviar. Inténtelo de nuevo.', offline: 'Sin conexión.',
    rate_limited: 'Demasiadas solicitudes. Inténtelo en unos minutos.', summary: 'Extras de su estancia', contact: 'Contacto',
  },
  fr: {
    hello: 'Bienvenue', helloName: 'Bienvenue, {name}', room: 'Votre chambre', checkout: 'Départ', checkin: 'Arrivée',
    tab_home: 'Accueil', tab_services: 'Services', tab_guide: 'Guide', tab_chat: 'Réception', tab_stay: 'Mon séjour',
    wifi: 'Wi-Fi', network: 'Réseau', password: 'Mot de passe', copy: 'Copier', copied: 'Copié',
    dnd: 'Ne pas déranger', dnd_on: 'Activé : nous n’entrerons pas dans votre chambre.', dnd_off: 'Désactivé',
    quick: 'Accès rapide', q_breakfast: 'Petit-déjeuner', q_clean: 'Ménage', q_amenities: 'Serviettes et plus', q_chat: 'Écrire à la réception',
    q_spa: 'Spa', q_extend: 'Prolonger', q_late: 'Départ tardif', q_taxi: 'Taxi',
    g_dining: 'En chambre', g_room: 'Chambre', g_laundry: 'Blanchisserie', g_rental: 'Location', g_transfer: 'Transferts', g_stay: 'Séjour', g_spa: 'Spa',
    free: 'Offert', per_person: '/ pers.', per_item: '/ pièce', per_day: '/ jour', per_unit: '',
    qty_person: 'Personnes', qty_item: 'Pièces', qty_day: 'Jours', qty_unit: 'Quantité',
    when: 'Quand ?', asap: 'Dès que possible', other_time: 'Autre heure', note: 'Commentaire (facultatif)', note_ph: 'Allergies, préférences…',
    options: 'De quoi avez-vous besoin ?', opt_pillows: 'Oreillers', opt_towels: 'Serviettes', opt_toiletries: 'Produits d’accueil', opt_blanket: 'Couverture', opt_iron: 'Fer à repasser',
    total: 'Total', send: 'Envoyer la demande', sending: 'Envoi…', sent: 'Demande envoyée. La réception vous confirme tout de suite.',
    my_requests: 'Mes demandes', none_requests: 'Aucune demande pour l’instant.', cancel: 'Annuler',
    st_new: 'Envoyée', st_accepted: 'Confirmée', st_done: 'Faite', st_declined: 'Indisponible', st_cancelled: 'Annulée',
    extend_title: 'Prolonger votre séjour', extend_lead: 'Restez plus longtemps avec {pct} % de réduction sur le tarif du jour.',
    nights: 'nuits', night: 'nuit', check: 'Voir le prix', instead: 'au lieu de', not_available: 'Votre chambre est déjà réservée à ces dates. Écrivez à la réception : nous trouverons une solution.',
    request_ext: 'Demander la prolongation', ext_sent: 'Demande envoyée. La réception la confirme dans quelques minutes.',
    late_title: 'Départ tardif', late_lead: 'Profitez de votre chambre jusqu’à {until}.',
    feedback_title: 'Tout se passe bien ?', feedback_lead: 'Votre avis nous aide à améliorer votre séjour dès maintenant.', feedback_text: 'Quelque chose à nous signaler ?',
    feedback_thanks: 'Merci !', feedback_sorry: 'Nous sommes désolés. La réception est prévenue et revient vers vous.',
    review_cta: 'Partager votre avis sur Google', send_feedback: 'Envoyer',
    guide_all: 'Tout', emergency: 'Urgences', directions: 'Itinéraire', call: 'Appeler', recommended: 'Recommandé',
    cat_restaurant: 'Restaurants', cat_cafe: 'Cafés', cat_shop: 'Boutiques', cat_market: 'Supérettes', cat_pharmacy: 'Pharmacies', cat_doctor: 'Médecins',
    cat_hospital: 'Hôpitaux', cat_atm: 'Distributeurs', cat_transport: 'Transports', cat_sight: 'À voir', cat_beach: 'Plages', cat_emergency: 'Urgences',
    chat_ph: 'Votre message…', chat_send: 'Envoyer', chat_empty: 'Écrivez-nous : une personne vous répond.', reception: 'Réception', you: 'Vous',
    hours: 'Réception', notif: 'Notifications', notif_enable: 'Recevoir les messages de la réception', notif_on: 'Notifications activées sur ce téléphone.',
    notif_ios: 'Sur iPhone : Partager → « Sur l’écran d’accueil », puis ouvrez « Mi estancia » depuis l’icône pour recevoir les notifications.',
    notif_denied: 'Les notifications sont bloquées sur ce téléphone.',
    notif_denied_android: 'Android : ouvrez cette page dans votre navigateur → menu ⋮ (ou l’icône à gauche de l’adresse) → Autorisations → Notifications → activez « Afficher les notifications ». Revenez ensuite ici et touchez le bouton.',
    notif_denied_ios: 'iPhone : Réglages → Notifications → Mi estancia → Autoriser les notifications.',
    notif_retry: 'C’est fait, réessayer',
    install_hint: 'Ajoutez « Mi estancia » à votre écran d’accueil pour l’avoir toujours sous la main.',
    language: 'Langue', spa_title: 'Réserver au spa', treatment: 'Soin', day: 'Jour', today: 'Aujourd’hui', tomorrow: 'Demain', time: 'Horaire',
    no_slots: 'Plus d’horaire libre ce jour-là.', book: 'Réserver', booked: 'Soin réservé. Nous vous attendons 15 min avant.',
    demo: 'Démo NeuraWeb · données effacées sous 1 h', error: 'Envoi impossible. Réessayez.', offline: 'Hors connexion.',
    rate_limited: 'Trop de demandes. Réessayez dans quelques minutes.', summary: 'Extras de votre séjour', contact: 'Contact',
  },
  en: {
    hello: 'Welcome', helloName: 'Welcome, {name}', room: 'Your room', checkout: 'Check-out', checkin: 'Check-in',
    tab_home: 'Home', tab_services: 'Services', tab_guide: 'Guide', tab_chat: 'Reception', tab_stay: 'My stay',
    wifi: 'Wi-Fi', network: 'Network', password: 'Password', copy: 'Copy', copied: 'Copied',
    dnd: 'Do not disturb', dnd_on: 'On: we won’t enter your room.', dnd_off: 'Off',
    quick: 'Quick access', q_breakfast: 'Breakfast', q_clean: 'Cleaning', q_amenities: 'Towels and more', q_chat: 'Message reception',
    q_spa: 'Spa', q_extend: 'Extend', q_late: 'Late check-out', q_taxi: 'Taxi',
    g_dining: 'In-room dining', g_room: 'Room', g_laundry: 'Laundry', g_rental: 'Rentals', g_transfer: 'Transfers', g_stay: 'Your stay', g_spa: 'Spa',
    free: 'Complimentary', per_person: '/ person', per_item: '/ item', per_day: '/ day', per_unit: '',
    qty_person: 'People', qty_item: 'Items', qty_day: 'Days', qty_unit: 'Quantity',
    when: 'When?', asap: 'As soon as possible', other_time: 'Other time', note: 'Comment (optional)', note_ph: 'Allergies, preferences…',
    options: 'What do you need?', opt_pillows: 'Pillows', opt_towels: 'Towels', opt_toiletries: 'Toiletries', opt_blanket: 'Blanket', opt_iron: 'Iron',
    total: 'Total', send: 'Send request', sending: 'Sending…', sent: 'Request sent. Reception will confirm right away.',
    my_requests: 'My requests', none_requests: 'No requests yet.', cancel: 'Cancel',
    st_new: 'Sent', st_accepted: 'Confirmed', st_done: 'Done', st_declined: 'Unavailable', st_cancelled: 'Cancelled',
    extend_title: 'Extend your stay', extend_lead: 'Stay longer with {pct}% off today’s rate.',
    nights: 'nights', night: 'night', check: 'See the price', instead: 'instead of', not_available: 'Your room is already booked on those dates. Message reception and we’ll find a solution.',
    request_ext: 'Request the extension', ext_sent: 'Request sent. Reception will confirm within minutes.',
    late_title: 'Late check-out', late_lead: 'Enjoy your room until {until}.',
    feedback_title: 'Is everything all right?', feedback_lead: 'Your feedback helps us improve your stay right now.', feedback_text: 'Anything we should know?',
    feedback_thanks: 'Thank you!', feedback_sorry: 'We’re sorry. Reception has been alerted and will contact you.',
    review_cta: 'Share your review on Google', send_feedback: 'Send',
    guide_all: 'All', emergency: 'Emergency', directions: 'Directions', call: 'Call', recommended: 'Recommended',
    cat_restaurant: 'Restaurants', cat_cafe: 'Cafés', cat_shop: 'Shops', cat_market: 'Groceries', cat_pharmacy: 'Pharmacies', cat_doctor: 'Doctors',
    cat_hospital: 'Hospitals', cat_atm: 'ATMs', cat_transport: 'Transport', cat_sight: 'Sights', cat_beach: 'Beaches', cat_emergency: 'Emergency',
    chat_ph: 'Your message…', chat_send: 'Send', chat_empty: 'Write to us: a real person will reply.', reception: 'Reception', you: 'You',
    hours: 'Reception', notif: 'Notifications', notif_enable: 'Get messages from reception', notif_on: 'Notifications are on for this phone.',
    notif_ios: 'On iPhone: Share → “Add to Home Screen”, then open “Mi estancia” from the icon to get notifications.',
    notif_denied: 'Notifications are blocked on this phone.',
    notif_denied_android: 'Android: open this page in your browser → ⋮ menu (or the icon left of the address) → Permissions → Notifications → turn on “Show notifications”. Then come back here and tap the button.',
    notif_denied_ios: 'iPhone: Settings → Notifications → Mi estancia → Allow Notifications.',
    notif_retry: 'Done, try again',
    install_hint: 'Add “Mi estancia” to your home screen to keep it at hand.',
    language: 'Language', spa_title: 'Book at the spa', treatment: 'Treatment', day: 'Day', today: 'Today', tomorrow: 'Tomorrow', time: 'Time',
    no_slots: 'No free time left that day.', book: 'Book', booked: 'Treatment booked. Please arrive 15 min early.',
    demo: 'NeuraWeb demo · data erased within 1 h', error: 'Could not send. Please try again.', offline: 'Offline.',
    rate_limited: 'Too many requests. Please try again in a few minutes.', summary: 'Extras during your stay', contact: 'Contact',
  },
  vi: {
    hello: "Chào mừng",
    helloName: "Chào mừng, {name}",
    room: "Phòng của Quý khách",
    checkout: "Trả phòng",
    checkin: "Nhận phòng",
    tab_home: "Trang chính",
    tab_services: "Dịch vụ",
    tab_guide: "Cẩm nang",
    tab_chat: "Lễ tân",
    tab_stay: "Kỳ lưu trú",
    wifi: "Wi-Fi",
    network: "Mạng",
    password: "Mật khẩu",
    copy: "Sao chép",
    copied: "Đã sao chép",
    dnd: "Không làm phiền",
    dnd_on: "Đã bật: chúng tôi sẽ không vào phòng của Quý khách.",
    dnd_off: "Đã tắt",
    quick: "Truy cập nhanh",
    q_breakfast: "Bữa sáng",
    q_clean: "Dọn phòng",
    q_amenities: "Khăn và vật dụng",
    q_chat: "Nhắn lễ tân",
    q_spa: "Spa",
    q_extend: "Gia hạn",
    q_late: "Trả phòng muộn",
    q_taxi: "Taxi",
    g_dining: "Phục vụ tại phòng",
    g_room: "Phòng",
    g_laundry: "Giặt ủi",
    g_rental: "Cho thuê",
    g_transfer: "Đưa đón",
    g_stay: "Kỳ lưu trú",
    g_spa: "Spa",
    free: "Miễn phí",
    per_person: "/ người",
    per_item: "/ món",
    per_day: "/ ngày",
    per_unit: "",
    qty_person: "Số người",
    qty_item: "Số món",
    qty_day: "Số ngày",
    qty_unit: "Số lượng",
    when: "Khi nào?",
    asap: "Càng sớm càng tốt",
    other_time: "Giờ khác",
    note: "Ghi chú (không bắt buộc)",
    note_ph: "Dị ứng, sở thích…",
    options: "Quý khách cần gì?",
    opt_pillows: "Gối",
    opt_towels: "Khăn tắm",
    opt_toiletries: "Đồ dùng vệ sinh",
    opt_blanket: "Chăn",
    opt_iron: "Bàn là",
    total: "Tổng",
    send: "Gửi yêu cầu",
    sending: "Đang gửi…",
    sent: "Đã gửi yêu cầu. Lễ tân sẽ xác nhận ngay.",
    my_requests: "Yêu cầu của tôi",
    none_requests: "Quý khách chưa có yêu cầu nào.",
    cancel: "Hủy",
    st_new: "Đã gửi",
    st_accepted: "Đã xác nhận",
    st_done: "Hoàn tất",
    st_declined: "Không khả dụng",
    st_cancelled: "Đã hủy",
    extend_title: "Gia hạn kỳ lưu trú",
    extend_lead: "Ở lại lâu hơn với ưu đãi giảm {pct} % trên giá trong ngày.",
    nights: "đêm",
    night: "đêm",
    check: "Xem giá",
    instead: "thay vì",
    not_available: "Phòng của Quý khách đã được đặt vào những ngày này. Hãy nhắn lễ tân: chúng tôi sẽ tìm giải pháp.",
    request_ext: "Yêu cầu gia hạn",
    ext_sent: "Đã gửi yêu cầu. Lễ tân sẽ xác nhận trong vài phút.",
    late_title: "Trả phòng muộn",
    late_lead: "Tận hưởng phòng đến {until}.",
    feedback_title: "Mọi thứ ổn chứ?",
    feedback_lead: "Ý kiến của Quý khách giúp chúng tôi cải thiện kỳ lưu trú ngay bây giờ.",
    feedback_text: "Có điều gì chúng tôi nên biết?",
    feedback_thanks: "Xin cảm ơn!",
    feedback_sorry: "Chúng tôi rất tiếc. Lễ tân đã được báo và sẽ liên hệ với Quý khách.",
    review_cta: "Chia sẻ đánh giá trên Google",
    send_feedback: "Gửi",
    guide_all: "Tất cả",
    emergency: "Khẩn cấp",
    directions: "Chỉ đường",
    call: "Gọi",
    recommended: "Gợi ý",
    cat_restaurant: "Nhà hàng",
    cat_cafe: "Quán cà phê",
    cat_shop: "Cửa hàng",
    cat_market: "Siêu thị",
    cat_pharmacy: "Nhà thuốc",
    cat_doctor: "Bác sĩ",
    cat_hospital: "Bệnh viện",
    cat_atm: "ATM",
    cat_transport: "Giao thông",
    cat_sight: "Tham quan",
    cat_beach: "Bãi biển",
    cat_emergency: "Khẩn cấp",
    chat_ph: "Nhập tin nhắn…",
    chat_send: "Gửi",
    chat_empty: "Hãy nhắn cho chúng tôi: nhân viên sẽ trả lời trực tiếp.",
    reception: "Lễ tân",
    you: "Quý khách",
    hours: "Lễ tân",
    notif: "Thông báo",
    notif_enable: "Nhận tin từ lễ tân",
    notif_on: "Đã bật thông báo trên điện thoại này.",
    notif_ios: "Trên iPhone: Chia sẻ → «Thêm vào Màn hình chính», rồi mở «Mi estancia» từ biểu tượng để nhận thông báo.",
    notif_denied: "Thông báo đang bị chặn trên điện thoại này.",
    notif_denied_android: "Android: mở trang này trong trình duyệt → menu ⋮ (hoặc biểu tượng bên trái địa chỉ) → Quyền → Thông báo → bật «Hiển thị thông báo». Sau đó quay lại đây và nhấn nút.",
    notif_denied_ios: "iPhone: Cài đặt → Thông báo → Mi estancia → Cho phép thông báo.",
    notif_retry: "Xong, thử lại",
    install_hint: "Thêm «Mi estancia» vào màn hình chính để luôn tiện sử dụng.",
    language: "Ngôn ngữ",
    spa_title: "Đặt lịch spa",
    treatment: "Liệu trình",
    day: "Ngày",
    today: "Hôm nay",
    tomorrow: "Ngày mai",
    time: "Giờ",
    no_slots: "Không còn giờ trống trong ngày này.",
    book: "Đặt lịch",
    booked: "Đã đặt liệu trình. Xin mời đến trước 15 phút.",
    demo: "Demo NeuraWeb · dữ liệu bị xóa sau 1 giờ",
    error: "Không gửi được. Vui lòng thử lại.",
    offline: "Mất kết nối.",
    rate_limited: "Quá nhiều yêu cầu. Vui lòng thử lại sau vài phút.",
    summary: "Dịch vụ thêm trong kỳ lưu trú",
    contact: "Liên hệ",
  },
};
const LANGS = ['es', 'fr', 'en', 'vi'];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* rien */ } },
};
let lang = new URLSearchParams(location.search).get('lang');
if (LANGS.includes(lang)) store.set('me-stay-lang', lang);
lang = store.get('me-stay-lang');
if (!LANGS.includes(lang)) lang = LANGS.find(l => (navigator.language || '').startsWith(l)) || 'es';
if (location.search) history.replaceState(null, '', `/sejour/${location.hash}`);
const t = (k, vars = {}) => String(D[lang][k] ?? D.es[k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
const LOC = () => ({ es: 'es-ES', fr: 'fr-FR', en: 'en-GB', vi: 'vi-VN' }[lang]);
document.documentElement.lang = lang;

/* ======================================================================
   Utilitaires
   ====================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n, cur) => new Intl.NumberFormat(LOC(), { style: 'currency', currency: cur || 'EUR', maximumFractionDigits: 0 }).format(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => cap(new Date(iso).toLocaleDateString(LOC(), o));
const fmtTime = iso => new Date(iso).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
const isoDay = n => { const d = new Date(Date.now() + n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

class ApiError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/sejour/api/${path}`, {
      method, credentials: 'same-origin',
      headers: { 'X-Guest': '1', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new ApiError('offline', 0); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { location.replace('/sejour/'); throw new ApiError('guest', 401); }
  if (!res.ok) throw new ApiError(data.error || 'server', res.status);
  return data;
}
const errText = e => (e?.code === 'rate_limited' ? t('rate_limited') : e?.code === 'offline' ? t('offline') : e?.code === 'not_available' ? t('not_available') : t('error'));

function toast(msg, kind = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3000);
}

function sheet(html, onMount) {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button class="sheet-x" aria-label="×">×</button>${html}</div>`;
  document.body.append(w);
  document.body.classList.add('lock');
  requestAnimationFrame(() => w.classList.add('open'));
  const close = () => { w.classList.remove('open'); document.body.classList.remove('lock'); setTimeout(() => w.remove(), 250); };
  w.addEventListener('click', e => { if (e.target === w || e.target.closest('.sheet-x') || e.target.closest('[data-close]')) close(); });
  onMount?.(w.querySelector('.sheet'), close);
  return close;
}

/* ======================================================================
   Icônes
   ====================================================================== */
const sv = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: sv('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>'),
  bell: sv('<path d="M5 18h14l-1.5-2V11a5.5 5.5 0 0 0-11 0v5z"/><path d="M10 21h4"/><path d="M12 3v2"/>'),
  map: sv('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
  chat: sv('<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20.5l1.3-4.6A8 8 0 1 1 21 12z"/>'),
  key: sv('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>'),
  wifi: sv('<path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.4a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>'),
  coffee: sv('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>'),
  plate: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>'),
  glass: sv('<path d="M8 3h8l-1 7a3 3 0 0 1-6 0z"/><path d="M12 13v8M8.5 21h7"/>'),
  broom: sv('<path d="m14 4 6 6M4 20l7-7M9.5 11.5l3 3-4 5.5-5-1z"/>'),
  pillow: sv('<path d="M4 8c3-3 13-3 16 0 1.5 3 1.5 5 0 8-3 3-13 3-16 0-1.5-3-1.5-5 0-8z"/>'),
  alarm: sv('<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4 2.5 6.5M19 4l2.5 2.5"/>'),
  shirt: sv('<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>'),
  suit: sv('<path d="M8 3 4 6v15h16V6l-4-3-4 6z"/><path d="M12 9v12"/>'),
  bag: sv('<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  bike: sv('<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h6l3.5 7.5M9 9l3 7.5L15 9M14 6h3"/>'),
  scooter: sv('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l2-9h3M6 14l3-6h4"/>'),
  car: sv('<path d="M3 16v-4l2-5h14l2 5v4z"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>'),
  taxi: sv('<path d="M3 16v-4l2-5h14l2 5v4z"/><path d="M10 4h4v3h-4z"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  leaf: sv('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19 13 11"/>'),
  moon: sv('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  phone: sv('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>'),
  copy: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  minus: sv('<path d="M5 12h14"/>'),
  star: sv('<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9z"/>'),
  calendar: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  check: sv('<path d="m5 12 5 5 9-10"/>'),
};
const GROUP_ICON = { dining: 'coffee', room: 'broom', laundry: 'shirt', rental: 'bike', transfer: 'car', stay: 'clock' };

/* ======================================================================
   État
   ====================================================================== */
const state = { me: null, tab: 'inicio', guideCat: 'all', chat: [] };
const app = $('#app');
const TABS = [['inicio', 'tab_home', 'home'], ['servicios', 'tab_services', 'bell'], ['guia', 'tab_guide', 'map'], ['chat', 'tab_chat', 'chat'], ['estancia', 'tab_stay', 'key']];

async function load() {
  try { state.me = await api(`me?lang=${lang}`); } catch (e) { if (!state.me) app.innerHTML = `<p class="empty">${esc(errText(e))}</p>`; }
}

function render() {
  const [, route = 'inicio'] = (location.hash || '#/inicio').split('/');
  state.tab = TABS.some(x => x[0] === route) ? route : (route === 'pedidos' ? 'estancia' : 'inicio');
  const me = state.me;
  if (!me) return;
  app.innerHTML = `
    ${me.hotel.is_demo ? `<div class="demo">${esc(t('demo'))}</div>` : ''}
    <main id="view" class="view"></main>
    <nav class="tabs">${TABS.map(([r, k, ic]) => `<a href="#/${r}" class="${state.tab === r ? 'on' : ''}">${I[ic]}${r === 'chat' && me.unread ? `<b class="dot">${me.unread}</b>` : ''}<span>${esc(t(k))}</span></a>`).join('')}</nav>`;
  ({ inicio: home, servicios: services, guia: guide, chat, estancia: stay })[state.tab]($('#view'));
  window.scrollTo(0, 0);
}

/* ======================================================================
   Accueil
   ====================================================================== */
function home(v) {
  const me = state.me;
  const first = me.guest.name.split(' ')[0] === 'Famille' || me.guest.name.split(' ')[0] === 'Familia' ? me.guest.name : me.guest.name.split(' ')[0];
  const ex = slug => me.extras.find(x => x.slug === slug);
  const quick = [
    ['breakfast-room', 'q_breakfast', 'coffee'], ['housekeeping', 'q_clean', 'broom'], ['amenities', 'q_amenities', 'pillow'],
    ['@chat', 'q_chat', 'chat'], ['@spa', 'q_spa', 'leaf'], ['@extend', 'q_extend', 'calendar'],
    ['late-checkout', 'q_late', 'clock'], ['taxi', 'q_taxi', 'taxi'],
  ].filter(([s]) => s.startsWith('@') ? (s !== '@spa' || me.spa.length) : ex(s));
  v.innerHTML = `
    <section class="hero" ${me.room?.image ? `style="--img:url('${esc(me.room.image)}')"` : ''}>
      <div class="hero-in">
        <p class="eyebrow">${esc(me.hotel.name)}</p>
        <h1>${esc(t('helloName', { name: first }))}</h1>
        ${me.room ? `<p class="room-line">${esc(me.room.name)} · <strong>${esc(me.room.unit)}</strong></p>` : ''}
        <p class="dates">${esc(t('checkout'))} · ${esc(fmtDate(me.guest.checkout_at))} · ${esc(me.times.checkout || fmtTime(me.guest.checkout_at))}</p>
      </div>
    </section>
    ${me.wifi ? `<section class="card wifi">
      <div class="row">${I.wifi}<h2>${esc(t('wifi'))}</h2></div>
      <div class="kv"><span>${esc(t('network'))}</span><strong>${esc(me.wifi.ssid)}</strong><button class="mini" data-copy="${esc(me.wifi.ssid)}">${I.copy}<span>${esc(t('copy'))}</span></button></div>
      ${me.wifi.password ? `<div class="kv"><span>${esc(t('password'))}</span><strong class="mono-txt">${esc(me.wifi.password)}</strong><button class="mini" data-copy="${esc(me.wifi.password)}">${I.copy}<span>${esc(t('copy'))}</span></button></div>` : ''}
    </section>` : ''}
    <section class="card dnd ${me.guest.dnd ? 'is-on' : ''}">
      <div class="row">${I.moon}<div><h2>${esc(t('dnd'))}</h2><p class="muted small">${esc(me.guest.dnd ? t('dnd_on') : t('dnd_off'))}</p></div>
      <label class="toggle"><input type="checkbox" ${me.guest.dnd ? 'checked' : ''} data-dnd><span></span></label></div>
    </section>
    <h3 class="sec">${esc(t('quick'))}</h3>
    <section class="quick">${quick.map(([s, k, ic]) => `<button class="q" data-quick="${s}">${I[ic]}<span>${esc(t(k))}</span></button>`).join('')}</section>
    ${!me.guest.feedback ? feedbackCard() : ''}
    ${!standalone() ? `<p class="hint">${esc(isIOS ? t('notif_ios') : t('install_hint'))}</p>` : ''}`;
  v.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { /* ancien navigateur */ }
    b.classList.add('done'); b.querySelector('span').textContent = t('copied');
    setTimeout(() => { b.classList.remove('done'); b.querySelector('span').textContent = t('copy'); }, 1600);
  }));
  v.querySelector('[data-dnd]').addEventListener('change', async e => {
    try { await api('dnd', { method: 'POST', body: { on: e.target.checked } }); me.guest.dnd = e.target.checked; render(); }
    catch (ex) { e.target.checked = !e.target.checked; toast(errText(ex), 'err'); }
  });
  v.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.quick;
    if (s === '@chat') location.hash = '#/chat';
    else if (s === '@spa') spaSheet();
    else if (s === '@extend') extendSheet();
    else requestSheet(ex(s));
  }));
  bindFeedback(v);
}

function feedbackCard() {
  return `<section class="card feedback">
    <h2>${esc(t('feedback_title'))}</h2><p class="muted small">${esc(t('feedback_lead'))}</p>
    <div class="stars" role="radiogroup">${[1, 2, 3, 4, 5].map(n => `<button data-score="${n}" aria-label="${n}/5">${I.star}</button>`).join('')}</div>
    <div class="fb-more" hidden><textarea rows="3" maxlength="1000" placeholder="${esc(t('feedback_text'))}"></textarea>
    <button class="btn primary" data-fb-send>${esc(t('send_feedback'))}</button></div>
  </section>`;
}
function bindFeedback(v) {
  const box = v.querySelector('.feedback');
  if (!box) return;
  let score = 0;
  box.querySelectorAll('[data-score]').forEach(b => b.addEventListener('click', () => {
    score = Number(b.dataset.score);
    box.querySelectorAll('[data-score]').forEach(x => x.classList.toggle('on', Number(x.dataset.score) <= score));
    box.querySelector('.fb-more').hidden = false;
  }));
  box.querySelector('[data-fb-send]').addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    try {
      const r = await api('feedback', { method: 'POST', body: { score, text: box.querySelector('textarea').value || undefined } });
      state.me.guest.feedback = { score };
      box.innerHTML = `<h2>${esc(t('feedback_thanks'))}</h2><p class="muted">${esc(score <= 3 ? t('feedback_sorry') : '')}</p>
        ${r.review_url ? `<a class="btn gold" href="${esc(r.review_url)}" target="_blank" rel="noopener">${I.star}<span>${esc(t('review_cta'))}</span></a>` : ''}`;
    } catch (ex) { toast(errText(ex), 'err'); e.currentTarget.disabled = false; }
  });
}

/* ======================================================================
   Services
   ====================================================================== */
function priceLabel(x) {
  if (!x.price) return t('free');
  return `${money(x.price, state.me.hotel.currency)} ${t(`per_${x.unit}`) || ''}`.trim();
}

function services(v) {
  const me = state.me;
  const groups = [...new Set(me.extras.map(x => x.group))];
  v.innerHTML = `
    <h1 class="title">${esc(t('tab_services'))}</h1>
    ${groups.map(g => `<h3 class="sec">${I[GROUP_ICON[g]] || ''}${esc(t(`g_${g}`))}</h3>
      <div class="list">${me.extras.filter(x => x.group === g).map(x => `
        <button class="item" data-ex="${esc(x.slug)}">
          <span class="ic">${I[x.icon] || I[GROUP_ICON[g]] || I.bell}</span>
          <span class="txt"><strong>${esc(x.name)}</strong>${x.description ? `<small>${esc(x.description)}</small>` : ''}</span>
          <span class="price">${esc(priceLabel(x))}</span>
        </button>`).join('')}</div>`).join('')}
    ${me.spa.length ? `<h3 class="sec">${I.leaf}${esc(t('g_spa'))}</h3>
      <div class="list"><button class="item" data-spa><span class="ic">${I.leaf}</span><span class="txt"><strong>${esc(t('spa_title'))}</strong>
      <small>${esc(me.spa.slice(0, 3).map(s => s.name).join(' · '))}…</small></span><span class="price">›</span></button></div>` : ''}`;
  v.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => requestSheet(me.extras.find(x => x.slug === b.dataset.ex))));
  v.querySelector('[data-spa]')?.addEventListener('click', spaSheet);
}

function requestSheet(x) {
  if (!x) return;
  const cur = state.me.hotel.currency;
  const slots = ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00'];
  sheet(`
    <p class="eyebrow">${esc(t(`g_${x.group}`))}</p>
    <h2>${esc(x.name)}</h2>
    ${x.description ? `<p class="muted">${esc(x.description)}</p>` : ''}
    <form class="form" novalidate>
      ${x.options ? `<fieldset><legend>${esc(t('options'))}</legend><div class="chips">${x.options.map(o =>
        `<label class="chip"><input type="checkbox" name="opt" value="${esc(o)}"><span>${esc(t(`opt_${o}`))}</span></label>`).join('')}</div></fieldset>` : ''}
      ${x.unit !== 'unit' || x.price ? `<div class="qty"><span>${esc(t(`qty_${x.unit}`))}</span>
        <button type="button" data-q="-1" aria-label="−">${I.minus}</button><output>1</output><button type="button" data-q="1" aria-label="+">${I.plus}</button></div>` : ''}
      ${x.ask_time ? `<fieldset><legend>${esc(t('when'))}</legend><div class="chips">
        <label class="chip"><input type="radio" name="when" value="${esc(t('asap'))}" checked><span>${esc(t('asap'))}</span></label>
        ${(x.group === 'dining' && x.slug.startsWith('breakfast') ? slots : []).map(s => `<label class="chip"><input type="radio" name="when" value="${s}"><span>${s}</span></label>`).join('')}
        <label class="chip"><input type="radio" name="when" value="@"><span>${esc(t('other_time'))}</span></label></div>
        <input type="text" name="when_other" maxlength="40" placeholder="${x.group === 'rental' || x.group === 'transfer' ? '10:00 · ' + esc(t('tomorrow')) : '19:30'}" hidden></fieldset>` : ''}
      <label>${esc(t('note'))}<textarea name="note" rows="2" maxlength="500" placeholder="${esc(t('note_ph'))}"></textarea></label>
      <div class="foot"><div class="sum"><span>${esc(t('total'))}</span><strong data-total>${esc(x.price ? money(x.price, cur) : t('free'))}</strong></div>
      <button class="btn primary" type="submit">${esc(t('send'))}</button></div>
    </form>`, (el, close) => {
    let q = 1;
    const out = el.querySelector('output');
    const tot = el.querySelector('[data-total]');
    el.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      q = Math.max(1, Math.min(20, q + Number(b.dataset.q)));
      out.textContent = q;
      tot.textContent = x.price ? money(x.price * q, cur) : t('free');
    }));
    el.querySelectorAll('[name=when]').forEach(r => r.addEventListener('change', () => {
      el.querySelector('[name=when_other]').hidden = r.value !== '@' || !r.checked;
    }));
    el.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target;
      const btn = f.querySelector('[type=submit]');
      const when = f.querySelector('[name=when]:checked')?.value;
      btn.disabled = true; btn.textContent = t('sending');
      try {
        await api('requests', { method: 'POST', body: {
          item: x.slug, quantity: q, note: f.note.value || undefined,
          scheduled: when === '@' ? (f.when_other.value || undefined) : when,
          options: [...f.querySelectorAll('[name=opt]:checked')].map(c => c.value),
        } });
        close();
        toast(t('sent'));
        await load();
        if (state.tab === 'estancia') render();
      } catch (ex) { toast(errText(ex), 'err'); btn.disabled = false; btn.textContent = t('send'); }
    });
  });
}

/* ---------- Spa ---------- */
function spaSheet() {
  const me = state.me;
  sheet(`
    <p class="eyebrow">${esc(t('g_spa'))}</p><h2>${esc(t('spa_title'))}</h2>
    <form class="form" novalidate>
      <label>${esc(t('treatment'))}<select name="item">${me.spa.map(s => `<option value="${esc(s.slug)}">${esc(s.name)} · ${s.duration} min · ${esc(money(s.price, me.hotel.currency))}</option>`).join('')}</select></label>
      <div class="chips days">${[0, 1, 2].map(n => `<label class="chip"><input type="radio" name="day" value="${isoDay(n)}" ${n === 1 ? 'checked' : ''}><span>${esc(n === 0 ? t('today') : n === 1 ? t('tomorrow') : fmtDate(isoDay(n), { weekday: 'short', day: 'numeric' }))}</span></label>`).join('')}</div>
      <div class="slots" aria-live="polite"></div>
      <input type="hidden" name="time">
      <div class="foot"><button class="btn primary" type="submit" disabled>${esc(t('book'))}</button></div>
    </form>`, (el, close) => {
    const f = el.querySelector('form');
    const box = el.querySelector('.slots');
    const btn = f.querySelector('[type=submit]');
    let seq = 0;
    const loadSlots = async () => {
      const my = ++seq;
      f.time.value = ''; btn.disabled = true;
      box.innerHTML = '<p class="muted small">…</p>';
      try {
        const r = await api(`slots?item=${encodeURIComponent(f.item.value)}&date=${f.querySelector('[name=day]:checked').value}`);
        if (my !== seq) return;
        const free = r.slots.filter(s => s.free);
        box.innerHTML = free.length ? free.map(s => `<button type="button" class="slot" data-t="${s.time}">${s.time}</button>`).join('') : `<p class="muted small">${esc(t('no_slots'))}</p>`;
      } catch (ex) { box.innerHTML = `<p class="muted small">${esc(errText(ex))}</p>`; }
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      box.querySelectorAll('.slot').forEach(x => x.classList.toggle('on', x === b));
      f.time.value = b.dataset.t; btn.disabled = false;
    });
    f.addEventListener('change', e => { if (e.target.name === 'item' || e.target.name === 'day') loadSlots(); });
    loadSlots();
    f.addEventListener('submit', async e => {
      e.preventDefault();
      btn.disabled = true; btn.textContent = t('sending');
      try {
        await api('spa', { method: 'POST', body: { item: f.item.value, date: f.querySelector('[name=day]:checked').value, time: f.time.value } });
        close(); toast(t('booked'));
      } catch (ex) { toast(errText(ex), 'err'); btn.textContent = t('book'); loadSlots(); }
    });
  });
}

/* ---------- Prolongation ---------- */
function extendSheet() {
  const me = state.me;
  sheet(`
    <p class="eyebrow">${esc(t('g_stay'))}</p><h2>${esc(t('extend_title'))}</h2>
    <p class="muted">${esc(t('extend_lead', { pct: me.extension_discount }))}</p>
    <div class="qty big"><span>${esc(t('nights'))}</span><button type="button" data-q="-1">${I.minus}</button><output>1</output><button type="button" data-q="1">${I.plus}</button></div>
    <div class="quote" aria-live="polite"></div>
    <div class="foot"><button class="btn primary" data-go disabled>${esc(t('request_ext'))}</button></div>`, (el, close) => {
    let n = 1, seq = 0;
    const out = el.querySelector('output'), quote = el.querySelector('.quote'), go = el.querySelector('[data-go]');
    const check = async () => {
      const my = ++seq;
      go.disabled = true; quote.innerHTML = '<p class="muted small">…</p>';
      try {
        const q = await api('extension', { method: 'POST', body: { nights: n } });
        if (my !== seq) return;
        quote.innerHTML = q.available
          ? `<div class="sum big"><span>${n} ${esc(n > 1 ? t('nights') : t('night'))}</span><strong>${esc(money(q.total, q.currency))}</strong></div>
             <p class="muted small">${esc(t('instead'))} <s>${esc(money(q.base, q.currency))}</s> · −${q.discount_pct} %</p>`
          : `<p class="alert">${esc(t('not_available'))}</p>`;
        go.disabled = !q.available;
      } catch (ex) { quote.innerHTML = `<p class="alert">${esc(errText(ex))}</p>`; }
    };
    el.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { n = Math.max(1, Math.min(14, n + Number(b.dataset.q))); out.textContent = n; check(); }));
    go.addEventListener('click', async () => {
      go.disabled = true; go.textContent = t('sending');
      try { await api('extension', { method: 'POST', body: { nights: n, confirm: true } }); close(); toast(t('ext_sent')); await load(); }
      catch (ex) { toast(errText(ex), 'err'); go.textContent = t('request_ext'); check(); }
    });
    check();
  });
}

/* ======================================================================
   Guide
   ====================================================================== */
function guide(v) {
  const me = state.me;
  const cats = [...new Set(me.guide.map(g => g.category))];
  const list = me.guide.filter(g => state.guideCat === 'all' || g.category === state.guideCat);
  v.innerHTML = `
    <h1 class="title">${esc(t('tab_guide'))}</h1>
    ${me.emergency.length ? `<section class="card sos"><h2>${esc(t('emergency'))}</h2><div class="sos-grid">${me.emergency.map(e =>
      `<a href="tel:${esc(e.phone)}"><strong>${esc(e.phone)}</strong><span>${esc(e.label)}</span></a>`).join('')}</div></section>` : ''}
    <div class="chips scroll">${['all', ...cats].map(c => `<button class="chip-btn ${state.guideCat === c ? 'on' : ''}" data-cat="${c}">${esc(c === 'all' ? t('guide_all') : t(`cat_${c}`))}</button>`).join('')}</div>
    <div class="list">${list.map(g => `
      <article class="place">
        <div class="row"><strong>${esc(g.name)}</strong>${g.recommended ? `<span class="tag">${I.star}${esc(t('recommended'))}</span>` : ''}</div>
        <p class="muted small">${esc(t(`cat_${g.category}`))}${g.distance ? ` · ${esc(g.distance)}` : ''}</p>
        ${g.description ? `<p class="small">${esc(g.description)}</p>` : ''}
        <div class="actions">${g.url ? `<a class="btn ghost small" href="${esc(g.url)}" target="_blank" rel="noopener">${I.map}<span>${esc(t('directions'))}</span></a>` : ''}
        ${g.phone ? `<a class="btn ghost small" href="tel:${esc(g.phone)}">${I.phone}<span>${esc(t('call'))}</span></a>` : ''}</div>
      </article>`).join('')}</div>`;
  v.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { state.guideCat = b.dataset.cat; guide(v); }));
}

/* ======================================================================
   Messagerie
   ====================================================================== */
let chatTimer;
async function chat(v) {
  v.innerHTML = `
    <h1 class="title">${esc(t('tab_chat'))}</h1>
    ${state.me.hotel.reception_hours ? `<p class="muted small">${esc(t('hours'))} · ${esc(state.me.hotel.reception_hours)}</p>` : ''}
    <div class="thread" aria-live="polite"></div>
    <form class="composer"><textarea name="body" rows="1" maxlength="1000" placeholder="${esc(t('chat_ph'))}" required></textarea>
    <button class="btn primary" type="submit" aria-label="${esc(t('chat_send'))}">${esc(t('chat_send'))}</button></form>`;
  const thread = v.querySelector('.thread');
  const paint = msgs => {
    thread.innerHTML = msgs.length ? msgs.map(m => `<div class="msg ${m.sender}"><p>${esc(m.body)}</p><time>${esc(m.sender === 'staff' ? t('reception') : t('you'))} · ${esc(fmtTime(m.created_at))}</time></div>`).join('')
      : `<p class="empty">${esc(t('chat_empty'))}</p>`;
    thread.scrollTop = thread.scrollHeight;
    window.scrollTo(0, document.body.scrollHeight);
  };
  const refresh = async () => {
    try { const msgs = await api('messages'); if (JSON.stringify(msgs) !== JSON.stringify(state.chat)) { state.chat = msgs; paint(msgs); } state.me.unread = 0; } catch { /* plus tard */ }
  };
  paint(state.chat);
  refresh();
  clearInterval(chatTimer);
  chatTimer = setInterval(() => { if (state.tab === 'chat' && document.visibilityState === 'visible') refresh(); else clearInterval(chatTimer); }, 8000);
  const f = v.querySelector('form');
  const ta = f.body;
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(140, ta.scrollHeight)}px`; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const body = ta.value.trim();
    if (!body) return;
    ta.value = ''; ta.style.height = 'auto';
    try { const m = await api('messages', { method: 'POST', body: { body } }); state.chat = [...state.chat, m]; paint(state.chat); }
    catch (ex) { ta.value = body; toast(errText(ex), 'err'); }
  });
}

/* ======================================================================
   Mon séjour
   ====================================================================== */
function stay(v) {
  const me = state.me;
  const late = me.late_checkout && me.extras.find(x => x.slug === me.late_checkout.item);
  const extrasTotal = me.requests.filter(r => ['accepted', 'done'].includes(r.status) && r.kind !== 'extension').reduce((s, r) => s + (r.total || 0), 0);
  v.innerHTML = `
    <h1 class="title">${esc(t('tab_stay'))}</h1>
    <section class="card">
      <div class="kv"><span>${esc(t('checkin'))}</span><strong>${esc(fmtDate(me.guest.valid_from, { day: 'numeric', month: 'long' }))}</strong></div>
      <div class="kv"><span>${esc(t('checkout'))}</span><strong>${esc(fmtDate(me.guest.checkout_at, { day: 'numeric', month: 'long' }))} · ${esc(me.times.checkout || '')}</strong></div>
      ${extrasTotal ? `<div class="kv"><span>${esc(t('summary'))}</span><strong>${esc(money(extrasTotal, me.hotel.currency))}</strong></div>` : ''}
    </section>
    <div class="duo">
      <button class="card action" data-extend>${I.calendar}<strong>${esc(t('extend_title'))}</strong><small>−${me.extension_discount} %</small></button>
      ${late ? `<button class="card action" data-late>${I.clock}<strong>${esc(t('late_title'))}</strong><small>${esc(t('late_lead', { until: me.late_checkout.until }))}</small></button>` : ''}
    </div>
    <h3 class="sec">${esc(t('my_requests'))}</h3>
    <div class="list">${me.requests.length ? me.requests.map(r => `
      <article class="req">
        <div class="row"><strong>${esc(r.kind === 'extension' ? `${t('extend_title')} · +${r.quantity}` : `${r.item_name || ''}${r.quantity > 1 ? ` ×${r.quantity}` : ''}`)}</strong><span class="st st-${r.status}">${esc(t(`st_${r.status}`))}</span></div>
        <p class="muted small">${esc(fmtTime(r.created_at))}${r.scheduled ? ` · ${esc(r.scheduled)}` : ''}${r.total ? ` · ${esc(money(r.total, r.currency))}` : ''}</p>
        ${r.staff_note ? `<p class="small note">${esc(r.staff_note)}</p>` : ''}
        ${r.status === 'new' ? `<button class="link" data-cancel="${r.id}">${esc(t('cancel'))}</button>` : ''}
      </article>`).join('') : `<p class="empty">${esc(t('none_requests'))}</p>`}</div>
    ${me.guest.feedback ? '' : feedbackCard()}
    <section class="card">
      <h2>${esc(t('notif'))}</h2>
      <div data-push></div>
      <h2 class="mt">${esc(t('language'))}</h2>
      <div class="chips">${LANGS.map(l => `<button class="chip-btn ${l === lang ? 'on' : ''}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</div>
      ${me.hotel.phone || me.hotel.email ? `<h2 class="mt">${esc(t('contact'))}</h2><div class="actions">
        ${me.hotel.phone ? `<a class="btn ghost small" href="tel:${esc(me.hotel.phone)}">${I.phone}<span>${esc(me.hotel.phone)}</span></a>` : ''}</div>` : ''}
    </section>`;
  v.querySelector('[data-extend]').addEventListener('click', extendSheet);
  v.querySelector('[data-late]')?.addEventListener('click', () => requestSheet(late));
  v.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', async () => {
    try { await api(`requests/${b.dataset.cancel}/cancel`, { method: 'POST' }); await load(); render(); } catch (ex) { toast(errText(ex), 'err'); }
  }));
  v.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', async () => {
    lang = b.dataset.lang; store.set('me-stay-lang', lang); document.documentElement.lang = lang; await load(); render();
  }));
  bindFeedback(v);
  paintPush(v.querySelector('[data-push]'));
}

/* ======================================================================
   Notifications et installation
   ====================================================================== */
let swReg = null;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sejour/sw.js', { scope: '/sejour/' }).then(r => { swReg = r; }).catch(() => {});
  navigator.serviceWorker.addEventListener('message', async e => {
    if (e.data?.type === 'refresh') { await load(); if (!document.querySelector('.sheet-wrap')) render(); }
    if (e.data?.type === 'navigate') location.href = e.data.url;
  });
}
async function paintPush(box) {
  if (!box) return;
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!supported) { box.innerHTML = `<p class="muted small">${esc(isIOS ? t('notif_ios') : '—')}</p>`; return; }
  const reg = swReg || await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub && Notification.permission === 'granted') { box.innerHTML = `<p class="small">${I.check} ${esc(t('notif_on'))}</p>`; return; }
  const denied = Notification.permission === 'denied';
  box.innerHTML = denied
    ? `<p class="small"><strong>${esc(t('notif_denied'))}</strong></p>
       <p class="muted small">${esc(t(isIOS ? 'notif_denied_ios' : 'notif_denied_android'))}</p>
       <button class="btn">${I.bell}<span>${esc(t('notif_retry'))}</span></button>`
    : `<button class="btn primary">${I.bell}<span>${esc(t('notif_enable'))}</span></button>`;
  box.querySelector('button').addEventListener('click', async () => {
    try {
      if (await Notification.requestPermission() !== 'granted') return paintPush(box);
      const { vapid_public_key: key } = await api('vapid');
      const raw = atob((key + '='.repeat((4 - key.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
      await api('push', { method: 'POST', body: { ...s.toJSON(), locale: lang } });
      paintPush(box);
    } catch (ex) { toast(errText(ex), 'err'); }
  });
}

/* ======================================================================
   Démarrage
   ====================================================================== */
window.addEventListener('hashchange', render);
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && !document.querySelector('.sheet-wrap')) { await load(); render(); }
});
(async () => {
  app.innerHTML = '<div class="splash"><div class="mono">ME</div></div>';
  await load();
  render();
})();
