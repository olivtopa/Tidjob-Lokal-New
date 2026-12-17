import { Screen, Service } from '../types';
import { formatPrice, slugify } from './formatters';

export interface ParsedRoute {
  screen: Screen;
  serviceId?: string;
  category?: string;
  city?: string;
  searchQuery?: string;
  providerId?: string;
}

/**
 * Builds a canonical SEO-friendly service URL: /offres/:id-slug
 */
export function getServicePath(service: Pick<Service, 'id' | 'title'>): string {
  const slug = slugify(service.title);
  return `/offres/${encodeURIComponent(service.id)}${slug ? `-${slug}` : ''}`;
}

/**
 * Returns the canonical URL path for a given screen (and optional service/category/city).
 */
export function getPathForScreen(
  screen: Screen,
  options?: { serviceId?: string; serviceTitle?: string; category?: string; city?: string; providerId?: string }
): string {
  switch (screen) {
    case Screen.Landing:
      return '/';
    case Screen.Home:
      return '/accueil';
    case Screen.Find: {
      if (options?.category && options.category !== 'Tous') {
        const catSlug = slugify(options.category);
        if (options?.city) {
          return `/services/${catSlug}/${slugify(options.city)}`;
        }
        return `/services/${catSlug}`;
      }
      return '/offres';
    }
    case Screen.ServiceDetail: {
      if (options?.serviceId) {
        const slug = options.serviceTitle ? slugify(options.serviceTitle) : '';
        return `/offres/${encodeURIComponent(options.serviceId)}${slug ? `-${slug}` : ''}`;
      }
      return '/offres';
    }
    case Screen.ProviderDashboard:
      return '/demandes';
    case Screen.Offer:
      return '/proposer';
    case Screen.RequestService:
      return '/demander';
    case Screen.Messages:
      return '/messages';
    case Screen.Chat:
      return '/messages/discussion';
    case Screen.Profile:
      return '/profil';
    case Screen.AccountSettings:
      return '/parametres';
    case Screen.ServiceHistory:
      return '/historique';
    case Screen.ProviderServices:
      return '/mes-services';
    case Screen.HelpCenter:
      return '/aide';
    case Screen.TrustSafety:
      return '/confiance';
    case Screen.ProviderProfile:
      return options?.providerId ? `/prestataires/${encodeURIComponent(options.providerId)}` : '/offres';
    case Screen.Legal:
      return '/mentions-legales';
    case Screen.ForgotPassword:
      return '/mot-de-passe-oublie';
    case Screen.ResetPassword:
      return `/reset-password${window.location.search || ''}`;
    case Screen.Dashboard:
      return '/admin';
    case Screen.TrustSafety:
      return "Découvrez nos règles de confiance, sécurité, paiement direct, modération et conseils pour les catégories sensibles sur Tidjob Lokal.";
    case Screen.ProviderProfile:
      return "Consultez le profil public, les vérifications, les annonces et les avis clients de ce prestataire sur Tidjob Lokal.";
    default:
      return '/';
  }
}

/**
 * Parses a browser pathname + search string into an application screen and parameters.
 */
export function parseLocationPath(pathname: string, search = ''): ParsedRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (cleanPath === '/' || cleanPath === '') {
    return { screen: Screen.Landing };
  }
  if (cleanPath === '/accueil') {
    return { screen: Screen.Home };
  }
  if (cleanPath === '/offres') {
    return {
      screen: Screen.Find,
      category: params.get('categorie') || undefined,
      searchQuery: params.get('q') || undefined,
    };
  }
  if (cleanPath.startsWith('/offres/')) {
    const rawSegment = decodeURIComponent(cleanPath.slice('/offres/'.length));
    // Extract numeric or UUID-like prefix before the SEO slug (e.g. "42-menage-maison" -> "42")
    const idMatch = rawSegment.match(/^(\d+)(?:-|$)/);
    const serviceId = idMatch ? idMatch[1] : rawSegment;
    if (serviceId) {
      return { screen: Screen.ServiceDetail, serviceId };
    }
    return { screen: Screen.Find };
  }
  if (cleanPath.startsWith('/services/')) {
    const parts = cleanPath.slice('/services/'.length).split('/').filter(Boolean).map(decodeURIComponent);
    return {
      screen: Screen.Find,
      category: parts[0] || undefined,
      city: parts[1] || undefined,
    };
  }
  if (cleanPath === '/demandes' || cleanPath.startsWith('/demandes/')) {
    return { screen: Screen.ProviderDashboard };
  }
  if (cleanPath.startsWith('/prestataires/')) {
    const providerId = decodeURIComponent(cleanPath.slice('/prestataires/'.length));
    if (providerId) {
      return { screen: Screen.ProviderProfile, providerId };
    }
    return { screen: Screen.Find };
  }
  if (cleanPath === '/confiance') {
    return { screen: Screen.TrustSafety };
  }
  if (cleanPath === '/proposer') {
    return { screen: Screen.Offer };
  }
  if (cleanPath === '/demander') {
    return { screen: Screen.RequestService };
  }
  if (cleanPath === '/messages' || cleanPath.startsWith('/messages/')) {
    return { screen: Screen.Messages };
  }
  if (cleanPath === '/profil') {
    return { screen: Screen.Profile };
  }
  if (cleanPath === '/parametres') {
    return { screen: Screen.AccountSettings };
  }
  if (cleanPath === '/historique') {
    return { screen: Screen.ServiceHistory };
  }
  if (cleanPath === '/mes-services') {
    return { screen: Screen.ProviderServices };
  }
  if (cleanPath === '/aide') {
    return { screen: Screen.HelpCenter };
  }
  if (cleanPath === '/mentions-legales') {
    return { screen: Screen.Legal };
  }
  if (cleanPath === '/mot-de-passe-oublie') {
    return { screen: Screen.ForgotPassword };
  }
  if (cleanPath === '/reset-password') {
    return { screen: Screen.ResetPassword };
  }
  if (cleanPath === '/admin') {
    return { screen: Screen.Dashboard };
  }

  return { screen: Screen.Landing };
}

/**
 * Computes a descriptive page title for SEO & browser tabs.
 */
export function getTitleForScreen(
  screen: Screen,
  options?: {
    service?: Service | null;
    category?: string;
    city?: string;
  }
): string {
  const base = 'Tidjob Lokal';
  switch (screen) {
    case Screen.Landing:
      return `${base} — Services entre particuliers près de chez vous`;
    case Screen.Home:
      return `Accueil — ${base}`;
    case Screen.Find: {
      const catPart = options?.category && options.category !== 'Tous' ? ` ${options.category}` : '';
      const cityPart = options?.city ? ` à ${options.city}` : '';
      return `Offres de services${catPart}${cityPart} — ${base}`;
    }
    case Screen.ServiceDetail:
      if (options?.service) {
        const cityPart = options.service.city ? ` à ${options.service.city}` : '';
        const pricePart = ` (${formatPrice(options.service.price, options.service.priceUnit)})`;
        return `${options.service.title}${cityPart}${pricePart} — ${base}`;
      }
      return `Détail de l'offre — ${base}`;
    case Screen.ProviderDashboard:
      return `Demandes de services — ${base}`;
    case Screen.Offer:
      return `Proposer un service — ${base}`;
    case Screen.RequestService:
      return `Publier une demande — ${base}`;
    case Screen.Messages:
    case Screen.Chat:
      return `Messagerie — ${base}`;
    case Screen.Profile:
      return `Mon profil — ${base}`;
    case Screen.HelpCenter:
      return `Centre d'aide & FAQ — ${base}`;
    case Screen.TrustSafety:
      return `Confiance & sécurité — ${base}`;
    case Screen.ProviderProfile:
      return `Profil prestataire — ${base}`;
    case Screen.Legal:
      return `Mentions légales, CGU & Confidentialité — ${base}`;
    case Screen.ForgotPassword:
    case Screen.ResetPassword:
      return `Réinitialisation du mot de passe — ${base}`;
    case Screen.TrustSafety:
      return "Découvrez nos règles de confiance, sécurité, paiement direct, modération et conseils pour les catégories sensibles sur Tidjob Lokal.";
    case Screen.ProviderProfile:
      return "Consultez le profil public, les vérifications, les annonces et les avis clients de ce prestataire sur Tidjob Lokal.";
    default:
      return base;
  }
}

/**
 * Computes a unique meta description for the active screen.
 */
export function getDescriptionForScreen(
  screen: Screen,
  options?: {
    service?: Service | null;
    category?: string;
    city?: string;
  }
): string {
  switch (screen) {
    case Screen.ServiceDetail:
      if (options?.service) {
        const city = options.service.city ? ` à ${options.service.city}` : '';
        const price = formatPrice(options.service.price, options.service.priceUnit);
        return `${options.service.title}${city} — ${price}. ${options.service.description.slice(0, 120)}... Contact direct sur Tidjob Lokal.`;
      }
      return "Consultez cette offre de service entre particuliers sur Tidjob Lokal.";
    case Screen.Find: {
      const cat = options?.category && options.category !== 'Tous' ? ` en ${options.category}` : '';
      const city = options?.city ? ` à ${options.city}` : '';
      return `Découvrez les prestataires locaux${cat}${city} sur Tidjob Lokal. Inscription gratuite et contact direct sans commission.`;
    }
    case Screen.ProviderDashboard:
      return "Consultez les demandes de services locales près de chez vous et répondez directement aux particuliers sur Tidjob Lokal.";
    case Screen.Offer:
      return "Proposez vos services gratuitement sur Tidjob Lokal : ménage, bricolage, jardinage, cours, beauté. Sans commission.";
    case Screen.RequestService:
      return "Publiez gratuitement votre demande de service sur Tidjob Lokal et recevez des propositions de prestataires locaux.";
    case Screen.TrustSafety:
      return "Découvrez nos règles de confiance, sécurité, paiement direct, modération et conseils pour les catégories sensibles sur Tidjob Lokal.";
    case Screen.ProviderProfile:
      return "Consultez le profil public, les vérifications, les annonces et les avis clients de ce prestataire sur Tidjob Lokal.";
    default:
      return "Trouvez de l'aide ou proposez vos services entre particuliers près de chez vous : ménage, bricolage, jardinage, cours, beauté. Inscription gratuite et sans commission.";
  }
}
