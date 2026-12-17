import React, { useState, useEffect, useMemo } from 'react';
import { LocationFilter, Screen, ServiceRequest, User } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import LocationAutocomplete from '../components/LocationAutocomplete';
import {
  formatPrice,
  formatRelativeDate,
  formatDesiredDate,
  normalizeText,
  haversineDistanceKm,
  formatDistance,
} from '../utils/formatters';

interface ProviderDashboardScreenProps {
  serviceRequests: ServiceRequest[];
  isLoading?: boolean;
  navigateTo: (screen: Screen) => void;
  onRespond: (request: ServiceRequest, initialMessage: string) => void;
  initialCategory?: string;
  user?: User | null;
  filterLocation?: LocationFilter | null;
  onLocationChange?: (loc: LocationFilter | null) => void;
}

const RequestCard: React.FC<{
  request: ServiceRequest;
  distanceKm: number | null;
  onRespond: (request: ServiceRequest, initialMessage: string) => void;
}> = ({ request, distanceKm, onRespond }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const distanceLabel = formatDistance(distanceKm);
  const desiredLabel = formatDesiredDate(request.desiredDate);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-teal-600">{request.category}</p>
        {desiredLabel && (
          <span className="text-[11px] font-semibold bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full">
            {desiredLabel}
          </span>
        )}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mt-1 break-words">{request.title}</h3>
      {(request.city || request.department) && (
        <div className="flex items-center flex-wrap gap-x-2 mt-1 text-xs text-teal-600 font-medium mb-1">
          <span className="inline-flex items-center">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {request.city ? `${request.city}${request.zipCode ? ` (${request.zipCode})` : ''}` : request.department}
          </span>
          {distanceLabel && (
            <span className="text-[11px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-semibold">
              à {distanceLabel}
            </span>
          )}
        </div>
      )}
      <div className="mt-2 text-gray-600 text-sm">
        <p className={isExpanded ? 'whitespace-pre-line' : 'line-clamp-2 whitespace-pre-line'}>{request.description}</p>
        {request.description && request.description.length > 80 && (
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
      <div className="flex items-center justify-between mt-4 border-t border-gray-100 pt-3">
        <div className="flex items-center">
          <img src={request.client.avatarUrl} alt={request.client.name} className="w-8 h-8 rounded-full object-cover" />
          <span className="ml-2 text-sm font-medium text-gray-700">{request.client.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {request.budget !== undefined && request.budget > 0 && (
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
              Budget : {formatPrice(request.budget)}
            </span>
          )}
          <span className="text-xs text-gray-400">
            {formatRelativeDate(request.createdAt || request.postedAt)}
          </span>
        </div>
      </div>
      <button
        onClick={() => onRespond(request, 'Bonjour, je suis intéressé par votre demande.')}
        className="w-full mt-3 bg-teal-500 text-white font-bold py-2 px-5 rounded-lg transition-colors hover:bg-teal-600 text-sm"
      >
        Répondre à la demande
      </button>
    </div>
  );
};

const ProviderDashboardScreen: React.FC<ProviderDashboardScreenProps> = ({
  serviceRequests,
  isLoading = false,
  navigateTo,
  onRespond,
  initialCategory,
  user,
  filterLocation: propFilterLocation,
  onLocationChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'Tous');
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

  const filteredRequests = useMemo(() => {
    return serviceRequests
      .map((req) => ({
        req,
        distanceKm:
          filterLocation?.latitude && filterLocation?.longitude && req.latitude && req.longitude
            ? haversineDistanceKm(filterLocation.latitude, filterLocation.longitude, req.latitude, req.longitude)
            : null,
      }))
      .filter(({ req }) => {
        const matchesCategory = selectedCategory === 'Tous' || req.category === selectedCategory;
        let matchesLocation = true;
        if (filterLocation) {
          if (req.city) {
            matchesLocation = normalizeText(req.city) === normalizeText(filterLocation.city);
          } else if (req.department) {
            matchesLocation =
              normalizeText(req.department).includes(normalizeText(filterLocation.department)) ||
              normalizeText(filterLocation.department).includes(normalizeText(req.department));
          } else {
            matchesLocation = false;
          }
        }
        return matchesCategory && matchesLocation;
      });
  }, [serviceRequests, selectedCategory, filterLocation]);

  const categories = useMemo(() => {
    const existing = serviceRequests.map((r) => r.category);
    const staticNames = SERVICE_CATEGORIES.map((c) => c.name);
    const allNames = Array.from(new Set(['Tous', ...staticNames, ...existing]));

    return allNames.map((name, index) => {
      const staticCat = SERVICE_CATEGORIES.find((c) => c.name === name);
      return {
        id: staticCat ? staticCat.id : `custom-${index}`,
        name,
        icon: staticCat ? staticCat.icon : () => null,
      };
    });
  }, [serviceRequests]);

  return (
    <div className="p-4 bg-gray-100 min-h-full pb-24">
      <h1 className="text-3xl font-bold text-gray-900 pt-4 mb-4">Demandes de services</h1>

      {/* Location Filter */}
      <div className="mb-4 relative z-20">
        <LocationAutocomplete
          value={filterLocation ? `${filterLocation.city} (${filterLocation.zipCode})` : ''}
          onSelect={(loc) => setFilterLocation(loc)}
          onClear={() => setFilterLocation(null)}
          placeholder="Filtrer par ville ou code postal..."
        />
        {filterLocation && (
          <button
            onClick={() => setFilterLocation(null)}
            className="text-xs text-red-500 mt-1 hover:underline"
          >
            Effacer le filtre lieu ({filterLocation.city})
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex overflow-x-auto pb-4 mb-2 scrollbar-hide -mx-4 px-4">
        <div className="flex space-x-2">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCategory === cat.name
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {isLoading && serviceRequests.length === 0 ? (
        <div className="space-y-4" aria-label="Chargement des demandes">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse space-y-3">
              <div className="h-3 w-24 bg-gray-200 rounded"></div>
              <div className="h-5 w-3/4 bg-gray-200 rounded"></div>
              <div className="h-3 w-full bg-gray-100 rounded"></div>
              <div className="h-9 w-full bg-teal-100 rounded-lg"></div>
            </div>
          ))}
        </div>
      ) : filteredRequests.length > 0 ? (
        <div>
          {filteredRequests.map(({ req, distanceKm }) => (
            <RequestCard key={req.id} request={req} distanceKm={distanceKm} onRespond={onRespond} />
          ))}
        </div>
      ) : (
        <div className="text-center pt-16 bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-700">Aucune demande pour le moment</h2>
          <p className="text-gray-500 text-sm mt-1">
            {selectedCategory === 'Tous' && !filterLocation
              ? 'Les nouvelles demandes de service apparaîtront ici.'
              : 'Aucune demande ne correspond à vos filtres.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {(selectedCategory !== 'Tous' || filterLocation) && (
              <button
                onClick={() => {
                  setSelectedCategory('Tous');
                  setFilterLocation(null);
                }}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold"
              >
                Réinitialiser les filtres
              </button>
            )}
            <button
              onClick={() => navigateTo(Screen.RequestService)}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
            >
              Publier une demande
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button for Posting Request */}
      <button
        onClick={() => navigateTo(Screen.RequestService)}
        className="fixed bottom-20 right-4 bg-teal-800 hover:bg-teal-900 text-white font-bold py-3 px-4 rounded-full shadow-lg flex items-center transition transform hover:scale-105 z-30"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Publier une demande
      </button>
    </div>
  );
};

export default ProviderDashboardScreen;
