import React, { useState, useMemo, useEffect } from 'react';
import { Screen, Service, User } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import SearchIcon from '../components/icons/SearchIcon';
import LocationAutocomplete from '../components/LocationAutocomplete';
import { normalizeText, formatPrice } from '../utils/formatters';

interface LocationFilter {
  city: string;
  zipCode: string;
  department: string;
}

interface FindServiceScreenProps {
  services: Service[];
  navigateTo: (screen: Screen) => void;
  onSelectService: (service: Service) => void;
  initialCategory?: string;
  user?: User | null;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  filterLocation?: LocationFilter | null;
  onLocationChange?: (loc: LocationFilter | null) => void;
}

const ServiceCard: React.FC<{ service: Service; onSelect: (service: Service) => void; }> = ({ service, onSelect }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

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
        <p className="text-sm font-semibold text-teal-600">{service.category}</p>
        <h3 className="text-lg font-bold text-gray-900 mt-1">{service.title}</h3>
        {(service.city || service.department) && (
          <div className="flex items-center mt-1 text-xs text-teal-600 font-medium mb-1">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {service.city ? `${service.city} (${service.zipCode})` : service.department}
          </div>
        )}
        <div className="mt-2 text-gray-600 text-sm">
          <p className={isExpanded ? "whitespace-pre-line" : "line-clamp-2 whitespace-pre-line"}>{service.description}</p>
          {(service.description && service.description.length > 80) && (
            <button
              onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
              className="text-teal-600 font-medium text-xs mt-1 hover:underline focus:outline-none"
            >
              {isExpanded ? "Voir moins" : "Voir plus"}
            </button>
          )}
        </div>
        <div className="flex items-center justify-between mt-4 gap-2">
          <div className="flex items-center min-w-0">
            <img src={service.provider.avatarUrl} alt={service.provider.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
            <span className="ml-2 text-sm font-medium text-gray-700 truncate">{service.provider.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className={`font-bold ${service.price && service.price > 0 ? 'text-lg text-gray-900' : 'text-sm text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg'}`}>
              {formatPrice(service.price)}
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
  navigateTo,
  onSelectService,
  initialCategory,
  user,
  searchTerm: propSearchTerm,
  onSearchChange,
  filterLocation: propFilterLocation,
  onLocationChange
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

  const categories = useMemo(() => {
    const existing = services.map(s => s.category);
    const all = new Set(['Tous', ...SERVICE_CATEGORIES.map(c => c.name), ...existing]);
    return Array.from(all);
  }, [services]);

  const filteredServices = useMemo(() => {
    const normalizedQuery = normalizeText(searchTerm.trim());

    return services.filter(service => {
      const matchesCategory = selectedCategory === 'Tous' || service.category === selectedCategory;
      const matchesSearch = normalizedQuery === '' ||
        normalizeText(service.title).includes(normalizedQuery) ||
        normalizeText(service.description).includes(normalizedQuery) ||
        normalizeText(service.category).includes(normalizedQuery) ||
        normalizeText(service.provider.name).includes(normalizedQuery) ||
        (service.city ? normalizeText(service.city).includes(normalizedQuery) : false);

      let matchesLocation = true;
      if (filterLocation) {
        if (service.city) {
          matchesLocation = normalizeText(service.city) === normalizeText(filterLocation.city);
        } else if (service.department) {
          matchesLocation = normalizeText(service.department).includes(normalizeText(filterLocation.department)) ||
            normalizeText(filterLocation.department).includes(normalizeText(service.department));
        } else {
          matchesLocation = false;
        }
      }

      return matchesCategory && matchesSearch && matchesLocation;
    });
  }, [services, searchTerm, selectedCategory, filterLocation]);

  return (
    <div className="p-4 bg-gray-100 min-h-full">
      <h1 className="text-3xl font-bold text-gray-900 pt-4">Trouver une prestation</h1>

      <div className="my-4 space-y-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Ex: 'Tonte de pelouse'"
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-900 placeholder-gray-500"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
        </div>

        {/* Location Filter */}
        <div className="relative z-20">
          <LocationAutocomplete
            value={filterLocation ? `${filterLocation.city} (${filterLocation.zipCode})` : ''}
            onSelect={(loc) => setFilterLocation(loc)}
            onClear={() => setFilterLocation(null)}
            placeholder="Filtrer par ville..."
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
      </div>

      {/* Category Filter Pills */}
      <div className="flex overflow-x-auto pb-4 mb-2 scrollbar-hide -mx-4 px-4">
        <div className="flex space-x-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${selectedCategory === category
                ? 'bg-teal-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-3 px-1">
        <p className="text-xs font-medium text-gray-500">
          {filteredServices.length} {filteredServices.length > 1 ? 'offres disponibles' : 'offre disponible'}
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

      <div>
        {filteredServices.length > 0 ? (
          filteredServices.map(service => <ServiceCard key={service.id} service={service} onSelect={onSelectService} />)
        ) : (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm mt-4">
            <p className="text-gray-800 font-semibold">Aucun service ne correspond à votre recherche</p>
            <p className="text-gray-500 text-sm mt-1">
              {filterLocation
                ? `Aucune offre trouvée à ${filterLocation.city} pour le moment.`
                : 'Essayez un autre mot-clé ou élargissez vos critères.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center mt-4">
              {(selectedCategory !== 'Tous' || filterLocation || searchTerm.trim() !== '') && (
                <button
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
                onClick={() => navigateTo(Screen.RequestService)}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
              >
                Publier une demande
              </button>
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
