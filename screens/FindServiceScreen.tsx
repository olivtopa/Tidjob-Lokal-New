import React, { useState, useMemo, useEffect } from 'react';
import { LocationFilter, Screen, Service, User } from '../types';
import { API_BASE_URL, SERVICE_CATEGORIES } from '../constants';
import LocationAutocomplete from '../components/LocationAutocomplete';
import { trackEvent } from '../utils/analytics';
import {
  normalizeText,
  formatPrice,
  formatRelativeDate,
  getSynonymTerms,
  haversineDistanceKm,
  formatDistance,
} from '../utils/formatters';

interface FindServiceScreenProps {
  services: Service[];
  isLoading?: boolean;
  navigateTo: (screen: Screen) => void;
  onSelectService: (service: Service) => void;
  onCreatePrefilledRequest?: (query: string, category: string, location: LocationFilter | null) => void;
  initialCategory?: string;
  user?: User | null;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  filterLocation?: LocationFilter | null;
  onLocationChange?: (loc: LocationFilter | null) => void;
}

type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'distance';
const RADIUS_OPTIONS = [5, 10, 25, 0]; // 0 = Toute la zone / département

const ServiceCard: React.FC<{
  service: Service;
  distanceKm: number | null;
  onSelect: (service: Service) => void;
}> = ({ service, distanceKm, onSelect }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const distanceLabel = formatDistance(distanceKm);
  const relativeDate = formatRelativeDate(service.createdAt);

  return (
    <div
      onClick={() => onSelect(service)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(service);
        }
      }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden mb-4 cursor-pointer hover:shadow-xl transition-shadow"
    >
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-teal-600">{service.category}</p>
          {relativeDate && <span className="text-xs text-gray-400">{relativeDate}</span>}
        </div>
        <h3 className="text-lg font-bold text-gray-900 mt-1">{service.title}</h3>
        {(service.city || service.department) && (
          <div className="flex items-center flex-wrap gap-x-2 mt-1 text-xs text-teal-600 font-medium mb-1">
            <span className="inline-flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {service.city ? `${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}` : service.department}
            </span>
            {distanceLabel && (
              <span className="text-[11px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-semibold">
                à {distanceLabel}
              </span>
            )}
          </div>
        )}
        <div className="mt-2 text-gray-600 text-sm">
          <p className={isExpanded ? 'whitespace-pre-line' : 'line-clamp-2 whitespace-pre-line'}>{service.description}</p>
          {service.description && service.description.length > 80 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="text-teal-600 font-medium text-xs mt-1 hover:underline focus:outline-none"
            >
              {isExpanded ? 'Voir moins' : 'Voir plus'}
            </button>
          )}
        </div>
        <div className="flex items-center justify-between mt-4 gap-2">
          <div className="flex items-center min-w-0 gap-2">
            <img src={service.provider.avatarUrl} alt={service.provider.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
            <div className="min-w-0">
              <span className="text-sm font-medium text-gray-700 truncate block">{service.provider.name}</span>
              {service.provider.accountType === 'pro' && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">
                  Pro
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`font-bold ${
                service.price && service.price > 0 && service.priceUnit !== 'devis'
                  ? 'text-base text-gray-900'
                  : 'text-xs text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg'
              }`}
            >
              {formatPrice(service.price, service.priceUnit)}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(service);
              }}
              className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg transition-colors hover:bg-teal-600 text-sm"
            >
              Voir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FindServiceScreen: React.FC<FindServiceScreenProps> = ({
  services,
  isLoading = false,
  navigateTo,
  onSelectService,
  onCreatePrefilledRequest,
  initialCategory,
  user,
  searchTerm: propSearchTerm,
  onSearchChange,
  filterLocation: propFilterLocation,
  onLocationChange,
}) => {
  const [internalSearchTerm, setInternalSearchTerm] = useState('');
  const searchTerm = propSearchTerm !== undefined ? propSearchTerm : internalSearchTerm;
  const handleSearchChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearchTerm(val);
    }
  };
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'Tous');
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  // Empty-state email alert form
  const [alertEmail, setAlertEmail] = useState(user?.email || '');
  const [alertStatus, setAlertStatus] = useState<'idle' | 'submitting' | 'saved' | 'error'>('idle');
  const [alertFeedback, setAlertFeedback] = useState('');

  // Location Filter State (synchronized with AppHeader when props are provided)
  const [internalFilterLocation, setInternalFilterLocation] = useState<LocationFilter | null>(() => {
    if (user?.city && user?.zipCode && user?.department) {
      return { city: user.city, zipCode: user.zipCode, department: user.department };
    }
    return null;
  });
  const filterLocation = propFilterLocation !== undefined ? propFilterLocation : internalFilterLocation;
  const setFilterLocation = (loc: LocationFilter | null) => {
    if (onLocationChange) {
      onLocationChange(loc);
    } else {
      setInternalFilterLocation(loc);
    }
  };

  useEffect(() => {
    setSelectedCategory(initialCategory || 'Tous');
  }, [initialCategory]);

  useEffect(() => {
    if (user?.email && !alertEmail) {
      setAlertEmail(user.email);
    }
  }, [user, alertEmail]);

  const categories = useMemo(() => {
    const existing = services.map((s) => s.category);
    const all = new Set(['Tous', ...SERVICE_CATEGORIES.map((c) => c.name), ...existing]);
    return Array.from(all);
  }, [services]);

  const filteredWithDistance = useMemo(() => {
    const tokens = normalizeText(searchTerm.trim()).split(/\s+/).filter(Boolean);

    const matched = services
      .map((service) => {
        const distanceKm =
          filterLocation?.latitude && filterLocation?.longitude && service.latitude && service.longitude
            ? haversineDistanceKm(filterLocation.latitude, filterLocation.longitude, service.latitude, service.longitude)
            : null;
        return { service, distanceKm };
      })
      .filter(({ service, distanceKm }) => {
        const matchesCategory = selectedCategory === 'Tous' || service.category === selectedCategory;

        let matchesSearch = true;
        if (tokens.length > 0) {
          const searchableText = normalizeText(
            [
              service.title,
              service.description,
              service.category,
              service.provider?.name,
              service.city,
              service.zipCode,
              service.department,
            ]
              .filter(Boolean)
              .join(' ')
          );

          // Every token (or one of its synonyms) must match
          matchesSearch = tokens.every((token) => {
            const synonyms = getSynonymTerms(token);
            return synonyms.some((syn) => searchableText.includes(syn));
          });
        }

        let matchesLocation = true;
        if (filterLocation) {
          if (radiusKm > 0 && distanceKm !== null) {
            matchesLocation = distanceKm <= radiusKm;
          } else if (radiusKm === 0) {
            // Department-wide fallback when "Toute la zone" is selected
            if (service.department && filterLocation.department) {
              matchesLocation =
                normalizeText(service.department).includes(normalizeText(filterLocation.department)) ||
                normalizeText(filterLocation.department).includes(normalizeText(service.department));
            } else {
              matchesLocation = true;
            }
          } else if (service.city) {
            matchesLocation = normalizeText(service.city) === normalizeText(filterLocation.city);
          } else if (service.department) {
            matchesLocation =
              normalizeText(service.department).includes(normalizeText(filterLocation.department)) ||
              normalizeText(filterLocation.department).includes(normalizeText(service.department));
          } else {
            matchesLocation = false;
          }
        }

        return matchesCategory && matchesSearch && matchesLocation;
      });

    // Sort results
    return matched.sort((a, b) => {
      if (sortBy === 'price_asc') {
        const pa = a.service.price && a.service.price > 0 ? a.service.price : Number.MAX_SAFE_INTEGER;
        const pb = b.service.price && b.service.price > 0 ? b.service.price : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortBy === 'price_desc') {
        const pa = a.service.price && a.service.price > 0 ? a.service.price : -1;
        const pb = b.service.price && b.service.price > 0 ? b.service.price : -1;
        return pb - pa;
      }
      if (sortBy === 'distance') {
        const da = a.distanceKm !== null ? a.distanceKm : Number.MAX_SAFE_INTEGER;
        const db = b.distanceKm !== null ? b.distanceKm : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      // Default: most recent first
      const ta = a.service.createdAt ? new Date(a.service.createdAt).getTime() : 0;
      const tb = b.service.createdAt ? new Date(b.service.createdAt).getTime() : 0;
      return tb - ta;
    });
  }, [services, searchTerm, selectedCategory, filterLocation, radiusKm, sortBy]);

  // Track debounced search events (including zero-result searches)
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed && selectedCategory === 'Tous' && !filterLocation) return;
    const timer = setTimeout(() => {
      trackEvent('search', {
        query: trimmed || undefined,
        category: selectedCategory !== 'Tous' ? selectedCategory : undefined,
        city: filterLocation?.city,
        resultCount: filteredWithDistance.length,
        userId: user?.id,
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, filterLocation, filteredWithDistance.length, user?.id]);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setAlertStatus('submitting');
    setAlertFeedback('');
    try {
      const response = await fetch(`${API_BASE_URL}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: alertEmail.trim(),
          query: searchTerm.trim() || undefined,
          category: selectedCategory !== 'Tous' ? selectedCategory : undefined,
          city: filterLocation?.city,
          zipCode: filterLocation?.zipCode,
          department: filterLocation?.department,
          radiusKm: radiusKm || 25,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement de l'alerte.");
      }
      setAlertStatus('saved');
      setAlertFeedback(data.message || 'Alerte créée ! Vous serez prévenu dès qu’une offre arrive.');
      trackEvent('alert_created', {
        query: searchTerm.trim() || undefined,
        category: selectedCategory !== 'Tous' ? selectedCategory : undefined,
        city: filterLocation?.city,
        userId: user?.id,
      });
    } catch (err: any) {
      setAlertStatus('error');
      setAlertFeedback(err.message || 'Impossible de créer l’alerte pour le moment.');
    }
  };

  return (
    <div className="p-4 bg-gray-100 min-h-full pb-24">
      <h1 className="text-3xl font-bold text-gray-900 pt-2">Trouver une prestation</h1>

      {/* Unified Location + Radius Control */}
      <div className="my-4 space-y-2.5">
        <div className="relative z-20">
          <LocationAutocomplete
            value={filterLocation ? `${filterLocation.city} (${filterLocation.zipCode})` : ''}
            onSelect={(loc) => setFilterLocation(loc)}
            onClear={() => setFilterLocation(null)}
            placeholder="Filtrer par ville ou code postal..."
          />
        </div>

        {filterLocation && (
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 font-medium">Rayon :</span>
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRadiusKm(r)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                    radiusKm === r
                      ? 'bg-teal-600 text-white'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {r === 0 ? 'Département' : `${r} km`}
                </button>
              ))}
            </div>
            <button
              onClick={() => setFilterLocation(null)}
              className="text-xs text-red-500 hover:underline font-medium"
            >
              Effacer ({filterLocation.city})
            </button>
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex overflow-x-auto pb-3 mb-2 scrollbar-hide -mx-4 px-4">
        <div className="flex space-x-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Result count + Sort */}
      <div className="flex items-center justify-between gap-2 mb-3 px-1 flex-wrap">
        <div className="flex items-center gap-2">
          <p className="text-xs font-medium text-gray-500">
            {filteredWithDistance.length}{' '}
            {filteredWithDistance.length > 1 ? 'offres disponibles' : 'offre disponible'}
            {searchTerm.trim() ? ` pour « ${searchTerm.trim()} »` : ''}
            {filterLocation ? ` à ${filterLocation.city}` : ''}
          </p>
          {(selectedCategory !== 'Tous' || filterLocation || searchTerm.trim() !== '') && (
            <button
              onClick={() => {
                setSelectedCategory('Tous');
                setFilterLocation(null);
                handleSearchChange('');
              }}
              className="text-xs text-teal-600 font-semibold hover:underline"
            >
              Réinitialiser
            </button>
          )}
        </div>

        <select
          aria-label="Trier les offres"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="text-xs bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-teal-400"
        >
          <option value="recent">Plus récentes</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
          {filterLocation && <option value="distance">Plus proches</option>}
        </select>
      </div>

      {/* Services list, localized skeletons, or actionable empty state */}
      <div>
        {isLoading && services.length === 0 ? (
          <div className="space-y-4" aria-label="Chargement des offres">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse space-y-3">
                <div className="h-3 w-24 bg-gray-200 rounded"></div>
                <div className="h-5 w-3/4 bg-gray-200 rounded"></div>
                <div className="h-3 w-full bg-gray-100 rounded"></div>
                <div className="flex justify-between items-center pt-2">
                  <div className="h-8 w-28 bg-gray-200 rounded-full"></div>
                  <div className="h-8 w-20 bg-teal-100 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredWithDistance.length > 0 ? (
          filteredWithDistance.map(({ service, distanceKm }) => (
            <ServiceCard key={service.id} service={service} distanceKm={distanceKm} onSelect={onSelectService} />
          ))
        ) : (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm mt-4 space-y-4">
            <div>
              <p className="text-gray-800 font-bold text-base">Aucun prestataire trouvé pour cette recherche</p>
              <p className="text-gray-500 text-sm mt-1">
                {filterLocation
                  ? `Aucune offre trouvée autour de ${filterLocation.city}${radiusKm > 0 ? ` (${radiusKm} km)` : ''} pour le moment.`
                  : 'Essayez un autre mot-clé ou publiez votre besoin gratuitement.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2 justify-center">
              {filterLocation && radiusKm > 0 && radiusKm < 25 && (
                <button
                  type="button"
                  onClick={() => setRadiusKm(25)}
                  className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-sm font-semibold transition-colors"
                >
                  Élargir à 25 km
                </button>
              )}
              {filterLocation && radiusKm === 25 && (
                <button
                  type="button"
                  onClick={() => setRadiusKm(0)}
                  className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-sm font-semibold transition-colors"
                >
                  Élargir au département
                </button>
              )}
              {(selectedCategory !== 'Tous' || filterLocation || searchTerm.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Tous');
                    setFilterLocation(null);
                    handleSearchChange('');
                  }}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors"
                >
                  Réinitialiser les filtres
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (onCreatePrefilledRequest) {
                    onCreatePrefilledRequest(searchTerm.trim(), selectedCategory, filterLocation);
                  } else {
                    navigateTo(Screen.RequestService);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
              >
                Publier ma demande
              </button>
            </div>

            {/* Email alert anti-empty-market mechanism */}
            <div className="border-t border-gray-100 pt-4 text-left">
              <p className="text-xs font-bold text-gray-700 mb-1">
                Prévenez-moi quand un prestataire arrive
              </p>
              <p className="text-xs text-gray-500 mb-2.5">
                Recevez un email dès qu'une nouvelle offre correspond à votre recherche.
              </p>
              {alertStatus === 'saved' ? (
                <p className="text-xs font-semibold text-teal-700 bg-teal-50 p-3 rounded-xl">
                  ✓ {alertFeedback}
                </p>
              ) : (
                <form onSubmit={handleCreateAlert} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="votre@email.fr"
                    aria-label="Email pour l'alerte"
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                  <button
                    type="submit"
                    disabled={alertStatus === 'submitting'}
                    className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition shrink-0 disabled:opacity-50"
                  >
                    {alertStatus === 'submitting' ? '...' : 'Créer alerte'}
                  </button>
                </form>
              )}
              {alertStatus === 'error' && (
                <p className="text-xs text-red-600 mt-1.5">{alertFeedback}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Button for Offering Service */}
      <button
        onClick={() => navigateTo(Screen.Offer)}
        className="fixed bottom-20 right-4 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-full shadow-lg flex items-center transition transform hover:scale-105 z-30"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Proposer un service
      </button>
    </div>
  );
};

export default FindServiceScreen;
