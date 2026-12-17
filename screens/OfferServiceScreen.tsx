import React, { useState } from 'react';
import { LocationFilter, PriceUnit, Screen, User } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import LocationAutocomplete from '../components/LocationAutocomplete';

interface OfferServiceScreenProps {
  navigateTo: (screen: Screen) => void;
  user?: User | null;
  onRequestAuth?: (mode: 'login' | 'signup') => void;
  onPublishService: (
    title: string,
    description: string,
    category: string,
    price: number,
    zipCode?: string,
    city?: string,
    department?: string,
    priceUnit?: PriceUnit,
    latitude?: number,
    longitude?: number
  ) => Promise<void>;
}

const PRICE_UNIT_OPTIONS: { value: PriceUnit; label: string }[] = [
  { value: 'heure', label: '€ / heure' },
  { value: 'prestation', label: '€ / prestation' },
  { value: 'a_partir_de', label: 'À partir de (€)' },
  { value: 'km', label: '€ / km' },
  { value: 'devis', label: 'Sur devis (pas de tarif fixe)' },
];

const OfferServiceScreen: React.FC<OfferServiceScreenProps> = ({
  navigateTo,
  user,
  onRequestAuth,
  onPublishService,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0].name);
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('heure');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState<LocationFilter | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-signup onboarding screen for visitors who click "Proposer un service"
  if (!user) {
    return (
      <div className="p-4 bg-gray-50 min-h-full pb-24">
        <div className="flex items-center mb-5">
          <button onClick={() => navigateTo(Screen.Find)} className="text-gray-500 mr-3 p-1" aria-label="Retour">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Proposer un service</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-5">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold mb-2">
              100 % gratuit pendant le lancement · Sans commission
            </span>
            <h2 className="text-xl font-extrabold text-gray-900">
              Recevez des demandes locales près de chez vous
            </h2>
            <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
              Publiez votre savoir-faire en 2 minutes. Les clients vous contactent directement via la messagerie et vous convenez ensemble du règlement.
            </p>
          </div>

          <div className="space-y-3 bg-gray-50 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Ce dont vous aurez besoin
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Un titre clair, une catégorie et une description précise de votre prestation</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Votre commune d'intervention et votre tarif (ou « Sur devis »)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">✓</span>
                <span>Vérification et modération des annonces sous 24 h en cas de signalement</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => (onRequestAuth ? onRequestAuth('signup') : navigateTo(Screen.SignUp))}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition"
            >
              Créer mon compte gratuit et publier
            </button>
            <button
              type="button"
              onClick={() => (onRequestAuth ? onRequestAuth('login') : navigateTo(Screen.Login))}
              className="w-full bg-white hover:bg-gray-50 text-teal-700 font-semibold py-3 px-4 rounded-xl border border-teal-200 transition text-sm"
            >
              J'ai déjà un compte — Me connecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      alert('Veuillez sélectionner une localisation');
      return;
    }
    const finalCategory = category === 'Autre' ? customCategory.trim() : category;
    if (category === 'Autre' && !customCategory.trim()) {
      alert('Veuillez saisir le nom de la nouvelle catégorie');
      return;
    }

    let numericPrice = 0;
    if (priceUnit !== 'devis') {
      numericPrice = parseFloat(price.replace(',', '.'));
      if (Number.isNaN(numericPrice) || numericPrice <= 0) {
        alert('Veuillez indiquer un tarif supérieur à 0 € ou sélectionner « Sur devis ».');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onPublishService(
        title,
        description,
        finalCategory,
        numericPrice,
        location.zipCode,
        location.city,
        location.department,
        priceUnit,
        location.latitude,
        location.longitude
      );
      navigateTo(Screen.ProviderServices);
    } catch (error: any) {
      alert(error.message || 'Une erreur est survenue lors de la publication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 bg-gray-50 min-h-full pb-24">
      <div className="flex items-center mb-6">
        <button onClick={() => navigateTo(Screen.Home)} className="text-gray-500 mr-4" aria-label="Retour">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Proposer un service</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre de l'annonce</label>
          <input
            type="text"
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
            placeholder="Ex : Tonte de pelouse et taille de haies"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
          <select
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
            <option value="Autre">Autre (Ajouter une catégorie)...</option>
          </select>

          {category === 'Autre' && (
            <div className="mt-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la nouvelle catégorie</label>
              <input
                type="text"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                placeholder="Ex : Déménagement"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        {/* Location Field */}
        <div className="z-20 relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">Localisation (Ville)</label>
          <LocationAutocomplete
            onSelect={(loc) => setLocation(loc)}
            onClear={() => setLocation(null)}
            placeholder="Rechercher une commune ou un code postal..."
          />
          {location && (
            <p className="text-green-600 text-xs mt-1">
              Sélectionné : {location.city} ({location.zipCode}) - {location.department}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description détaillée</label>
          <textarea
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 h-32"
            placeholder="Décrivez votre expérience, ce qui est inclus, vos disponibilités..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {/* Price + mandatory unit */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mode de tarification</label>
            <select
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm"
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
            >
              {PRICE_UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {priceUnit !== 'devis' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Montant (€) <span className="text-xs font-normal text-gray-500">— doit être supérieur à 0 €</span>
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                placeholder="Ex : 25"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-300 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-200 transition-all"
        >
          {isSubmitting ? 'Publication en cours...' : "Publier l'annonce gratuitement"}
        </button>
      </form>
    </div>
  );
};

export default OfferServiceScreen;
