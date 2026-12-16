import { Screen, Service } from '../types';

export interface ParsedRoute {
  screen: Screen;
  serviceId?: string;
  category?: string;
  searchQuery?: string;
}

/**
 * Returns the canonical URL path for a given screen (and optional service/category).
 */
export function getPathForScreen(
  screen: Screen,
  options?: { serviceId?: string; category?: string }
): string {
  switch (screen) {
    case Screen.Landing:
      return '/';
    case Screen.Home:
      return '/accueil';
    case Screen.Find: {
      if (options?.category && options.category !== 'Tous') {
        return `/offres?categorie=${encodeURIComponent(options.category)}`;
      }
      return '/offres';
    }
    case Screen.ServiceDetail:
      return options?.serviceId ? `/offres/${encodeURIComponent(options.serviceId)}` : '/offres';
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
    case Screen.Legal:
      return '/mentions-legales';
    case Screen.ForgotPassword:
      return '/mot-de-passe-oublie';
    case Screen.ResetPassword:
      return `/reset-password${window.location.search || ''}`;
    case Screen.Dashboard:
      return '/admin';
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
    const serviceId = decodeURIComponent(cleanPath.slice('/offres/'.length));
    if (serviceId) {
      return { screen: Screen.ServiceDetail, serviceId };
    }
    return { screen: Screen.Find };
  }
  if (cleanPath === '/demandes') {
    return { screen: Screen.ProviderDashboard };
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
        return `${options.service.title}${cityPart} — ${base}`;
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
    case Screen.Legal:
      return `Mentions légales, CGU & Confidentialité — ${base}`;
    case Screen.ForgotPassword:
    case Screen.ResetPassword:
      return `Réinitialisation du mot de passe — ${base}`;
    default:
      return base;
  }
}
