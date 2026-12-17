import React, { useEffect, useState } from 'react';
import { Screen, User, Service } from '../types';
import { API_BASE_URL } from '../constants';
import { formatPrice } from '../utils/formatters';

interface ProviderServicesScreenProps {
  user: User;
  navigateTo: (screen: Screen) => void;
  onSelectService: (service: Service) => void;
}

const MyServiceCard: React.FC<{
  service: Service;
  onSelectService: (service: Service) => void;
  onRenew: (serviceId: string) => Promise<void>;
  isRenewing: boolean;
}> = ({ service, onSelectService, onRenew, isRenewing }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const now = Date.now();
  const expiresMs = service.expiresAt ? new Date(service.expiresAt).getTime() : null;
  const daysLeft = expiresMs !== null ? Math.ceil((expiresMs - now) / (1000 * 60 * 60 * 24)) : null;
  const isExpired = daysLeft !== null && daysLeft <= 0;
  const isExpiringSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 10;

  return (
    <div
      onClick={() => onSelectService(service)}
      className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-center gap-2 mb-2">
        <span className="bg-teal-50 text-teal-800 text-xs font-semibold px-2 py-0.5 rounded inline-block">
          {service.category}
        </span>
        {isExpired ? (
          <span className="bg-red-100 text-red-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
            Expirée
          </span>
        ) : isExpiringSoon ? (
          <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
            Expire dans {daysLeft} j
          </span>
        ) : daysLeft !== null ? (
          <span className="text-[11px] text-gray-400">Active ({daysLeft} j restants)</span>
        ) : null}
      </div>

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold text-gray-800">{service.title}</h3>
        <span className="text-sm font-extrabold text-teal-700 shrink-0">
          {formatPrice(service.price, service.priceUnit)}
        </span>
      </div>

      <div className="mt-1 text-gray-500 text-sm">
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

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
        <span className="text-xs text-gray-400">
          {service.city ? `${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}` : 'Localisation non précisée'}
        </span>
        <button
          type="button"
          disabled={isRenewing}
          onClick={(e) => {
            e.stopPropagation();
            onRenew(String(service.id));
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
            isExpired || isExpiringSoon
              ? 'bg-teal-600 hover:bg-teal-700 text-white'
              : 'bg-teal-50 hover:bg-teal-100 text-teal-700'
          }`}
        >
          {isRenewing ? 'Renouvellement...' : '↻ Renouveler (+60 j)'}
        </button>
      </div>
    </div>
  );
};

const ProviderServicesScreen: React.FC<ProviderServicesScreenProps> = ({ user, navigateTo, onSelectService }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [renewingId, setRenewingId] = useState<string | null>(null);

  const fetchMyServices = async () => {
    try {
      const token = localStorage.getItem('jwtToken');
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const response = await fetch(`${API_BASE_URL}/services?providerId=${user.id}`, { headers });
      if (!response.ok) {
        throw new Error('Impossible de récupérer vos services.');
      }
      const data = await response.json();
      setServices(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyServices();
  }, [user.id]);

  const handleRenew = async (serviceId: string) => {
    setRenewingId(serviceId);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/services/${encodeURIComponent(serviceId)}/renew`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        const updated = await res.json();
        setServices((prev) =>
          prev.map((s) =>
            String(s.id) === String(serviceId)
              ? { ...s, expiresAt: updated.expiresAt, lastRenewedAt: updated.lastRenewedAt }
              : s
          )
        );
      }
    } finally {
      setRenewingId(null);
    }
  };

  return (
    <div className="bg-gray-100 min-h-full pb-24">
      <div className="bg-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <button onClick={() => navigateTo(Screen.Profile)} className="text-gray-600 mr-4" aria-label="Retour">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-800">Mes Services</h1>
        </div>
        <button
          onClick={() => navigateTo(Screen.Offer)}
          className="text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg"
        >
          + Nouvelle offre
        </button>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white p-4 rounded-xl h-28"></div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        ) : services.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm">
            <span className="text-4xl block mb-2">🛠️</span>
            <p className="text-gray-500 text-lg">Vous ne proposez aucun service.</p>
            <button
              onClick={() => navigateTo(Screen.Offer)}
              className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-lg font-medium hover:bg-teal-600 transition"
            >
              Proposer un service
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service) => (
              <MyServiceCard
                key={service.id}
                service={service}
                onSelectService={onSelectService}
                onRenew={handleRenew}
                isRenewing={renewingId === String(service.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderServicesScreen;
