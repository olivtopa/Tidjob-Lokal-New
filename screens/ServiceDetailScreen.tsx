import React, { useState, useRef, useEffect } from 'react';
import { LocationFilter, Screen, Service, User } from '../types';
import { API_BASE_URL } from '../constants';
import { formatPrice, formatRelativeDate, haversineDistanceKm, formatDistance } from '../utils/formatters';
import { getServicePath } from '../utils/routing';
import { trackEvent } from '../utils/analytics';

interface ServiceDetailScreenProps {
  service: Service;
  navigateTo: (screen: Screen) => void;
  onStartConversation: (service: Service, initialMessage: string) => void;
  onSelectProvider?: (providerId: string) => void;
  user?: User | null;
  filterLocation?: LocationFilter | null;
}

const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({
  service,
  navigateTo,
  onStartConversation,
  onSelectProvider,
  user,
  filterLocation,
}) => {
  const [message, setMessage] = useState('');
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied'>('idle');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const contactInputRef = useRef<HTMLTextAreaElement>(null);

  const { title, description, price, priceUnit, provider, category } = service;

  useEffect(() => {
    trackEvent('service_view', {
      targetId: String(service.id),
      category: service.category,
      city: service.city,
      userId: user?.id,
    });
  }, [service.id]);

  const canonicalUrl = `${window.location.origin}${getServicePath(service)}`;
  const shareText = `${title}${service.city ? ` à ${service.city}` : ''} (${formatPrice(price, priceUnit)}) sur Tidjob Lokal`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} — ${canonicalUrl}`)}`;

  const distanceKm =
    filterLocation?.latitude && filterLocation?.longitude && service.latitude && service.longitude
      ? haversineDistanceKm(filterLocation.latitude, filterLocation.longitude, service.latitude, service.longitude)
      : null;
  const distanceLabel = formatDistance(distanceKm);
  const relativeDate = formatRelativeDate(service.createdAt);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} — Tidjob Lokal`,
          text: shareText,
          url: canonicalUrl,
        });
        return;
      } catch {
        // Fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setShareFeedback('copied');
      setTimeout(() => setShareFeedback('idle'), 2500);
    } catch {
      window.prompt("Copiez ce lien pour partager l'annonce :", canonicalUrl);
    }
  };

  const handleScrollToContact = () => {
    trackEvent('contact_click', {
      targetId: String(service.id),
      category: service.category,
      city: service.city,
      userId: user?.id,
    });
    contactInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => contactInputRef.current?.focus(), 300);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    onStartConversation(service, message);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setReportStatus('sending');
    try {
      const res = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'service',
          targetId: String(service.id),
          targetTitle: title,
          reason: reportReason.trim(),
          reporterEmail: user?.email,
          reporterId: user?.id,
        }),
      });
      if (!res.ok) throw new Error('Erreur');
      setReportStatus('sent');
      setReportReason('');
    } catch {
      setReportStatus('error');
    }
  };

  const handleBack = () => {
    if (user?.role === 'provider') {
      navigateTo(Screen.ProviderServices);
    } else {
      navigateTo(Screen.Find);
    }
  };

  return (
    <div className="bg-gray-100 min-h-full pb-24">
      <header className="p-4 flex items-center justify-between gap-2">
        <div className="flex items-center min-w-0">
          <button
            onClick={handleBack}
            aria-label="Retour"
            className="bg-white border border-gray-200 p-2 rounded-full text-gray-800 hover:bg-gray-50 transition shadow-sm mr-3 shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <span className="text-sm font-semibold text-teal-600 truncate">{category}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Partager sur WhatsApp"
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-full text-xs font-semibold transition shadow-sm"
          >
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-2 rounded-full text-xs font-semibold text-gray-700 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 transition shadow-sm"
            aria-label="Partager cette annonce"
          >
            {shareFeedback === 'copied' ? (
              <span className="text-teal-700">✓ Copié</span>
            ) : (
              <span>Partager</span>
            )}
          </button>
        </div>
      </header>

      <div className="p-4 pb-6">
        <div className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-1">
          {relativeDate && <span>Publiée {relativeDate.toLowerCase()}</span>}
          {distanceLabel && (
            <span className="bg-teal-50 text-teal-700 font-semibold px-2 py-0.5 rounded-full">
              à {distanceLabel}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>

        {(service.city || service.department) && (
          <div className="flex items-center mt-2 text-sm text-teal-600 font-medium">
            <svg className="w-4 h-4 mr-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {service.city ? `${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}` : service.department}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 mt-3">
          <p className="text-2xl font-extrabold text-gray-800">{formatPrice(price, priceUnit)}</p>
          {user?.id !== provider.id && (
            <button
              type="button"
              onClick={handleScrollToContact}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-xl text-sm shadow-sm transition"
            >
              Contacter
            </button>
          )}
        </div>

        <div className="bg-white rounded-xl p-4 mt-4 shadow-sm border border-gray-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Description</h2>
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{description}</p>
        </div>

        <div className="my-6 border-t border-gray-200"></div>

        <h2 className="text-xl font-bold text-gray-800 mb-3">Proposé par</h2>
        <button
          type="button"
          onClick={() => onSelectProvider && onSelectProvider(String(provider.id))}
          className="w-full text-left flex items-center p-3 bg-white rounded-xl shadow-md hover:shadow-lg hover:border-teal-200 border border-transparent transition space-x-4"
        >
          <img className="w-16 h-16 rounded-full object-cover" src={provider.avatarUrl} alt={provider.name} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-lg font-semibold text-gray-800 truncate">{provider.name}</p>
              {provider.accountType === 'pro' && (
                <span className="text-[10px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  {provider.siret ? 'Pro · SIRET renseigné' : 'Professionnel'}
                </span>
              )}
            </div>
            {provider.job && <p className="text-sm text-teal-600">{provider.job}</p>}
            <div className="flex items-center mt-1">
              {provider.reviews > 0 && provider.rating > 0 ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-gray-600 text-sm font-bold ml-1">{provider.rating}</span>
                  <span className="text-gray-400 text-sm ml-2">({provider.reviews} avis)</span>
                </>
              ) : (
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  Nouveau prestataire · Pas encore d'avis
                </span>
              )}
            </div>
            <p className="text-xs text-teal-600 font-semibold mt-1">Voir le profil complet & les avis →</p>
          </div>
        </button>

        <div className="my-6 border-t border-gray-200"></div>

        {/* Contact Form */}
        {user?.id !== provider.id && (
          <form onSubmit={handleSendMessage}>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Contacter {provider.name.split(' ')[0]}</h2>
            {!user && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-3 mb-3">
                Un compte gratuit vous sera demandé lors de l'envoi pour recevoir la réponse dans votre messagerie.
              </div>
            )}
            <textarea
              ref={contactInputRef}
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 bg-white border border-gray-300 rounded-lg shadow-sm focus:ring-teal-500 focus:border-teal-500"
              placeholder={`Bonjour ${provider.name.split(' ')[0]}, je suis intéressé(e) par votre service de "${title}"...`}
            ></textarea>
            <button
              type="submit"
              disabled={message.trim() === ''}
              className={`w-full mt-3 font-bold py-3 px-4 rounded-lg text-lg transition duration-300 ${
                message.trim() === ''
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-teal-500 hover:bg-teal-600 text-white'
              }`}
            >
              Envoyer le message
            </button>
          </form>
        )}

        {/* Report Listing */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => setShowReportForm((v) => !v)}
            className="text-xs text-gray-500 hover:text-red-600 font-medium underline"
          >
            Signaler cette annonce
          </button>

          {showReportForm && (
            <div className="mt-3 bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
              {reportStatus === 'sent' ? (
                <p className="text-xs font-semibold text-teal-700">
                  ✓ Merci, votre signalement a été transmis à l'équipe de modération.
                </p>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-2">
                  <label className="block text-xs font-semibold text-gray-700">
                    Pourquoi signalez-vous cette annonce ?
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Ex : mauvaise catégorie, contenu inapproprié, prix erroné..."
                    className="w-full p-2.5 text-xs border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReportForm(false)}
                      className="text-xs text-gray-500 px-3 py-1.5"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={reportStatus === 'sending'}
                      className="text-xs bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-1.5 rounded-lg"
                    >
                      {reportStatus === 'sending' ? 'Envoi...' : 'Envoyer le signalement'}
                    </button>
                  </div>
                  {reportStatus === 'error' && (
                    <p className="text-xs text-red-600">Erreur lors de l'envoi. Écrivez à contact@tidjob.com.</p>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailScreen;
