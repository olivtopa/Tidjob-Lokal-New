import React, { useState } from 'react';
import { Screen, Service, User } from '../types';
import { formatPrice } from '../utils/formatters';

interface ServiceDetailScreenProps {
  service: Service;
  navigateTo: (screen: Screen) => void;
  onStartConversation: (service: Service, initialMessage: string) => void;
  user?: User | null;
}

const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({ service, navigateTo, onStartConversation, user }) => {
  const [message, setMessage] = useState('');
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied'>('idle');
  const { title, description, price, provider, category, imageUrl } = service;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/offres/${encodeURIComponent(service.id)}`;
    const shareText = `${title}${service.city ? ` à ${service.city}` : ''} (${formatPrice(price)}) sur Tidjob Lokal`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} — Tidjob Lokal`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback('copied');
      setTimeout(() => setShareFeedback('idle'), 2500);
    } catch {
      window.prompt('Copiez ce lien pour partager l\'annonce :', shareUrl);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('ServiceDetailScreen: Starting conversation with service:', service, 'and message:', message);
    onStartConversation(service, message);
  };

  const handleBack = () => {
    // If provider, go back to "Mes Services", else go back to "Find"
    if (user?.role === 'provider') {
      navigateTo(Screen.ProviderServices);
    } else {
      navigateTo(Screen.Find);
    }
  };

  return (
    <div className="bg-gray-100 min-h-full">
      <header className="p-4 flex items-center justify-between">
        <div className="flex items-center min-w-0">
          <button onClick={handleBack} aria-label="Retour" className="bg-white border border-gray-200 p-2 rounded-full text-gray-800 hover:bg-gray-50 transition shadow-sm mr-3 shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <span className="text-sm font-semibold text-teal-600 truncate">{category}</span>
        </div>
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-2 rounded-full text-xs font-semibold text-gray-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 transition shadow-sm shrink-0"
          aria-label="Partager cette annonce"
        >
          {shareFeedback === 'copied' ? (
            <>
              <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-teal-700">Lien copié !</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>Partager</span>
            </>
          )}
        </button>
      </header>

      <div className="p-4 pb-6">

        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {(service.city || service.department) && (
          <div className="flex items-center mt-2 text-sm text-teal-600 font-medium">
            <svg className="w-4 h-4 mr-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {service.city ? `${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}` : service.department}
          </div>
        )}
        <p className="text-2xl font-extrabold text-gray-800 mt-2">{formatPrice(price)}</p>
        <p className="text-gray-600 text-base mt-4 whitespace-pre-line">{description}</p>

        <div className="my-6 border-t border-gray-200"></div>

        <h2 className="text-xl font-bold text-gray-800 mb-3">Proposé par</h2>
        <div className="flex items-center p-3 bg-white rounded-xl shadow-md space-x-4">
          <img className="w-16 h-16 rounded-full object-cover" src={provider.avatarUrl} alt={provider.name} />
          <div className="flex-1">
            <p className="text-lg font-semibold text-gray-800">{provider.name}</p>
            {provider.job && <p className="text-sm text-teal-600">{provider.job}</p>}
            <div className="flex items-center mt-1">
              {provider.reviews > 0 && provider.rating > 0 ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  <span className="text-gray-600 text-sm font-bold ml-1">{provider.rating}</span>
                  <span className="text-gray-400 text-sm ml-2">({provider.reviews} avis)</span>
                </>
              ) : (
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  Nouveau prestataire · Pas encore d'avis
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="my-6 border-t border-gray-200"></div>
        {/* Only show contact form if the current user is NOT the provider of this service */}
        {user?.id !== provider.id && (
          <form onSubmit={handleSendMessage}>
            <h2 className="text-xl font-bold text-gray-800 mb-3">Contacter {provider.name.split(' ')[0]}</h2>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500"
              placeholder={`Bonjour ${provider.name.split(' ')[0]}, je suis intéressé(e) par votre service de "${title}"...`}
            ></textarea>
            {!user && (
              <p className="text-xs text-gray-500 mt-2">
                Un compte gratuit vous sera demandé pour envoyer votre message et recevoir la réponse.
              </p>
            )}
            <button
              type="submit"
              disabled={message.trim() === ''}
              className={`w-full mt-3 font-bold py-3 px-4 rounded-lg text-lg transition duration-300 ${message.trim() === ''
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-teal-500 hover:bg-teal-600 text-white'
                }`}
            >
              Envoyer le message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ServiceDetailScreen;