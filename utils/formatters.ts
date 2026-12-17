import { PriceUnit } from '../types';

/**
 * Normalizes a string for accent-insensitive, case-insensitive search.
 */
export function normalizeText(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Creates a URL-friendly slug from text (e.g. "Ménage à domicile" -> "menage-a-domicile").
 */
export function slugify(text?: string | null): string {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * Synonym groups for local services search (normalized, accent-free).
 */
const SYNONYM_GROUPS: string[][] = [
  ['menage', 'nettoyage', 'femme de menage', 'entretien', 'repassage', 'vitres'],
  ['garde', 'nounou', 'babysitting', 'baby-sitting', 'enfant', 'enfants', 'periscolaire'],
  ['bricolage', 'bricoleur', 'reparation', 'montage', 'meuble', 'peinture', 'plomberie', 'electricite'],
  ['jardinage', 'jardin', 'tonte', 'pelouse', 'elagage', 'debroussaillage', 'haie', 'taille'],
  ['cours', 'soutien', 'scolaire', 'prof', 'professeur', 'maths', 'anglais', 'francais', 'aide aux devoirs'],
  ['covoiturage', 'trajet', 'transport', 'voiture', 'chauffeur', 'deplacement'],
  ['demenagement', 'manutention', 'cartons', 'camion', 'transport'],
  ['cuisine', 'traiteur', 'repas', 'chef', 'patisserie', 'gateau'],
  ['coiffure', 'beaute', 'tresses', 'ongles', 'manucure', 'esthetique', 'maquillage'],
  ['informatique', 'ordinateur', 'pc', 'depannage', 'wifi', 'telephone'],
  ['mecanique', 'auto', 'voiture', 'diagnostic', 'vidange', 'freins'],
];

/**
 * Returns all normalized synonym terms matching a given search token.
 */
export function getSynonymTerms(token: string): string[] {
  const norm = normalizeText(token);
  if (!norm) return [];
  const results = new Set<string>([norm]);
  for (const group of SYNONYM_GROUPS) {
    if (group.some((term) => term === norm || (norm.length >= 4 && (term.includes(norm) || norm.includes(term))))) {
      group.forEach((term) => results.add(term));
    }
  }
  return Array.from(results);
}

/**
 * Formats a price in French locale with optional unit, returning "Sur devis" for 0 or missing values.
 */
export function formatPrice(price?: number | null, priceUnit?: PriceUnit | string | null): string {
  if (priceUnit === 'devis' || price === undefined || price === null || Number.isNaN(price) || price <= 0) {
    return 'Sur devis';
  }
  const hasDecimals = price % 1 !== 0;
  const formatted = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(price);

  switch (priceUnit) {
    case 'heure':
      return `${formatted}/h`;
    case 'km':
      return `${formatted}/km`;
    case 'a_partir_de':
      return `À partir de ${formatted}`;
    case 'prestation':
      return `${formatted} / prest.`;
    default:
      return formatted;
  }
}

/**
 * Formats an ISO or date string into a readable French relative date.
 */
export function formatRelativeDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return dateStr;
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? 'Il y a 1 semaine' : `Il y a ${weeks} semaines`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `Il y a ${months} mois`;
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats a desired date (ISO YYYY-MM-DD or free text like "Dès que possible") in French.
 */
export function formatDesiredDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (!Number.isNaN(date.getTime())) {
      return `Pour le ${new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
      }).format(date)}`;
    }
  }
  return dateStr;
}

/**
 * Calculates distance in km between two WGS84 coordinates (Haversine formula).
 */
export function haversineDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): number | null {
  if (
    lat1 === undefined || lat1 === null ||
    lon1 === undefined || lon1 === null ||
    lat2 === undefined || lat2 === null ||
    lon2 === undefined || lon2 === null
  ) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Formats a distance in km into a short French label.
 */
export function formatDistance(km: number | null): string | null {
  if (km === null || Number.isNaN(km)) return null;
  if (km < 1) return '< 1 km';
  if (km < 10) return `${km.toFixed(1).replace('.', ',')} km`;
  return `${Math.round(km)} km`;
}
