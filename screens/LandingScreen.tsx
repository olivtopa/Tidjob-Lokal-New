import React, { useState } from 'react';
import { Screen, Service } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import { formatPrice } from '../utils/formatters';

interface LandingScreenProps {
  navigateTo: (screen: Screen) => void;
  services?: Service[];
  onSelectService?: (service: Service) => void;
  onSelectCategory?: (category: string) => void;
  onQuickSearch?: (query: string) => void;
}

const LandingScreen: React.FC<LandingScreenProps> = ({
  navigateTo,
  services = [],
  onSelectService,
  onSelectCategory,
  onQuickSearch,
}) => {
  const [quickQuery, setQuickQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch(quickQuery.trim());
    } else {
      navigateTo(Screen.Find);
    }
  };

  const featuredServices = services.slice(0, 3);

  return (
    <div className="min-h-full bg-gray-950 text-white relative overflow-y-auto">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/50 via-gray-900 to-gray-950 pointer-events-none"></div>

      <div className="relative z-10 px-5 pt-8 pb-10 flex flex-col gap-6">
        {/* Hero */}
        <div className="text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-lg overflow-hidden">
            <img src="/logo.jpg" alt="Tidjob Lokal Logo" className="w-full h-full object-cover" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-3">
            100 % gratuit · Sans commission · Paiement direct
          </span>

          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            Tidjob Lokal
          </h1>
          <p className="text-base font-medium text-teal-300 mb-3">
            Trouvez de l'aide ou proposez vos services près de chez vous
          </p>
          <p className="text-sm text-gray-300 max-w-sm leading-relaxed">
            Mise en relation directe entre voisins et prestataires locaux pour tous vos besoins du quotidien.
          </p>
        </div>

        {/* Quick Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Ex : Ménage, Bricolage, Jardinage..."
            aria-label="Rechercher un service"
            className="flex-1 px-4 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-md"
          />
          <button
            type="submit"
            className="px-4 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-sm transition shadow-md shrink-0"
          >
            Chercher
          </button>
        </form>

        {/* Primary & Secondary CTAs */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => navigateTo(Screen.Find)}
              className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-3 rounded-xl text-sm transition shadow-md"
            >
              Voir les offres
            </button>
            <button
              onClick={() => navigateTo(Screen.ProviderDashboard)}
              className="bg-teal-800/90 hover:bg-teal-800 text-white font-bold py-3 px-3 rounded-xl text-sm transition border border-teal-700"
            >
              Voir les demandes
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => navigateTo(Screen.Offer)}
              className="bg-white/10 hover:bg-white/15 text-white font-semibold py-2.5 px-3 rounded-xl text-xs transition border border-white/15"
            >
              + Proposer un service
            </button>
            <button
              onClick={() => navigateTo(Screen.RequestService)}
              className="bg-white/10 hover:bg-white/15 text-white font-semibold py-2.5 px-3 rounded-xl text-xs transition border border-white/15"
            >
              + Publier une demande
            </button>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
            Catégories populaires
          </h2>
          <div className="flex flex-wrap gap-2">
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => (onSelectCategory ? onSelectCategory(cat.name) : navigateTo(Screen.Find))}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-teal-500/30 border border-white/15 text-xs font-medium text-gray-100 transition"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Real Service Examples */}
        {featuredServices.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Exemples d'offres publiées
              </h2>
              <button
                onClick={() => navigateTo(Screen.Find)}
                className="text-xs text-teal-400 hover:underline font-semibold"
              >
                Tout voir →
              </button>
            </div>
            <div className="space-y-2.5">
              {featuredServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => (onSelectService ? onSelectService(service) : navigateTo(Screen.Find))}
                  className="w-full text-left bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl p-3.5 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-teal-300">{service.category}</p>
                    <p className="text-sm font-bold text-white truncate">{service.title}</p>
                    {(service.city || service.department) && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">
                        {service.city ? `${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}` : service.department}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-extrabold text-teal-300 shrink-0">
                    {formatPrice(service.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Auth & Legal Footer */}
        <div className="pt-2 border-t border-white/10 text-center space-y-3">
          <div className="text-gray-300 text-sm">
            Déjà membre ?{' '}
            <button onClick={() => navigateTo(Screen.Login)} className="text-teal-400 hover:underline font-bold">
              Se connecter
            </button>{' '}
            ou{' '}
            <button onClick={() => navigateTo(Screen.SignUp)} className="text-teal-400 hover:underline font-bold">
              S'inscrire
            </button>
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <button onClick={() => navigateTo(Screen.HelpCenter)} className="hover:text-teal-300 transition">
              Centre d'aide & FAQ
            </button>
            <span>·</span>
            <button onClick={() => navigateTo(Screen.Legal)} className="hover:text-teal-300 transition">
              Mentions légales & CGU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingScreen;
