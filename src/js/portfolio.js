// Client de l'API portfolio NeuraWeb (base de démonstration partagée).
// Le site reste utilisable sans l'API : on retombe alors sur /data.json.

export const PORTFOLIO = {
  api: import.meta.env.VITE_PORTFOLIO_API || 'https://itrsqfuqzatqxhlorlzc.supabase.co/functions/v1/portfolio',
  tenant: import.meta.env.VITE_PORTFOLIO_TENANT || 'maison-eclat',
};

const LANGS = ['fr', 'es', 'en'];

// Langue des formulaires : ?lang=es (mémorisée), sinon français.
export function siteLang() {
  const q = new URLSearchParams(location.search).get('lang');
  try {
    if (q && LANGS.includes(q)) localStorage.setItem('me-lang', q);
    const saved = localStorage.getItem('me-lang');
    if (saved && LANGS.includes(saved)) return saved;
  } catch { /* stockage indisponible */ }
  return q && LANGS.includes(q) ? q : 'fr';
}

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, token, timeout = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${PORTFOLIO.api}/t/${PORTFOLIO.tenant}/${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || 'server', res.status);
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(e.name === 'AbortError' ? 'timeout' : 'network', 0);
  } finally {
    clearTimeout(timer);
  }
}

// Données de l'hôtel : data.json (textes, expériences, avis) enrichi par
// l'API (chambres, prix, disponibilité, modifications faites dans l'admin).
let hotelPromise;
export function getHotelData() {
  hotelPromise ??= (async () => {
    const data = await (await fetch('/data.json')).json();
    try {
      const cat = await api(`catalog?lang=${siteLang()}`, { timeout: 6000 });
      const base = new Map(data.rooms.map(r => [r.id, r]));
      data.rooms = cat.items
        .filter(i => i.kind === 'room')
        .map(i => {
          const r = base.get(i.slug) || {};
          const a = i.attributes || {};
          return {
            ...r,
            id: i.slug,
            name: i.name,
            category: i.category ?? r.category,
            description: i.description,
            pricePerNight: i.price,
            currency: cat.tenant.currency,
            maxGuests: i.capacity ?? r.maxGuests,
            size: a.size ?? r.size,
            view: a.view ?? r.view,
            floor: a.floor ?? r.floor,
            bedType: a.bed ?? r.bedType,
            amenities: a.amenities ?? r.amenities ?? [],
            image: i.image ?? r.image,
            featured: i.featured,
            available: i.available,
          };
        });
      const services = cat.items.filter(i => i.kind === 'service');
      if (services.length && data.spa) {
        data.spa.treatments = services.map(i => ({
          id: i.slug,
          category: i.attributes?.group || i.category,
          name: i.name,
          description: i.description,
          duration: i.duration_min,
          price: i.price,
          duo: Boolean(i.attributes?.duo),
        }));
      }
      data.live = true;
    } catch {
      data.live = false; // API injoignable : contenu statique, réservations désactivées
    }
    return data;
  })();
  return hotelPromise;
}
