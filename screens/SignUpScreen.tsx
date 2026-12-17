import React, { useState } from 'react';
import { Screen } from '../types';
import EyeIcon from '../components/icons/EyeIcon';
import EyeOffIcon from '../components/icons/EyeOffIcon';
import LocationAutocomplete from '../components/LocationAutocomplete';

export interface SignUpExtra {
  accountType: 'particulier' | 'pro';
  siret?: string;
  intentRole: 'client' | 'provider' | 'both';
}

interface SignUpScreenProps {
  navigateTo: (screen: Screen) => void;
  onSignUp: (
    name: string,
    email: string,
    password: string,
    role: 'user' | 'provider',
    city?: string,
    zipCode?: string,
    department?: string,
    extra?: SignUpExtra
  ) => void;
  error?: string | null;
  isLoading?: boolean;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigateTo, onSignUp, error, isLoading }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [department, setDepartment] = useState('');
  const [intentRole, setIntentRole] = useState<'client' | 'provider' | 'both'>('client');
  const [accountType, setAccountType] = useState<'particulier' | 'pro'>('particulier');
  const [siret, setSiret] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <div className="min-h-full flex flex-col justify-center items-center p-6 bg-gray-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-block w-20 h-20 bg-white rounded-full mb-3 shadow-md overflow-hidden">
            <img src="/logo.jpg" alt="Tidjob Lokal Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Rejoignez Tidjob Lokal</h1>
          <p className="text-gray-500 text-sm mt-1">Inscription 100 % gratuite, sans commission.</p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setLocalError(null);
            if (!acceptedTerms) {
              setLocalError("Veuillez accepter les CGU et la politique de confidentialité pour créer votre compte.");
              return;
            }
            if (password !== confirmPassword) {
              setLocalError('Les mots de passe ne correspondent pas.');
              return;
            }
            if (password.length < 8) {
              setLocalError('Le mot de passe doit faire au moins 8 caractères.');
              return;
            }
            if (!/[A-Z]/.test(password)) {
              setLocalError('Le mot de passe doit contenir au moins une lettre majuscule.');
              return;
            }
            if (!/[0-9]/.test(password)) {
              setLocalError('Le mot de passe doit contenir au moins un chiffre.');
              return;
            }
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
              setLocalError('Le mot de passe doit contenir au moins un caractère spécial (ex: @, !, #, $, %).');
              return;
            }
            const cleanSiret = siret.replace(/\s+/g, '');
            if (accountType === 'pro' && cleanSiret && !/^\d{14}$/.test(cleanSiret)) {
              setLocalError('Le numéro SIRET doit contenir 14 chiffres (ou laissez le champ vide).');
              return;
            }

            onSignUp(name, email, password, 'user', city, zipCode, department, {
              accountType,
              siret: accountType === 'pro' && cleanSiret ? cleanSiret : undefined,
              intentRole,
            });
          }}
        >
          {/* Role intent choice */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Vous venez pour…</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'client', label: 'Trouver' },
                { id: 'provider', label: 'Proposer' },
                { id: 'both', label: 'Les deux' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIntentRole(opt.id as 'client' | 'provider' | 'both')}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition ${
                    intentRole === opt.id
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Particulier / Pro status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Statut</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType('particulier')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                  accountType === 'particulier'
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Particulier
              </button>
              <button
                type="button"
                onClick={() => setAccountType('pro')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                  accountType === 'pro'
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Professionnel / Auto-entrepreneur
              </button>
            </div>
          </div>

          {accountType === 'pro' && (
            <div>
              <label htmlFor="siret" className="text-sm font-medium text-gray-700">
                Numéro SIRET <span className="text-xs text-gray-400 font-normal">(Optionnel — affiche un badge Pro)</span>
              </label>
              <input
                type="text"
                id="siret"
                inputMode="numeric"
                maxLength={17}
                className="mt-1 w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white"
                placeholder="14 chiffres (ex : 52749105400012)"
                value={siret}
                onChange={(e) => setSiret(e.target.value)}
              />
            </div>
          )}

          <div>
            <label htmlFor="name" className="text-sm font-medium text-gray-700">Nom complet</label>
            <input
              type="text"
              id="name"
              required
              className="mt-1 w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white"
              placeholder="Prénom Nom"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Adresse e-mail</label>
            <input
              type="email"
              id="email"
              required
              className="mt-1 w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white"
              placeholder="vous@exemple.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Votre Ville / Localisation (Optionnel)</label>
            <div className="mt-1">
              <LocationAutocomplete
                onSelect={(loc) => {
                  setCity(loc.city);
                  setZipCode(loc.zipCode);
                  setDepartment(loc.department);
                }}
                placeholder="Rechercher votre ville ou code postal..."
              />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700">Mot de passe</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                required
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500 pr-10 bg-white"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Au moins 8 caractères, une majuscule, un chiffre et un caractère spécial.</p>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">Confirmer le mot de passe</label>
            <div className="relative mt-1">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                required
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500 pr-10 bg-white"
                placeholder="********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Explicit CGU & Privacy Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 shrink-0"
              required
            />
            <span>
              J'accepte les{' '}
              <button
                type="button"
                onClick={() => navigateTo(Screen.Legal)}
                className="font-semibold text-teal-600 hover:underline"
              >
                Conditions Générales d'Utilisation (CGU)
              </button>{' '}
              et la{' '}
              <button
                type="button"
                onClick={() => navigateTo(Screen.Legal)}
                className="font-semibold text-teal-600 hover:underline"
              >
                Politique de confidentialité
              </button>
              .
            </span>
          </label>

          <div className="pt-1">
            {(localError || error) && (
              <div className="text-sm text-red-600 bg-red-100 p-3 rounded-lg mb-4 text-center">{localError || error}</div>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg text-lg transition duration-300 disabled:bg-teal-300 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Créer mon compte'
              )}
            </button>
          </div>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Déjà un compte ?{' '}
          <button onClick={() => navigateTo(Screen.Login)} className="font-medium text-teal-600 hover:text-teal-500">
            Connectez-vous
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUpScreen;
