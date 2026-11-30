// Espace d'administration (PWA) de la démo Maison Éclat.
// Servie par le Worker uniquement après connexion : la session est un cookie
// HttpOnly que ce code ne voit jamais. Toutes les données passent par /admin/api/*.
import './admin.css';
import QRCode from 'qrcode';

class ApiError extends Error {
  constructor(code, status) { super(code); this.code = code; this.status = status; }
}

/* ======================================================================
   Langue
   ====================================================================== */
const DICT = {
  es: {
    tab_rooms: 'Catálogo', seg_rooms: 'Habitaciones', seg_spa: 'Spa', treatment: 'Tratamiento', time: 'Hora', duration: 'Duración', cabin: 'Cabina', day: 'Día', spa_free: 'Libre', no_spa: 'No hay tratamientos este día.', st_confirmed_spa: 'Reservado', mail_spa_subject: 'Su tratamiento en {hotel} está reservado', mail_spa_body: 'Hola {name}:\n\nSu tratamiento «{item}» está reservado el {arrival} a las {time} ({duration} min).\nLe esperamos 15 minutos antes en el spa.\n\nHasta muy pronto,\n{hotel}', mail_spa_cancel_subject: 'Su tratamiento en {hotel} ha sido cancelado', mail_spa_cancel_body: 'Hola {name}:\n\nLamentamos informarle que su tratamiento «{item}» del {arrival} a las {time} ha sido cancelado.\nNo dude en reservar otro horario.\n\nAtentamente,\n{hotel}',
    order_saved: 'Pedido actualizado: el huésped está avisado.',
    manual: 'Manual de uso', manual_lead: 'Todas las funciones explicadas con capturas, en 4 idiomas.',
    tab_guests: 'Huéspedes', tab_bookings: 'Reservas', web: 'Web', g_orders: 'Pedidos', g_chat: 'Chat', g_stays: 'Estancias', seg_extras: 'Servicios', seg_guide: 'Guía', opt_concierge: 'Opción Conserjería', concierge_access: 'Acceso conserjería',
    new_stay: 'Nueva estancia', from_booking: 'Desde una reserva', manual: 'Manual', guest_name: 'Nombre del huésped', guest_email: 'Correo (opcional)', guest_lang: 'Idioma del huésped', room_unit: 'Habitación',
    choose_booking: 'Elija una reserva confirmada', create_link: 'Crear el enlace', stay_link: 'Enlace de estancia', stay_link_lead: 'Envíelo al huésped o muéstrele el código QR. Solo funciona durante su estancia.',
    copy_link: 'Copiar el enlace', share: 'Compartir', whatsapp: 'Enviar por WhatsApp', link_copied: 'Enlace copiado.', preview_guest: 'Ver como huésped', renew_link: 'Nuevo enlace', revoke: 'Desactivar el acceso',
    revoked: 'Acceso desactivado', active_stay: 'En curso', upcoming_stay: 'Próxima', ended_stay: 'Terminada', no_stays: 'No hay estancias.', no_orders: 'No hay pedidos pendientes.', no_chats: 'Ningún mensaje.',
    o_accept: 'Aceptar', o_done: 'Hecho', o_decline: 'Rechazar', staff_note: 'Nota para el huésped (opcional)', staff_note_ph: 'Ej.: llegará a las 8:15', o_new: 'Nuevo', o_accepted: 'Aceptado', o_done_st: 'Hecho', o_declined: 'Rechazado', o_cancelled: 'Anulado',
    k_dining: 'En la habitación', k_room: 'Habitación', k_laundry: 'Lavandería', k_rental: 'Alquiler', k_transfer: 'Traslado', k_stay: 'Estancia', k_extension: 'Prolongación', reply_ph: 'Responder…', send_reply: 'Enviar',
    dnd_active: 'No molestar', rating: 'Valoración', last_seen: 'Última visita', qty: 'Cant.', when2: 'Cuándo', guide_new: 'Añadir un lugar', category: 'Categoría', address: 'Dirección', phone: 'Teléfono', map_link: 'Enlace del mapa (https://…)', distance: 'Distancia', recommended: 'Recomendado',
    guest_settings: 'Estancia de los huéspedes', wifi_ssid: 'Wi-Fi: nombre de la red', wifi_pass: 'Wi-Fi: contraseña', checkin_time: 'Hora de llegada', checkout_time: 'Hora de salida', reception_hours: 'Horario de recepción', ext_discount: 'Descuento por prolongación (%)', review_url: 'Enlace para dejar una opinión (Google…)',
    ext_ok: 'Prolongación aceptada: la reserva y el enlace se han ampliado.', not_available: 'La habitación ya no está libre en esas fechas.',
    photos: 'Fotos', add_photos: 'Añadir fotos', from_library: 'Desde la biblioteca del hotel', cover: 'Principal', make_cover: 'Usar como foto principal', move_left: 'Mover a la izquierda', move_right: 'Mover a la derecha', remove_photo: 'Quitar la foto', uploading: 'Enviando la foto {n} de {total}…', photos_hint: 'La foto marcada «Principal» es la que se ve en el sitio. Las fotos se guardan al pulsar Guardar.', photo_uploaded: 'Foto añadida.', image_too_large: 'La foto es demasiado pesada.', too_many_images: 'Máximo 12 fotos por habitación.', bad_image: 'Formato de imagen no admitido.',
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
    notif_on: 'Notificaciones activadas en este dispositivo.', notif_denied: 'Notificaciones bloqueadas para este sitio. Para activarlas: toque el icono a la izquierda de la dirección › Permisos › Notificaciones › Permitir (o menú ⋮ › Configuración › Configuración de sitios › Notificaciones). Después recargue la página.',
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
    order_saved: 'Demande mise à jour : le client est prévenu.',
    manual: "Mode d'emploi", manual_lead: 'Toutes les fonctions expliquées avec captures, en 4 langues.',
    tab_guests: 'Clients', tab_bookings: 'Réservations', web: 'Web', g_orders: 'Demandes', g_chat: 'Messages', g_stays: 'Séjours', seg_extras: 'Services', seg_guide: 'Guide', opt_concierge: 'Option Conciergerie', concierge_access: 'Accès conciergerie',
    new_stay: 'Nouveau séjour', from_booking: 'Depuis une réservation', manual: 'Manuel', guest_name: 'Nom du client', guest_email: 'E-mail (facultatif)', guest_lang: 'Langue du client', room_unit: 'Chambre',
    choose_booking: 'Choisissez une réservation confirmée', create_link: 'Créer le lien', stay_link: 'Lien de séjour', stay_link_lead: "Envoyez-le au client ou montrez-lui le QR code. Il ne fonctionne que pendant son séjour.",
    copy_link: 'Copier le lien', share: 'Partager', whatsapp: 'Envoyer par WhatsApp', link_copied: 'Lien copié.', preview_guest: 'Voir comme le client', renew_link: 'Nouveau lien', revoke: "Désactiver l'accès",
    revoked: 'Accès désactivé', active_stay: 'En cours', upcoming_stay: 'À venir', ended_stay: 'Terminé', no_stays: 'Aucun séjour.', no_orders: 'Aucune demande en attente.', no_chats: 'Aucun message.',
    o_accept: 'Accepter', o_done: 'Fait', o_decline: 'Refuser', staff_note: 'Note pour le client (facultatif)', staff_note_ph: 'Ex. : livré vers 8 h 15', o_new: 'Nouvelle', o_accepted: 'Acceptée', o_done_st: 'Faite', o_declined: 'Refusée', o_cancelled: 'Annulée',
    k_dining: 'En chambre', k_room: 'Chambre', k_laundry: 'Blanchisserie', k_rental: 'Location', k_transfer: 'Transfert', k_stay: 'Séjour', k_extension: 'Prolongation', reply_ph: 'Répondre…', send_reply: 'Envoyer',
    dnd_active: 'Ne pas déranger', rating: 'Note', last_seen: 'Dernière visite', qty: 'Qté', when2: 'Quand', guide_new: 'Ajouter un lieu', category: 'Catégorie', address: 'Adresse', phone: 'Téléphone', map_link: 'Lien carte (https://…)', distance: 'Distance', recommended: 'Recommandé',
    guest_settings: 'Séjour des clients', wifi_ssid: 'Wi-Fi : nom du réseau', wifi_pass: 'Wi-Fi : mot de passe', checkin_time: "Heure d'arrivée", checkout_time: 'Heure de départ', reception_hours: 'Horaires de la réception', ext_discount: 'Réduction de prolongation (%)', review_url: 'Lien pour laisser un avis (Google…)',
    ext_ok: 'Prolongation acceptée : la réservation et le lien ont été prolongés.', not_available: "La chambre n'est plus libre à ces dates.",
    photos: 'Photos', add_photos: 'Ajouter des photos', from_library: "Depuis la bibliothèque de l'hôtel", cover: 'Principale', make_cover: 'Utiliser comme photo principale', move_left: 'Déplacer à gauche', move_right: 'Déplacer à droite', remove_photo: 'Retirer la photo', uploading: 'Envoi de la photo {n} sur {total}…', photos_hint: "La photo « Principale » est celle affichée sur le site. L'ordre et les retraits sont enregistrés avec Enregistrer.", photo_uploaded: 'Photo ajoutée.', image_too_large: 'Photo trop lourde.', too_many_images: '12 photos maximum par chambre.', bad_image: "Format d'image non pris en charge.",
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
    notif_on: 'Notifications activées sur cet appareil.', notif_denied: "Notifications bloquées pour ce site. Pour les activer : touchez l'icône à gauche de l'adresse › Autorisations › Notifications › Autoriser (ou menu ⋮ › Paramètres › Paramètres des sites › Notifications). Puis rechargez la page.",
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
    order_saved: 'Request updated: the guest has been notified.',
    manual: 'User guide', manual_lead: 'Every feature explained with screenshots, in 4 languages.',
    tab_guests: 'Guests', tab_bookings: 'Bookings', web: 'Web', g_orders: 'Requests', g_chat: 'Chat', g_stays: 'Stays', seg_extras: 'Services', seg_guide: 'Guide', opt_concierge: 'Concierge option', concierge_access: 'Concierge access',
    new_stay: 'New stay', from_booking: 'From a booking', manual: 'Manual', guest_name: 'Guest name', guest_email: 'Email (optional)', guest_lang: 'Guest language', room_unit: 'Room',
    choose_booking: 'Choose a confirmed booking', create_link: 'Create the link', stay_link: 'Stay link', stay_link_lead: 'Send it to the guest or show the QR code. It only works during the stay.',
    copy_link: 'Copy link', share: 'Share', whatsapp: 'Send via WhatsApp', link_copied: 'Link copied.', preview_guest: 'View as guest', renew_link: 'New link', revoke: 'Disable access',
    revoked: 'Access disabled', active_stay: 'In house', upcoming_stay: 'Upcoming', ended_stay: 'Ended', no_stays: 'No stays.', no_orders: 'No open requests.', no_chats: 'No messages.',
    o_accept: 'Accept', o_done: 'Done', o_decline: 'Decline', staff_note: 'Note for the guest (optional)', staff_note_ph: 'E.g. arriving around 8:15', o_new: 'New', o_accepted: 'Accepted', o_done_st: 'Done', o_declined: 'Declined', o_cancelled: 'Cancelled',
    k_dining: 'In-room dining', k_room: 'Room', k_laundry: 'Laundry', k_rental: 'Rental', k_transfer: 'Transfer', k_stay: 'Stay', k_extension: 'Extension', reply_ph: 'Reply…', send_reply: 'Send',
    dnd_active: 'Do not disturb', rating: 'Rating', last_seen: 'Last seen', qty: 'Qty', when2: 'When', guide_new: 'Add a place', category: 'Category', address: 'Address', phone: 'Phone', map_link: 'Map link (https://…)', distance: 'Distance', recommended: 'Recommended',
    guest_settings: 'Guest stay', wifi_ssid: 'Wi-Fi network name', wifi_pass: 'Wi-Fi password', checkin_time: 'Check-in time', checkout_time: 'Check-out time', reception_hours: 'Reception hours', ext_discount: 'Extension discount (%)', review_url: 'Review link (Google…)',
    ext_ok: 'Extension accepted: the booking and the link were extended.', not_available: 'The room is no longer free on those dates.',
    photos: 'Photos', add_photos: 'Add photos', from_library: 'From the hotel library', cover: 'Main', make_cover: 'Use as main photo', move_left: 'Move left', move_right: 'Move right', remove_photo: 'Remove photo', uploading: 'Uploading photo {n} of {total}…', photos_hint: 'The “Main” photo is the one shown on the site. Order and removals are saved with Save.', photo_uploaded: 'Photo added.', image_too_large: 'The photo is too large.', too_many_images: 'Up to 12 photos per room.', bad_image: 'Unsupported image format.',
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
    notif_on: 'Notifications are on for this device.', notif_denied: 'Notifications are blocked for this site. To turn them on: tap the icon left of the address › Permissions › Notifications › Allow (or menu ⋮ › Settings › Site settings › Notifications). Then reload the page.',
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
  vi: {
    tab_rooms: "Danh mục",
    seg_rooms: "Phòng",
    seg_spa: "Spa",
    treatment: "Liệu trình",
    time: "Giờ",
    duration: "Thời lượng",
    cabin: "Phòng trị liệu",
    day: "Ngày",
    spa_free: "Trống",
    no_spa: "Không có liệu trình nào trong ngày này.",
    st_confirmed_spa: "Đã đặt",
    mail_spa_subject: "Liệu trình của Quý khách tại {hotel} đã được đặt",
    mail_spa_body: "Kính chào {name},\n\nLiệu trình «{item}» của Quý khách đã được đặt vào {arrival} lúc {time} ({duration} phút).\nXin mời Quý khách có mặt tại spa trước 15 phút.\n\nHẹn sớm gặp lại,\n{hotel}",
    mail_spa_cancel_subject: "Liệu trình của Quý khách tại {hotel} đã bị hủy",
    mail_spa_cancel_body: "Kính chào {name},\n\nChúng tôi rất tiếc phải thông báo liệu trình «{item}» vào {arrival} lúc {time} đã bị hủy.\nQuý khách vui lòng đặt một khung giờ khác.\n\nTrân trọng,\n{hotel}",
    order_saved: "Đã cập nhật yêu cầu: khách đã được thông báo.",
    manual: "Hướng dẫn sử dụng",
    manual_lead: "Mọi chức năng được giải thích kèm ảnh chụp màn hình, bằng 4 ngôn ngữ.",
    tab_guests: "Khách lưu trú",
    tab_bookings: "Đặt phòng",
    web: "Web",
    g_orders: "Yêu cầu",
    g_chat: "Tin nhắn",
    g_stays: "Kỳ lưu trú",
    seg_extras: "Dịch vụ",
    seg_guide: "Cẩm nang",
    opt_concierge: "Tùy chọn Lễ tân số",
    concierge_access: "Quyền lễ tân số",
    new_stay: "Kỳ lưu trú mới",
    from_booking: "Từ một đặt phòng",
    manual: "Nhập tay",
    guest_name: "Tên khách",
    guest_email: "Email (không bắt buộc)",
    guest_lang: "Ngôn ngữ của khách",
    room_unit: "Phòng",
    choose_booking: "Chọn một đặt phòng đã xác nhận",
    create_link: "Tạo đường dẫn",
    stay_link: "Đường dẫn kỳ lưu trú",
    stay_link_lead: "Gửi cho khách hoặc cho khách quét mã QR. Đường dẫn chỉ hoạt động trong thời gian lưu trú.",
    copy_link: "Sao chép đường dẫn",
    share: "Chia sẻ",
    whatsapp: "Gửi qua WhatsApp",
    link_copied: "Đã sao chép đường dẫn.",
    preview_guest: "Xem như khách",
    renew_link: "Đường dẫn mới",
    revoke: "Tắt quyền truy cập",
    revoked: "Đã tắt quyền truy cập",
    active_stay: "Đang lưu trú",
    upcoming_stay: "Sắp đến",
    ended_stay: "Đã kết thúc",
    no_stays: "Chưa có kỳ lưu trú nào.",
    no_orders: "Không có yêu cầu đang chờ.",
    no_chats: "Chưa có tin nhắn.",
    o_accept: "Chấp nhận",
    o_done: "Hoàn tất",
    o_decline: "Từ chối",
    staff_note: "Ghi chú cho khách (không bắt buộc)",
    staff_note_ph: "VD: sẽ mang lên lúc 8:15",
    o_new: "Mới",
    o_accepted: "Đã chấp nhận",
    o_done_st: "Hoàn tất",
    o_declined: "Đã từ chối",
    o_cancelled: "Đã hủy",
    k_dining: "Phục vụ tại phòng",
    k_room: "Phòng",
    k_laundry: "Giặt ủi",
    k_rental: "Cho thuê",
    k_transfer: "Đưa đón",
    k_stay: "Lưu trú",
    k_extension: "Gia hạn",
    reply_ph: "Trả lời…",
    send_reply: "Gửi",
    dnd_active: "Không làm phiền",
    rating: "Đánh giá",
    last_seen: "Truy cập gần nhất",
    qty: "SL",
    when2: "Khi nào",
    guide_new: "Thêm địa điểm",
    category: "Danh mục",
    address: "Địa chỉ",
    phone: "Điện thoại",
    map_link: "Đường dẫn bản đồ (https://…)",
    distance: "Khoảng cách",
    recommended: "Gợi ý",
    guest_settings: "Thông tin lưu trú của khách",
    wifi_ssid: "Wi-Fi: tên mạng",
    wifi_pass: "Wi-Fi: mật khẩu",
    checkin_time: "Giờ nhận phòng",
    checkout_time: "Giờ trả phòng",
    reception_hours: "Giờ làm việc của lễ tân",
    ext_discount: "Giảm giá khi gia hạn (%)",
    review_url: "Đường dẫn để lại đánh giá (Google…)",
    ext_ok: "Đã chấp nhận gia hạn: đặt phòng và đường dẫn đã được kéo dài.",
    not_available: "Phòng không còn trống vào những ngày này.",
    photos: "Ảnh",
    add_photos: "Thêm ảnh",
    from_library: "Từ thư viện của khách sạn",
    cover: "Ảnh chính",
    make_cover: "Đặt làm ảnh chính",
    move_left: "Chuyển sang trái",
    move_right: "Chuyển sang phải",
    remove_photo: "Gỡ ảnh",
    uploading: "Đang gửi ảnh {n}/{total}…",
    photos_hint: "Ảnh đánh dấu «Ảnh chính» sẽ hiển thị đầu tiên trên trang web. Ảnh được lưu khi bấm Lưu.",
    photo_uploaded: "Đã thêm ảnh.",
    image_too_large: "Ảnh quá nặng.",
    too_many_images: "Tối đa 12 ảnh mỗi phòng.",
    bad_image: "Định dạng ảnh không được hỗ trợ.",
    login_title: "Truy cập quản trị",
    login_lead: "Nhập mã truy cập đã được gửi cho bạn.",
    code: "Mã truy cập",
    enter: "Vào",
    entering: "Đang kiểm tra…",
    code_invalid: "Mã không hợp lệ hoặc đã hết hạn.",
    code_exhausted: "Mã này đã dùng trên số thiết bị tối đa.",
    rate_limited: "Quá nhiều lần thử. Vui lòng đợi vài phút.",
    network: "Không kết nối được máy chủ. Vui lòng thử lại.",
    session: "Quyền truy cập đã hết hạn. Hãy nhập mã mới.",
    ios_install_first: "Trên iPhone: hãy cài ứng dụng trước (nút Chia sẻ → «Thêm vào Màn hình chính»), rồi nhập mã trong ứng dụng để nhận thông báo.",
    tab_requests: "Yêu cầu",
    tab_calendar: "Lịch",
    tab_messages: "Tin nhắn",
    tab_settings: "Cài đặt",
    demo_chip: "Demo · thay đổi sẽ bị xóa sau 1 giờ",
    access_until: "Truy cập đến",
    pending: "Đang chờ",
    upcoming: "Sắp đến",
    history: "Lịch sử",
    st_pending: "Đang chờ",
    st_waitlist: "Danh sách chờ",
    st_confirmed: "Đã xác nhận",
    st_declined: "Đã từ chối",
    st_cancelled: "Đã hủy",
    st_blocked: "Đã khóa",
    empty_requests: "Không có yêu cầu đang chờ.",
    empty_upcoming: "Không có kỳ lưu trú sắp đến.",
    empty_history: "Chưa có gì.",
    night: "đêm",
    nights: "đêm",
    guest: "khách",
    guests: "khách",
    received: "Nhận lúc",
    ago: "trước",
    ref: "Mã",
    accept: "Chấp nhận",
    decline: "Từ chối",
    cancel_booking: "Hủy đặt phòng",
    no_unit: "Không còn phòng trống vào những ngày này.",
    customer: "Khách hàng",
    notes: "Yêu cầu",
    price_detail: "Chi tiết giá",
    total: "Tổng",
    room: "Phòng",
    unit: "Phòng được xếp",
    email_preview: "Email khách nhận được",
    email_preview_note: "Xem trước: bản demo không gửi email.",
    done_confirm: "Đã xác nhận đặt phòng",
    done_decline: "Đã từ chối yêu cầu",
    done_cancel: "Đã hủy đặt phòng",
    conflict: "Một đặt phòng khác vừa chiếm những ngày này.",
    state: "Yêu cầu này đã được xử lý.",
    notif_banner: "Bật thông báo để biết ngay mỗi yêu cầu mới.",
    notif_enable: "Bật thông báo",
    notif_on: "Đã bật thông báo trên thiết bị này.",
    notif_denied: "Thông báo đang bị chặn cho trang này. Để bật: chạm biểu tượng bên trái địa chỉ › Quyền › Thông báo › Cho phép (hoặc menu ⋮ › Cài đặt › Cài đặt trang web › Thông báo). Sau đó tải lại trang.",
    notif_unsupported: "Trình duyệt này không hỗ trợ thông báo.",
    notif_test: "Gửi thông báo thử",
    notif_test_sent: "Đã gửi thông báo.",
    notif_ios: "Trên iPhone, thông báo chỉ hoạt động trong ứng dụng đã cài: Chia sẻ → «Thêm vào Màn hình chính», rồi mở ứng dụng từ biểu tượng.",
    install: "Cài ứng dụng",
    installed: "Đã cài ứng dụng",
    prev: "Trước",
    next: "Sau",
    today: "Hôm nay",
    block: "Khóa",
    unblock: "Mở khóa",
    block_title: "Khóa ngày",
    from: "Từ",
    to: "Đến (trả phòng)",
    reason: "Lý do (không bắt buộc)",
    reason_ph: "Bảo trì, sử dụng riêng…",
    overlap: "Những ngày này đã có người đặt.",
    blocked: "Đã khóa",
    legend_confirmed: "Đã đặt",
    legend_blocked: "Đã khóa",
    legend_free: "Trống: chạm để khóa",
    price_night: "Giá mỗi đêm",
    name: "Tên",
    description: "Mô tả",
    photo: "Ảnh chính",
    featured: "Nổi bật trên trang chủ",
    active: "Hiển thị trên trang web",
    seasons: "Giá theo mùa",
    add_season: "Thêm mức giá",
    label: "Tên mùa",
    price: "Giá",
    save: "Lưu",
    saving: "Đang lưu…",
    saved: "Đã lưu: đã hiển thị trên trang web.",
    delete: "Xóa",
    view_site: "Xem trên trang web",
    unit_one: "phòng",
    units_count: "phòng",
    from_price: "từ",
    bad_price: "Giá không hợp lệ.",
    empty_messages: "Không có tin nhắn.",
    mark_handled: "Đánh dấu đã xử lý",
    archive: "Lưu trữ",
    handled: "Đã xử lý",
    new: "Mới",
    k_contact: "Liên hệ",
    k_restaurant: "Đặt bàn nhà hàng",
    k_spa: "Spa",
    k_experience: "Trải nghiệm",
    k_other: "Yêu cầu",
    language: "Ngôn ngữ",
    session_info: "Phiên đăng nhập",
    logout: "Đăng xuất",
    demo_title: "Demo NeuraWeb",
    demo_text: "Đây là bản trình diễn: các yêu cầu là giả lập và mọi thay đổi sẽ tự động bị xóa sau một giờ. Hệ thống tương tự có thể được cài trên trang web của bạn, với phòng và ảnh của bạn.",
    reply: "Trả lời qua email",
    call: "Gọi",
    error: "Đã xảy ra lỗi. Vui lòng thử lại.",
    close: "Đóng",
    back: "Quay lại",
    mail_ok_subject: "Đặt phòng của Quý khách tại {hotel} đã được xác nhận",
    mail_ok_body: "Kính chào {name},\n\nChúng tôi xin xác nhận kỳ lưu trú của Quý khách tại {item} từ {arrival} đến {departure} ({nights}, {guests}).\nTổng cộng: {total}.\nNhận phòng từ {checkin}, trả phòng trước {checkout}.\n\nHẹn sớm gặp lại,\n{hotel}",
    mail_no_subject: "Yêu cầu của Quý khách tại {hotel}",
    mail_no_body: "Kính chào {name},\n\nCảm ơn Quý khách đã quan tâm. Rất tiếc chúng tôi không thể nhận yêu cầu từ {arrival} đến {departure} cho {item}.\nQuý khách vui lòng đề xuất ngày khác.\n\nTrân trọng,\n{hotel}",
  },
};
const LANGS = ['es', 'fr', 'en', 'vi'];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* indisponible */ } },
};
let lang = store.get('me-admin-lang');
if (!LANGS.includes(lang)) lang = LANGS.find(l => (navigator.language || '').toLowerCase().startsWith(l)) || 'es';
const t = k => DICT[lang][k] ?? DICT.es[k] ?? k;
const LOC = () => ({ es: 'es-ES', fr: 'fr-FR', en: 'en-GB', vi: 'vi-VN' }[lang]);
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
  gScope: 'orders',
  flash: null,
};
const app = $('#app');
let viewSeq = 0;
const stale = seq => seq !== viewSeq;

function parseHash() {
  const [, route = 'solicitudes', param = null] = (location.hash || '#/solicitudes').split('/');
  const parts = (location.hash || '#/solicitudes').split('/');
  if (route === 'mensajes') { state.route = 'solicitudes'; state.scope = 'web'; state.param = param; return; }
  if (route === 'huespedes') {
    state.route = 'huespedes';
    const map = { pedido: 'orders', chat: 'chat', estancia: 'stays' };
    if (map[param]) state.gScope = map[param];
    state.param = map[param] ? parts[3] || null : null;
    return;
  }
  state.route = ['solicitudes', 'calendario', 'huespedes', 'habitaciones', 'ajustes'].includes(route) ? route : 'solicitudes';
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
    decision_no_unit: t('no_unit'), decision_conflict: t('conflict'), decision_state: t('state'), overlap: t('overlap'), not_available: t('not_available'),
    rate_limited: t('rate_limited'), network: t('network'), timeout: t('network'), bad_price: t('bad_price'),
    image_too_large: t('image_too_large'), too_many_images: t('too_many_images'), bad_image: t('bad_image'), bad_images: t('bad_image'),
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

// Accès « conciergerie » (option vendue à part) : l'API refuse le reste, l'interface s'y adapte.
const isConcierge = () => state.overview?.scope === 'concierge';
const optTag = () => `<p class="opt-tag">✦ ${esc(t('opt_concierge'))}</p>`;
function catSegments() {
  const all = [['room', t('seg_rooms')], ['service', t('seg_spa')], ['extra', t('seg_extras')], ['guide', t('seg_guide')]];
  if (isConcierge() && !['extra', 'guide'].includes(state.catMode)) state.catMode = 'extra';
  return `${['extra', 'guide'].includes(state.catMode) ? optTag() : ''}<div class="segment">${(isConcierge() ? all.slice(2) : all).map(([m, l]) =>
      `<button class="${state.catMode === m ? 'on' : ''}" data-cat="${m}">${esc(l)}</button>`).join('')}</div>`;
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
  const conc = isConcierge();
  if (conc && ['solicitudes', 'calendario'].includes(state.route)) state.route = 'huespedes';
  const tabs = [
    ['solicitudes', t('tab_bookings'), ICON.inbox, badge((c.pending || 0) + (c.waitlist || 0) + (c.leads || 0))],
    ['calendario', t('tab_calendar'), ICON.calendar, ''],
    ['huespedes', t('tab_guests'), ICON.key, badge((c.guest_new || 0) + (c.guest_unread || 0))],
    ['habitaciones', t('tab_rooms'), ICON.bed, ''],
    ['ajustes', t('tab_settings'), ICON.gear, ''],
  ].filter(([r]) => !conc || !['solicitudes', 'calendario'].includes(r));
  const until = session.expires ? new Date(session.expires).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  app.innerHTML = `
    <header class="top">
      <div class="brand"><span class="mono">ME</span><div><strong>${esc(ov?.tenant?.name || 'Maison Éclat')}</strong>
        <small>${ov?.tenant?.is_demo ? esc(t('demo_chip')) : ''}${conc ? ` · ${esc(t('concierge_access'))}` : ''}${until ? ` · ${esc(t('access_until'))} ${esc(until)}` : ''}</small></div>
        <a class="help" href="/admin/manual/${lang}" aria-label="${esc(t('manual'))}" title="${esc(t('manual'))}">?</a></div>
    </header>
    <main id="view" class="view"></main>
    <nav class="tabs">${tabs.map(([r, label, icon, b]) => `
      <a href="#/${r}" class="${state.route === r ? 'active' : ''}" ${state.route === r ? 'aria-current="page"' : ''}>${icon}${b}<span>${esc(label)}</span></a>`).join('')}
    </nav>`;
  const view = $('#view');
  ({ solicitudes: viewRequests, calendario: viewCalendar, huespedes: viewGuests, habitaciones: viewRooms, ajustes: viewSettings })[state.route](view);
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

function requestScopes() {
  const c = state.overview?.counts || {};
  return [['requests', t('pending')], ['upcoming', t('upcoming')], ['history', t('history')], ['web', `${t('web')}${c.leads ? ` (${c.leads})` : ''}`]];
}

async function viewRequests(view) {
  if (state.scope === 'web') return viewMessages(view);
  const seq = ++viewSeq;
  const scopes = requestScopes();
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
  const loc = { es: 'es-ES', fr: 'fr-FR', en: 'en-GB', vi: 'vi-VN' }[l];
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
  if (state.catMode === 'guide') return viewGuide(view);
  view.innerHTML = `${catSegments()}
    <div id="rooms" class="list"><div class="skeleton tall"></div></div>`;
  view.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { state.catMode = b.dataset.cat; viewRooms(view); }));
  let items;
  try { items = await call('items'); if (stale(seq)) return; } catch (e) { if (stale(seq)) return; $('#rooms', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; return; }
  items = items.filter(i => i.kind === state.catMode);
  const cur = state.overview?.tenant?.currency || 'EUR';
  if (state.catMode === 'service' || state.catMode === 'extra') {
    $('#rooms', view).innerHTML = items.map(i => `
      <button class="card" data-id="${i.id}">
        <div class="row"><strong>${esc(pick(i.name))}</strong><span class="amount">${i.price ? esc(money(i.price, cur)) : '—'}</span></div>
        <div class="muted">${i.kind === 'extra' ? esc(t(`k_${i.attributes?.group}`) || '') : `${esc(pick(i.attributes?.group) || i.category || '')} · ${i.duration_min} min${i.capacity > 1 ? ' · duo' : ''}`}${i.active ? '' : ` · <span class="chip warn">${esc(t('active'))}: ✕</span>`}</div>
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

async function shrinkImage(file, max = 1600) {
  const bmp = await createImageBitmap(file).catch(() => null);
  let w, h, draw;
  if (bmp) { w = bmp.width; h = bmp.height; draw = ctx => ctx.drawImage(bmp, 0, 0, cw, ch); }
  else {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); });
    w = img.naturalWidth; h = img.naturalHeight; draw = ctx => ctx.drawImage(img, 0, 0, cw, ch);
  }
  const k = Math.min(1, max / Math.max(w, h));
  var cw = Math.round(w * k), ch = Math.round(h * k);
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  draw(canvas.getContext('2d'));
  for (const [type, q] of [['image/webp', 0.82], ['image/jpeg', 0.82], ['image/jpeg', 0.6]]) {
    const url = canvas.toDataURL(type, q);
    if (url.startsWith(`data:${type}`) && url.length < 1_900_000) return url;
  }
  throw new ApiError('image_too_large', 413);
}

function roomSheet(item, onDone) {
  const ov = state.overview;
  const locales = ov?.tenant?.locales || ['es'];
  let editLang = locales.includes(lang) ? lang : locales[0];
  const library = ov?.tenant?.gallery || [];
  const draft = { name: { ...item.name }, description: { ...item.description }, image: item.image, images: [...(item.images || [])] };
  if (draft.image && !draft.images.includes(draft.image)) draft.images.unshift(draft.image);
  const cur = ov?.tenant?.currency || 'EUR';

  const service = item.kind === 'service' || item.kind === 'extra';
  sheet(`
    <p class="eyebrow">${esc(item.kind === 'extra' ? t(`k_${item.attributes?.group}`) : pick(item.attributes?.group) || item.category || '')}${item.duration_min ? ` · ${item.duration_min} min` : ''}</p>
    <h2>${esc(pick(item.name))}</h2>
    <form id="room-form" class="form">
      <label>${esc(service ? t('price') : t('price_night'))} (${esc(cur)})<input type="number" name="price" min="0" step="1" inputmode="decimal" value="${item.price}" required></label>
      <div class="segment small" role="tablist">${locales.map(l => `<button type="button" data-el="${l}" class="${l === editLang ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</div>
      <label>${esc(t('name'))}<input name="name" maxlength="80" required></label>
      <label>${esc(t('description'))}<textarea name="description" rows="5" maxlength="1200" required></textarea></label>
      <fieldset class="photos-box" ${service ? 'hidden' : ''}><legend>${esc(t('photos'))}</legend>
        <p class="tiny muted">${esc(t('photos_hint'))}</p>
        <div class="photos"></div>
        <label class="btn ghost upload-btn">${ICON.camera}<span>${esc(t('add_photos'))}</span>
          <input type="file" accept="image/*" multiple hidden data-upload></label>
        <p class="tiny muted upload-status" hidden></p>
        <details class="library"><summary>${esc(t('from_library'))}</summary><div class="gallery"></div></details>
      </fieldset>
      <label class="switch" ${service ? 'hidden' : ''}><input type="checkbox" name="featured" ${item.featured ? 'checked' : ''}><span>${esc(t('featured'))}</span></label>
      <label class="switch"><input type="checkbox" name="active" ${item.active ? 'checked' : ''}><span>${esc(t('active'))}</span></label>
      <div class="actions">${item.kind === 'extra' ? '' : `<a class="btn ghost" href="${service ? '/spa' : '/chambres'}" target="_blank" rel="noopener">${esc(t('view_site'))}</a>`}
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
      // ----- photos
      const photosEl = el.querySelector('.photos');
      const libEl = el.querySelector('.library .gallery');
      const paintPhotos = () => {
        if (!photosEl) return;
        photosEl.innerHTML = draft.images.map((src, i) => `
          <figure class="photo ${src === draft.image ? 'is-cover' : ''}">
            <img src="${esc(src)}" alt="" loading="lazy">
            ${src === draft.image ? `<span class="cover-badge">★ ${esc(t('cover'))}</span>` : ''}
            <div class="photo-tools">
              <button type="button" data-ph="cover" data-i="${i}" aria-label="${esc(t('make_cover'))}" ${src === draft.image ? 'disabled' : ''}>★</button>
              <button type="button" data-ph="left" data-i="${i}" aria-label="${esc(t('move_left'))}" ${i === 0 ? 'disabled' : ''}>‹</button>
              <button type="button" data-ph="right" data-i="${i}" aria-label="${esc(t('move_right'))}" ${i === draft.images.length - 1 ? 'disabled' : ''}>›</button>
              <button type="button" data-ph="del" data-i="${i}" aria-label="${esc(t('remove_photo'))}" ${draft.images.length < 2 ? 'disabled' : ''}>✕</button>
            </div>
          </figure>`).join('');
        libEl.innerHTML = library.filter(src => !draft.images.includes(src)).map(src =>
          `<button type="button" class="thumb" data-lib="${esc(src)}" aria-label="+"><img src="${esc(src)}" alt="" loading="lazy"><span>+</span></button>`).join('');
      };
      paintPhotos();
      photosEl?.addEventListener('click', e => {
        const b = e.target.closest('[data-ph]');
        if (!b) return;
        const i = Number(b.dataset.i);
        const list = draft.images;
        if (b.dataset.ph === 'cover') draft.image = list[i];
        if (b.dataset.ph === 'left' && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
        if (b.dataset.ph === 'right' && i < list.length - 1) [list[i + 1], list[i]] = [list[i], list[i + 1]];
        if (b.dataset.ph === 'del' && list.length > 1) {
          const [gone] = list.splice(i, 1);
          if (gone === draft.image) draft.image = list[0];
        }
        paintPhotos();
      });
      libEl?.addEventListener('click', e => {
        const b = e.target.closest('[data-lib]');
        if (!b || draft.images.length >= 12) return;
        draft.images.push(b.dataset.lib);
        paintPhotos();
      });
      el.querySelector('[data-upload]')?.addEventListener('change', async e => {
        const files = [...e.target.files].slice(0, 12 - draft.images.length);
        e.target.value = '';
        const status = el.querySelector('.upload-status');
        for (const [n, file] of files.entries()) {
          status.hidden = false;
          status.textContent = t('uploading').replace('{n}', n + 1).replace('{total}', files.length);
          try {
            const data = await shrinkImage(file);
            const r = await call(`items/${item.id}/images`, { method: 'POST', body: { data }, timeout: 60000 });
            draft.images.push(r.url);
            item.images = r.images;
            paintPhotos();
          } catch (ex) {
            toast(errMsg(ex), 'err');
          }
        }
        status.hidden = true;
        if (files.length) toast(t('photo_uploaded'));
      });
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
        if (!service && JSON.stringify(draft.images) !== JSON.stringify(item.images || [])) patch.images = draft.images;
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
  view.innerHTML = `<div class="segment">${requestScopes().map(([s, l]) => `<button class="${state.scope === s ? 'on' : ''}" data-scope="${s}">${esc(l)}</button>`).join('')}</div>
    <div id="leads" class="list"><div class="skeleton"></div></div>`;
  view.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', () => { state.scope = b.dataset.scope; viewRequests(view); }));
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
    history.replaceState(null, '', `${ADMIN_PATH}#/solicitudes`);
    if (l) open(l);
  }
}

/* ======================================================================
   Clients : demandes, messages, séjours
   ====================================================================== */
const gs = () => state.overview?.tenant?.guest || {};
const stayLink = token => `${location.origin}/sejour/?k=${encodeURIComponent(token)}`;
const orderStatus = st => t({ new: 'o_new', accepted: 'o_accepted', done: 'o_done_st', declined: 'o_declined', cancelled: 'o_cancelled' }[st] || st);
const stClass = st => ({ new: 'st-pending', accepted: 'st-confirmed', done: 'st-done', declined: 'st-declined', cancelled: 'st-cancelled' }[st]);

async function viewGuests(view) {
  const seq = ++viewSeq;
  const c = state.overview?.counts || {};
  const segs = [['orders', `${t('g_orders')}${c.guest_new ? ` (${c.guest_new})` : ''}`], ['chat', `${t('g_chat')}${c.guest_unread ? ` (${c.guest_unread})` : ''}`], ['stays', t('g_stays')]];
  view.innerHTML = `${optTag()}
    <div class="segment">${segs.map(([s, l]) => `<button class="${state.gScope === s ? 'on' : ''}" data-g="${s}">${esc(l)}</button>`).join('')}</div>
    ${state.gScope === 'stays' ? `<button class="btn primary block" data-new-stay>${ICON.qr}<span>${esc(t('new_stay'))}</span></button>` : ''}
    <div id="glist" class="list"><div class="skeleton"></div><div class="skeleton"></div></div>`;
  view.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { state.gScope = b.dataset.g; state.param = null; viewGuests(view); }));
  view.querySelector('[data-new-stay]')?.addEventListener('click', () => newStaySheet(() => viewGuests(view)));
  const list = $('#glist', view);
  const refresh = async () => { await loadOverview(); render(); };
  try {
    if (state.gScope === 'orders') {
      const rows = await call('guest-requests?scope=open');
      if (stale(seq)) return;
      list.innerHTML = rows.length ? rows.map(r => `
        <button class="card" data-o="${r.id}">
          <div class="row"><strong>${esc(r.kind === 'extension' ? `${t('k_extension')} · +${r.quantity}` : pick(r.item_name) || r.kind)}${r.quantity > 1 && r.kind !== 'extension' ? ` ×${r.quantity}` : ''}</strong><span class="status ${stClass(r.status)}">${esc(orderStatus(r.status))}</span></div>
          <div class="muted">${esc(r.guest_name)}${r.unit_label ? ` · ${esc(r.unit_label)}` : ''}${r.scheduled ? ` · ${esc(r.scheduled)}` : ''}</div>
          <div class="row muted tiny"><span>${esc(timeAgo(r.created_at))}</span><span class="amount">${r.total ? esc(money(r.total, r.currency)) : ''}</span></div>
        </button>`).join('') : `<p class="empty">${esc(t('no_orders'))}</p>`;
      list.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => orderSheet(rows.find(r => r.id === b.dataset.o), refresh)));
      if (state.param) { const r = rows.find(x => x.id === state.param); history.replaceState(null, '', `${ADMIN_PATH}#/huespedes`); if (r) orderSheet(r, refresh); }
    } else {
      const rows = await call('guests');
      if (stale(seq)) return;
      const now = Date.now();
      const items = state.gScope === 'chat' ? rows.filter(g => g.last_message) : rows;
      list.innerHTML = items.length ? items.map(g => {
        const status = g.revoked_at ? t('revoked') : now < Date.parse(g.valid_from) ? t('upcoming_stay') : now > Date.parse(g.valid_to) ? t('ended_stay') : t('active_stay');
        return `<button class="card" data-p="${g.id}">
          <div class="row"><strong>${esc(g.guest_name)}</strong>${state.gScope === 'chat' && g.unread ? `<span class="badge inline">${g.unread}</span>` : `<span class="status ${g.revoked_at ? 'st-declined' : 'st-confirmed'}">${esc(status)}</span>`}</div>
          <div class="muted">${esc(pick(g.item_name) || '')}${g.unit_label ? ` · ${esc(g.unit_label)}` : ''} · ${esc(fmtDay(String(g.valid_from).slice(0, 10)))} → ${esc(fmtDay(String(g.valid_to).slice(0, 10)))}</div>
          ${state.gScope === 'chat' ? `<div class="clamp tiny">${esc(g.last_message)}</div>` : `<div class="tiny muted">${g.dnd ? `🔕 ${esc(t('dnd_active'))} · ` : ''}${g.feedback ? `${esc(t('rating'))} ${'★'.repeat(g.feedback.score)} · ` : ''}${g.open_requests ? `${g.open_requests} ${esc(t('g_orders').toLowerCase())}` : ''}</div>`}
        </button>`;
      }).join('') : `<p class="empty">${esc(t(state.gScope === 'chat' ? 'no_chats' : 'no_stays'))}</p>`;
      list.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
        const g = rows.find(x => x.id === b.dataset.p);
        state.gScope === 'chat' ? chatSheet(g, refresh) : staySheet(g, refresh);
      }));
      if (state.param) {
        const g = rows.find(x => x.id === state.param);
        history.replaceState(null, '', `${ADMIN_PATH}#/huespedes`);
        if (g) (state.gScope === 'chat' ? chatSheet : staySheet)(g, refresh);
      }
    }
  } catch (e) { if (!stale(seq)) list.innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; }
}

function orderSheet(r, onDone) {
  const open = r.status === 'new' || r.status === 'accepted';
  const opts = (r.payload?.options || []).join(', ');
  sheet(`
    <p class="eyebrow">${esc(t('ref'))} ${esc(r.reference)} · ${esc(t(`k_${r.kind}`))}</p>
    <h2>${esc(r.kind === 'extension' ? t('k_extension') : pick(r.item_name) || r.kind)}</h2>
    <span class="status ${stClass(r.status)}">${esc(orderStatus(r.status))}</span>
    <div class="facts">
      <div><small>${esc(t('customer'))}</small><strong>${esc(r.guest_name)}</strong></div>
      <div><small>${esc(t('room_unit'))}</small><strong>${esc(r.unit_label || '—')}</strong></div>
      <div><small>${esc(t('qty'))}</small><strong>${r.kind === 'extension' ? `+${r.quantity} ${esc(t('nights'))}` : r.quantity}</strong></div>
      <div><small>${esc(t('when2'))}</small><strong>${esc(r.scheduled || (r.payload?.from ? fmtDay(r.payload.from) : '—'))}</strong></div>
    </div>
    ${opts ? `<p class="note">${esc(opts)}</p>` : ''}
    ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
    ${r.kind === 'extension' && r.payload?.base ? `<p class="muted tiny">${esc(money(r.payload.base, r.currency))} − ${r.payload.discount_pct} %</p>` : ''}
    <div class="total-row"><span>${esc(t('total'))}</span><strong>${r.total ? esc(money(r.total, r.currency)) : '—'}</strong></div>
    ${open ? `<form class="form"><label>${esc(t('staff_note'))}<input name="note" maxlength="500" placeholder="${esc(t('staff_note_ph'))}"></label></form>
    <div class="actions">
      <button class="btn ghost danger" data-s="declined">${esc(t('o_decline'))}</button>
      ${r.status === 'new' ? `<button class="btn ghost" data-s="accepted">${esc(t('o_accept'))}</button>` : ''}
      <button class="btn primary" data-s="${r.kind === 'extension' && r.status === 'new' ? 'accepted' : 'done'}">${esc(r.kind === 'extension' && r.status === 'new' ? t('o_accept') : t('o_done'))}</button>
    </div>` : `<div class="actions"><button class="btn primary" data-dismiss>${esc(t('close'))}</button></div>`}`, {
    onMount(el, close) {
      el.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', async () => {
        el.querySelectorAll('[data-s]').forEach(x => { x.disabled = true; });
        try {
          await call(`guest-requests/${r.id}`, { method: 'POST', body: { status: b.dataset.s, staff_note: el.querySelector('[name=note]')?.value || undefined } });
          close();
          toast(r.kind === 'extension' && b.dataset.s === 'accepted' ? t('ext_ok') : t('order_saved'));
          onDone();
        } catch (ex) { toast(errMsg(ex), 'err'); el.querySelectorAll('[data-s]').forEach(x => { x.disabled = false; }); }
      }));
    },
  });
}

function chatSheet(g, onDone) {
  let timer;
  sheet(`
    <p class="eyebrow">${esc(t('g_chat'))}</p><h2>${esc(g.guest_name)}</h2>
    <p class="muted tiny">${esc(pick(g.item_name) || '')}${g.unit_label ? ` · ${esc(g.unit_label)}` : ''}</p>
    <div class="thread"><div class="skeleton"></div></div>
    <form class="composer"><textarea name="body" rows="1" maxlength="1000" placeholder="${esc(t('reply_ph'))}" required></textarea>
    <button class="btn primary" type="submit">${esc(t('send_reply'))}</button></form>`, {
    onMount(el, close) {
      el.classList.add('tall');
      const thread = el.querySelector('.thread');
      let last = '';
      const load = async () => {
        try {
          const d = await call(`guests/${g.id}/messages`);
          const sig = JSON.stringify(d.messages.map(m => m.id));
          if (sig === last) return;
          last = sig;
          thread.innerHTML = d.messages.map(m => `<div class="msg ${m.sender}"><p>${esc(m.body)}</p><time>${esc(new Date(m.created_at).toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</time></div>`).join('');
          thread.scrollTop = thread.scrollHeight;
        } catch { /* plus tard */ }
      };
      load();
      timer = setInterval(() => { if (!document.body.contains(el)) { clearInterval(timer); onDone(); } else load(); }, 7000);
      const f = el.querySelector('form');
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const body = f.body.value.trim();
        if (!body) return;
        f.body.value = '';
        try { await call(`guests/${g.id}/messages`, { method: 'POST', body: { body } }); last = ''; load(); }
        catch (ex) { f.body.value = body; toast(errMsg(ex), 'err'); }
      });
    },
  });
}

async function linkSheet(token, name) {
  const url = stayLink(token);
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 560, color: { dark: '#1A1A18', light: '#FFFFFF' } });
  const msg = `${name} — ${state.overview?.tenant?.name || ''}: ${url}`;
  sheet(`
    <p class="eyebrow">${esc(t('stay_link'))}</p><h2>${esc(name)}</h2>
    <p class="muted">${esc(t('stay_link_lead'))}</p>
    <img class="qr" src="${qr}" alt="QR">
    <p class="linkbox">${esc(url)}</p>
    <div class="actions wrap">
      <button class="btn primary" data-copy>${esc(t('copy_link'))}</button>
      ${navigator.share ? `<button class="btn ghost" data-share>${esc(t('share'))}</button>` : ''}
      <a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${esc(t('whatsapp'))}</a>
      <a class="btn ghost" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('preview_guest'))}</a>
    </div>`, {
    onMount(el) {
      el.querySelector('[data-copy]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(url); toast(t('link_copied')); } catch { /* rien */ } });
      el.querySelector('[data-share]')?.addEventListener('click', () => navigator.share({ title: state.overview?.tenant?.name, text: msg, url }).catch(() => {}));
    },
  });
}

async function newStaySheet(onDone) {
  let bookings = [];
  try { bookings = (await call('bookings?scope=upcoming')).filter(b => b.kind === 'stay'); } catch { /* manuel seulement */ }
  const units = state.overview?.units || [];
  const locales = state.overview?.tenant?.locales || ['es'];
  sheet(`
    <p class="eyebrow">${esc(t('g_stays'))}</p><h2>${esc(t('new_stay'))}</h2>
    <div class="segment small"><button class="on" data-m="b">${esc(t('from_booking'))}</button><button data-m="m">${esc(t('manual'))}</button></div>
    <form class="form" data-form="b">
      <label>${esc(t('choose_booking'))}<select name="booking_id" required>${bookings.map(b => `<option value="${b.id}">${esc(b.customer?.name)} · ${esc(b.unit_label || '')} · ${esc(fmtDay(b.arrival))}→${esc(fmtDay(b.departure))}</option>`).join('')}</select></label>
      <label>${esc(t('guest_lang'))}<select name="locale">${locales.map(l => `<option value="${l}">${l.toUpperCase()}</option>`).join('')}</select></label>
      <button class="btn primary" type="submit">${ICON.qr}<span>${esc(t('create_link'))}</span></button>
    </form>
    <form class="form" data-form="m" hidden>
      <label>${esc(t('guest_name'))}<input name="guest_name" maxlength="80" required></label>
      <label>${esc(t('guest_email'))}<input type="email" name="guest_email" maxlength="200"></label>
      <div class="two"><label>${esc(t('room_unit'))}<select name="unit_id">${units.map(u => `<option value="${u.id}">${esc(u.label)} · ${esc(pick(u.item_name))}</option>`).join('')}</select></label>
      <label>${esc(t('guest_lang'))}<select name="locale">${locales.map(l => `<option value="${l}" ${l === lang ? 'selected' : ''}>${l.toUpperCase()}</option>`).join('')}</select></label></div>
      <div class="two"><label>${esc(t('from'))}<input type="date" name="from" value="${isoToday()}" required></label>
      <label>${esc(t('to'))}<input type="date" name="to" value="${addDays(isoToday(), 2)}" required></label></div>
      <button class="btn primary" type="submit">${ICON.qr}<span>${esc(t('create_link'))}</span></button>
    </form>`, {
    onMount(el, close) {
      el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        el.querySelectorAll('[data-form]').forEach(f => { f.hidden = f.dataset.form !== b.dataset.m; });
      }));
      if (!bookings.length) el.querySelector('[data-m="m"]').click();
      el.querySelectorAll('[data-form]').forEach(f => f.addEventListener('submit', async e => {
        e.preventDefault();
        const v = Object.fromEntries(new FormData(f).entries());
        const btn = f.querySelector('[type=submit]');
        btn.disabled = true;
        try {
          const r = await call('guests', { method: 'POST', body: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '')) });
          close();
          const name = v.guest_name || bookings.find(b => b.id === v.booking_id)?.customer?.name || '';
          await linkSheet(r.token, name);
          onDone();
        } catch (ex) { toast(errMsg(ex), 'err'); btn.disabled = false; }
      }));
    },
  });
}

function staySheet(g, onDone) {
  sheet(`
    <p class="eyebrow">${esc(t('g_stays'))}</p><h2>${esc(g.guest_name)}</h2>
    <p class="muted">${esc(pick(g.item_name) || '')}${g.unit_label ? ` · ${esc(g.unit_label)}` : ''}</p>
    <div class="facts">
      <div><small>${esc(t('from'))}</small><strong>${esc(fmtDay(String(g.valid_from).slice(0, 10)))}</strong></div>
      <div><small>${esc(t('to'))}</small><strong>${esc(fmtDay(String(g.valid_to).slice(0, 10)))}</strong></div>
      <div><small>${esc(t('rating'))}</small><strong>${g.feedback ? '★'.repeat(g.feedback.score) : '—'}</strong></div>
      <div><small>${esc(t('last_seen'))}</small><strong>${g.last_seen_at ? esc(timeAgo(g.last_seen_at)) : '—'}</strong></div>
    </div>
    ${g.dnd ? `<p class="note">🔕 ${esc(t('dnd_active'))}</p>` : ''}
    ${g.feedback?.text ? `<p class="note">${esc(g.feedback.text)}</p>` : ''}
    ${g.revoked_at ? `<p class="alert">${esc(t('revoked'))}</p>` : ''}
    <div class="actions wrap">
      <button class="btn primary" data-renew>${ICON.qr}<span>${esc(t('renew_link'))}</span></button>
      <button class="btn ghost" data-chat>${ICON.chat}<span>${esc(t('g_chat'))}</span></button>
      ${g.revoked_at ? '' : `<button class="btn ghost danger" data-revoke>${esc(t('revoke'))}</button>`}
    </div>`, {
    onMount(el, close) {
      el.querySelector('[data-renew]').addEventListener('click', async () => {
        try { const r = await call(`guests/${g.id}/link`, { method: 'POST' }); close(); await linkSheet(r.token, g.guest_name); onDone(); }
        catch (ex) { toast(errMsg(ex), 'err'); }
      });
      el.querySelector('[data-chat]').addEventListener('click', () => { close(); chatSheet(g, onDone); });
      el.querySelector('[data-revoke]')?.addEventListener('click', async () => {
        try { await call(`guests/${g.id}/revoke`, { method: 'POST' }); close(); toast(t('revoked')); onDone(); } catch (ex) { toast(errMsg(ex), 'err'); }
      });
    },
  });
}

/* ---------- Guide local ---------- */
const GUIDE_CATS = ['restaurant', 'cafe', 'shop', 'market', 'pharmacy', 'doctor', 'hospital', 'atm', 'transport', 'sight', 'beach', 'emergency'];
const CAT_LABEL = {
  es: { restaurant: 'Restaurantes', cafe: 'Cafés', shop: 'Tiendas', market: 'Supermercados', pharmacy: 'Farmacias', doctor: 'Médicos', hospital: 'Hospitales', atm: 'Cajeros', transport: 'Transporte', sight: 'Visitas', beach: 'Playas', emergency: 'Urgencias' },
  fr: { restaurant: 'Restaurants', cafe: 'Cafés', shop: 'Boutiques', market: 'Supérettes', pharmacy: 'Pharmacies', doctor: 'Médecins', hospital: 'Hôpitaux', atm: 'Distributeurs', transport: 'Transports', sight: 'À voir', beach: 'Plages', emergency: 'Urgences' },
  vi: { restaurant: 'Nhà hàng', cafe: 'Quán cà phê', shop: 'Cửa hàng', market: 'Siêu thị', pharmacy: 'Nhà thuốc', doctor: 'Bác sĩ', hospital: 'Bệnh viện', atm: 'ATM', transport: 'Giao thông', sight: 'Tham quan', beach: 'Bãi biển', emergency: 'Khẩn cấp' },
  en: { restaurant: 'Restaurants', cafe: 'Cafés', shop: 'Shops', market: 'Groceries', pharmacy: 'Pharmacies', doctor: 'Doctors', hospital: 'Hospitals', atm: 'ATMs', transport: 'Transport', sight: 'Sights', beach: 'Beaches', emergency: 'Emergency' },
};
const catLabel = c => CAT_LABEL[lang]?.[c] || c;

async function viewGuide(view) {
  const seq = ++viewSeq;
  view.innerHTML = `${catSegments()}
    <button class="btn primary block" data-add>${esc(t('guide_new'))}</button>
    <div id="guide" class="list"><div class="skeleton"></div></div>`;
  view.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { state.catMode = b.dataset.cat; viewRooms(view); }));
  let rows;
  try { rows = await call('guide'); if (stale(seq)) return; } catch (e) { $('#guide', view).innerHTML = `<p class="empty">${esc(errMsg(e))}</p>`; return; }
  $('#guide', view).innerHTML = rows.map(g => `
    <button class="card" data-id="${g.id}">
      <div class="row"><strong>${esc(g.name)}</strong>${g.recommended ? '<span class="chip on">★</span>' : ''}</div>
      <div class="muted">${esc(catLabel(g.category))}${g.distance ? ` · ${esc(g.distance)}` : ''}${g.active ? '' : ` · <span class="chip warn">${esc(t('active'))}: ✕</span>`}</div>
    </button>`).join('');
  view.querySelector('[data-add]').addEventListener('click', () => guideSheet(null, () => viewGuide(view)));
  view.querySelectorAll('#guide [data-id]').forEach(b => b.addEventListener('click', () => guideSheet(rows.find(r => r.id === b.dataset.id), () => viewGuide(view))));
}

function guideSheet(g, onDone) {
  const locales = state.overview?.tenant?.locales || ['es'];
  const desc = { ...(g?.description || {}) };
  let dl = locales.includes(lang) ? lang : locales[0];
  sheet(`
    <p class="eyebrow">${esc(t('seg_guide'))}</p><h2>${esc(g ? g.name : t('guide_new'))}</h2>
    <form class="form">
      <div class="two"><label>${esc(t('category'))}<select name="category">${GUIDE_CATS.map(c => `<option value="${c}" ${g?.category === c ? 'selected' : ''}>${esc(catLabel(c))}</option>`).join('')}</select></label>
      <label>${esc(t('distance'))}<input name="distance" maxlength="40" value="${esc(g?.distance || '')}" placeholder="5 min"></label></div>
      <label>${esc(t('name'))}<input name="name" maxlength="80" required value="${esc(g?.name || '')}"></label>
      <div class="segment small">${locales.map(l => `<button type="button" data-dl="${l}" class="${l === dl ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</div>
      <label>${esc(t('description'))}<textarea name="description" rows="3" maxlength="400"></textarea></label>
      <label>${esc(t('address'))}<input name="address" maxlength="200" value="${esc(g?.address || '')}"></label>
      <div class="two"><label>${esc(t('phone'))}<input type="tel" name="phone" maxlength="40" value="${esc(g?.phone || '')}"></label>
      <label>${esc(t('map_link'))}<input type="url" name="url" maxlength="500" value="${esc(g?.url || '')}" placeholder="https://maps.google.com/…"></label></div>
      <label class="switch"><input type="checkbox" name="recommended" ${g?.recommended ? 'checked' : ''}><span>${esc(t('recommended'))}</span></label>
      <label class="switch"><input type="checkbox" name="active" ${!g || g.active ? 'checked' : ''}><span>${esc(t('active'))}</span></label>
      <div class="actions">${g ? `<button type="button" class="btn ghost danger" data-del>${esc(t('delete'))}</button>` : ''}<button class="btn primary" type="submit">${esc(t('save'))}</button></div>
    </form>`, {
    onMount(el, close) {
      const f = el.querySelector('form');
      const sync = () => { f.description.value = desc[dl] || ''; };
      sync();
      f.description.addEventListener('input', () => { desc[dl] = f.description.value; });
      el.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => { dl = b.dataset.dl; el.querySelectorAll('[data-dl]').forEach(x => x.classList.toggle('on', x === b)); sync(); }));
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const body = { category: f.category.value, name: f.name.value, distance: f.distance.value || null, address: f.address.value || null,
          phone: f.phone.value || null, url: f.url.value || null, recommended: f.recommended.checked, active: f.active.checked, description: desc };
        try { await call(g ? `guide/${g.id}` : 'guide', { method: g ? 'PATCH' : 'POST', body }); close(); toast(t('saved')); onDone(); }
        catch (ex) { toast(errMsg(ex), 'err'); }
      });
      el.querySelector('[data-del]')?.addEventListener('click', async () => {
        try { await call(`guide/${g.id}`, { method: 'DELETE' }); close(); onDone(); } catch (ex) { toast(errMsg(ex), 'err'); }
      });
    },
  });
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
      <h3>${ICON.book} ${esc(t('manual'))}</h3>
      <p>${esc(t('manual_lead'))}</p>
      <a class="btn ghost" href="/admin/manual/${lang}">${esc(t('manual'))}</a>
    </section>
    <section class="panel">
      <h3>${ICON.key} ${esc(t('guest_settings'))}</h3>
      <form id="guest-settings" class="form" style="width:100%">
        <div class="two"><label>${esc(t('wifi_ssid'))}<input name="ssid" maxlength="60" value="${esc(gs().wifi?.ssid || '')}"></label>
        <label>${esc(t('wifi_pass'))}<input name="password" maxlength="80" value="${esc(gs().wifi?.password || '')}"></label></div>
        <div class="two"><label>${esc(t('checkin_time'))}<input type="time" name="checkin" value="${esc(gs().checkin || '15:00')}"></label>
        <label>${esc(t('checkout_time'))}<input type="time" name="checkout" value="${esc(gs().checkout || '12:00')}"></label></div>
        <div class="two"><label>${esc(t('reception_hours'))}<input name="reception_hours" maxlength="40" value="${esc(gs().reception_hours || '')}"></label>
        <label>${esc(t('ext_discount'))}<input type="number" name="extension_discount" min="0" max="50" value="${esc(gs().extension_discount ?? 0)}"></label></div>
        <label>${esc(t('review_url'))}<input type="url" name="review_url" maxlength="500" value="${esc(gs().review_url || '')}" placeholder="https://"></label>
        <button class="btn primary" type="submit">${esc(t('save'))}</button>
      </form>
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
  view.querySelector('#guest-settings')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await call('settings', { method: 'PATCH', body: { guest: {
        wifi: { ssid: f.ssid.value, password: f.password.value }, checkin: f.checkin.value, checkout: f.checkout.value,
        reception_hours: f.reception_hours.value, extension_discount: Number(f.extension_discount.value || 0), review_url: f.review_url.value || null,
      } } });
      await loadOverview();
      toast(t('saved'));
    } catch (ex) { toast(errMsg(ex), 'err'); }
    btn.disabled = false;
  });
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
  book: svg('<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/>'),
  key: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20.5l1.3-4.6A8 8 0 1 1 21 12z"/>'),
  qr: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14h1"/>'),
  camera: svg('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
};

/* ======================================================================
   Démarrage
   ====================================================================== */
// Pas de rendu avant le premier « overview » : la portée de l'accès (complet / conciergerie) y est définie.
window.addEventListener('hashchange', () => { if (state.overview) render(); });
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
