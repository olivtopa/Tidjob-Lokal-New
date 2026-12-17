import React, { useState, useEffect } from 'react';
import { LocationFilter, Screen, User } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import LocationAutocomplete from '../components/LocationAutocomplete';

interface RequestServiceScreenProps {
  navigateTo: (screen: Screen) => void;
  user?: User | null;
  onRequestAuth?: (mode: 'login' | 'signup') => void;
  initialQuery?: string;
  initialCategory?: string;
  initialLocation?: LocationFilter | null;
  onPublish: (
    title: string,
    category: string,
    description: string,
    budget?: number,
    zipCode?: string,
    city?: string,
    department?: string,
    desiredDate?: string,
    latitude?: number,
    longitude?: number
  ) => void;
}

const QUICK_DELAYS = ['Dès que possible', 'Cette semaine', 'Ce mois-ci', 'Date précise'];

const RequestServiceScreen: React.FC<RequestServiceScreenProps> = ({
  navigateTo,
  user,
  onRequestAuth,
  initialQuery = '',
  initialCategory,
  initialLocation = null,
  onPublish,
}) => {
  const [title, setTitle] = useState(initialQuery ? `Recherche : ${initialQuery}` : '');
  const [category, setCategory] = useState(
    initialCategory && initialCategory !== 'Tous' && SERVICE_CATEGORIES.some((c) => c.name === initialCategory)
      ? initialCategory
      : SERVICE_CATEGORIES[0].name
  );
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [delayOption, setDelayOption] = useState<string>('Dès que possible');
  const [specificDate, setSpecificDate] = useState('');
  const [location, setLocation] = useState<LocationFilter | null>(initialLocation);

  useEffect(() => {
    if (initialQuery && !title) {
      setTitle(`Recherche : ${initialQuery}`);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (initialLocation && !location) {
      setLocation(initialLocation);
    }
  }, [initialLocation]);

  // Pre-signup onboarding screen for visitors who click "Publier une demande"
  if (!user) {
    return (
      <div className="p-4 bg-gray-50 min-h-full pb-24">
        <div className="flex items-center mb-5">
          <button onClick={() => navigateTo(Screen.ProviderDashboard)} className="text-gray-500 mr-3 p-1" aria-label="Retour">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Publier une demande</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-5">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold mb-2">
              Gratuit · Réponses directes de prestataires locaux
            </span>
            <h2 className="text-xl font-extrabold text-gray-900">
              Décrivez votre besoin, laissez les prestataires vous répondre
            </h2>
            <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
              Créez un compte gratuit pour publier votre demande et échanger directement avec les prestataires disponibles dans votre secteur.
            </p>
            {initialQuery && (
              <p className="text-xs text-teal-700 bg-teal-50 rounded-lg px-3 py-2 mt-3">
                Votre recherche « <strong>{initialQuery}</strong> » sera automatiquement pré-remplie après connexion.
              </p>
            )}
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

  const handleSubmit = (e: React.FormEvent) => {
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
    const numericBudget = budget ? parseFloat(budget) : undefined;
    const finalDesiredDate = delayOption === 'Date précise' ? specificDate || 'À convenir' : delayOption;

    onPublish(
      title,
      finalCategory,
      description,
      numericBudget,
      location.zipCode,
      location.city,
      location.department,
      finalDesiredDate,
      location.latitude,
      location.longitude
    );
    navigateTo(Screen.ProviderDashboard);
  };

  return (
    <div className="p-4 bg-gray-50 min-h-full pb-24">
      <div className="flex items-center mb-6">
        <button onClick={() => navigateTo(Screen.ProviderDashboard)} className="text-gray-500 mr-4" aria-label="Retour">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Demander un service</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre de la demande</label>
          <input
            type="text"
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
            placeholder="Ex : Besoin d'aide pour tondre le jardin"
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
                placeholder="Ex : Plomberie"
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
            value={location ? `${location.city} (${location.zipCode})` : ''}
            onSelect={(loc) => setLocation(loc)}
            onClear={() => setLocation(null)}
            placeholder="Où avez-vous besoin du service ?"
          />
          {location && (
            <p className="text-green-600 text-xs mt-1">
              Sélectionné : {location.city} ({location.zipCode}) - {location.department}
            </p>
          )}
        </div>

        {/* Desired date / deadline */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Quand avez-vous besoin du service ?</label>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_DELAYS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDelayOption(opt)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  delayOption === opt
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {delayOption === 'Date précise' && (
            <input
              type="date"
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
              className="mt-2 w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm"
            />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description du besoin</label>
          <textarea
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 h-32"
            placeholder="Détaillez votre demande (surface, matériel disponible, créneaux...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Budget estimé (€) <span className="text-gray-400 font-normal">(Optionnel)</span>
          </label>
          <input
            type="number"
            min="1"
            step="1"
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
            placeholder="Ex : 50"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-200 transition-all"
        >
          Publier la demande gratuitement
        </button>
      </form>
    </div>
  );
};

export default RequestServiceScreen;
