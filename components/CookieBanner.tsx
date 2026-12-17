import React, { useState, useEffect } from 'react';
import { Screen } from '../types';

const CONSENT_KEY = 'tidjob_cookie_consent';

interface CookieBannerProps {
  navigateTo: (screen: Screen) => void;
}

const CookieBanner: React.FC<CookieBannerProps> = ({ navigateTo }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  if (!visible) return null;

  const saveChoice = (choice: 'essential' | 'all') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-16 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-md z-40 bg-gray-900 text-white rounded-2xl p-4 shadow-2xl border border-gray-700"
    >
      <p className="text-xs leading-relaxed text-gray-200">
        Tidjob Lokal utilise des cookies techniques essentiels (connexion, préférences) et, avec votre accord, une mesure d'audience respectueuse pour améliorer le service.{' '}
        <button
          type="button"
          onClick={() => navigateTo(Screen.Legal)}
          className="text-teal-300 underline font-semibold"
        >
          En savoir plus
        </button>
      </p>
      <div className="flex items-center justify-end gap-2 mt-3">
        <button
          type="button"
          onClick={() => saveChoice('essential')}
          className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-gray-600 transition"
        >
          Essentiels uniquement
        </button>
        <button
          type="button"
          onClick={() => saveChoice('all')}
          className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold transition"
        >
          Accepter
        </button>
      </div>
    </div>
  );
};

export default CookieBanner;
