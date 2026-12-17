import React, { useEffect, useState } from 'react';
import { PublicProviderProfile, Screen, Service, User } from '../types';
import { API_BASE_URL } from '../constants';
import { formatPrice, formatRelativeDate } from '../utils/formatters';

interface ProviderProfileScreenProps {
  providerId: string;
  user?: User | null;
  navigateTo: (screen: Screen) => void;
  onSelectService: (service: Service) => void;
  onRequestAuth?: (mode: 'login' | 'signup') => void;
}

const ProviderProfileScreen: React.FC<ProviderProfileScreenProps> = ({
  providerId,
  user,
  navigateTo,
  onSelectService,
  onRequestAuth,
}) => {
  const [profile, setProfile] = useState<PublicProviderProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'idle' | 'submitting' | 'saved' | 'error'>('idle');
  const [reviewError, setReviewError] = useState('');

  // Provider reply state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  // Report profile state
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/providers/${encodeURIComponent(providerId)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Profil introuvable.');
      }
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'Impossible de charger ce profil.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [providerId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      if (onRequestAuth) onRequestAuth('login');
      else navigateTo(Screen.Login);
      return;
    }
    setReviewStatus('submitting');
    setReviewError('');
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          providerId,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible d'enregistrer votre avis.");
      }
      setReviewStatus('saved');
      setComment('');
      fetchProfile();
    } catch (err: any) {
      setReviewStatus('error');
      setReviewError(err.message || 'Erreur lors de la publication.');
    }
  };

  const handleSubmitReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    setReplySubmitting(true);
    try {
      const token = localStorage.getItem('jwtToken');
      const res = await fetch(`${API_BASE_URL}/reviews/${encodeURIComponent(reviewId)}/reply`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ reply: replyText.trim() }),
      });
      if (res.ok) {
        setReplyingReviewId(null);
        setReplyText('');
        fetchProfile();
      }
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleReportProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim() || !profile) return;
    setReportStatus('sending');
    try {
      const res = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'profile',
          targetId: String(profile.id),
          targetTitle: profile.name,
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

  if (isLoading) {
    return (
      <div className="p-4 bg-gray-100 min-h-full space-y-4 animate-pulse">
        <div className="h-24 bg-white rounded-2xl"></div>
        <div className="h-32 bg-white rounded-2xl"></div>
        <div className="h-40 bg-white rounded-2xl"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-6 bg-gray-100 min-h-full text-center space-y-4">
        <p className="text-gray-700 font-semibold">{error || 'Profil introuvable.'}</p>
        <button
          onClick={() => navigateTo(Screen.Find)}
          className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold"
        >
          Retour aux offres
        </button>
      </div>
    );
  }

  const memberSince = profile.createdAt
    ? new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(profile.createdAt))
    : null;

  const verifications: string[] = [];
  if (profile.emailVerified) verifications.push('Email confirmé');
  if (profile.phoneVerified) verifications.push('Téléphone confirmé');
  if (profile.identityVerified) verifications.push('Identité vérifiée');
  if (profile.accountType === 'pro' && profile.siret) verifications.push(`SIRET renseigné (${profile.siret})`);

  const isOwnProfile = user && String(user.id) === String(profile.id);

  return (
    <div className="bg-gray-100 min-h-full pb-24">
      <header className="p-4 flex items-center justify-between bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateTo(Screen.Find)}
            aria-label="Retour"
            className="text-gray-700 p-1.5 rounded-full hover:bg-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-gray-900 truncate">Profil prestataire</h1>
        </div>
        <button
          type="button"
          onClick={() => navigateTo(Screen.TrustSafety)}
          className="text-xs font-semibold text-teal-700 hover:underline"
        >
          Confiance & sécurité
        </button>
      </header>

      <div className="p-4 space-y-5">
        {/* Identity & Stats Card */}
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <img
              src={profile.avatarUrl || 'https://picsum.photos/seed/person/200'}
              alt={profile.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-teal-100 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-gray-900 truncate">{profile.name}</h2>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    profile.accountType === 'pro'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {profile.accountType === 'pro' ? 'Professionnel' : 'Particulier'}
                </span>
              </div>
              {(profile.city || profile.department) && (
                <p className="text-xs text-teal-700 font-medium mt-0.5">
                  📍 {profile.city ? `${profile.city}${profile.zipCode ? ` (${profile.zipCode})` : ''}` : profile.department}
                </p>
              )}
              {memberSince && (
                <p className="text-xs text-gray-400 mt-0.5">Membre depuis {memberSince}</p>
              )}
              {profile.avgResponseMinutes !== null && profile.avgResponseMinutes !== undefined && (
                <p className="text-xs font-semibold text-emerald-700 mt-1">
                  ⚡{' '}
                  {profile.avgResponseMinutes < 60
                    ? 'Répond généralement en moins d’1 h'
                    : profile.avgResponseMinutes < 24 * 60
                    ? `Répond généralement en ~${Math.round(profile.avgResponseMinutes / 60)} h`
                    : `Répond généralement en ~${Math.round(profile.avgResponseMinutes / (24 * 60))} j`}
                </p>
              )}
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100 text-center">
            <div className="bg-gray-50 rounded-xl p-2.5">
              <p className="text-lg font-extrabold text-gray-900">{profile.servicesCount}</p>
              <p className="text-[11px] text-gray-500">Annonce{profile.servicesCount > 1 ? 's' : ''}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2.5">
              <p className="text-lg font-extrabold text-gray-900">{profile.completedMissionsCount}</p>
              <p className="text-[11px] text-gray-500">Mission{profile.completedMissionsCount > 1 ? 's' : ''}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2.5">
              <p className="text-lg font-extrabold text-gray-900">
                {profile.reviewsCount > 0 ? `${profile.rating} ★` : '—'}
              </p>
              <p className="text-[11px] text-gray-500">
                {profile.reviewsCount > 0 ? `${profile.reviewsCount} avis` : 'Pas encore d’avis'}
              </p>
            </div>
          </div>

          {/* Verifications (strictly real only) */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Vérifications</p>
            {verifications.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {verifications.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200"
                  >
                    ✓ {label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                Aucune vérification complémentaire effectuée pour le moment.
              </p>
            )}
          </div>
        </section>

        {/* Active Services */}
        <section>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-2.5 px-1">
            Services proposés ({profile.services.length})
          </h3>
          {profile.services.length > 0 ? (
            <div className="space-y-2.5">
              {profile.services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => onSelectService(service)}
                  className="w-full text-left bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:border-teal-300 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-teal-600">{service.category}</p>
                    <p className="text-sm font-bold text-gray-900 truncate">{service.title}</p>
                    {service.city && <p className="text-xs text-gray-400 mt-0.5">{service.city}</p>}
                  </div>
                  <span className="text-sm font-extrabold text-gray-900 shrink-0">
                    {formatPrice(service.price, service.priceUnit)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 bg-white rounded-xl p-4">Aucune annonce active pour le moment.</p>
          )}
        </section>

        {/* Reviews Section */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 px-1">
            Avis reçus ({profile.reviewsCount})
          </h3>

          {/* Leave a review form */}
          {!isOwnProfile && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm font-bold text-gray-800 mb-2">
                Vous avez fait appel à {profile.name.split(' ')[0]} ? Laissez un avis
              </p>
              {reviewStatus === 'saved' ? (
                <p className="text-xs font-semibold text-teal-700 bg-teal-50 p-3 rounded-xl">
                  ✓ Merci ! Votre avis a bien été publié.
                </p>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} étoiles`}
                        className={`text-2xl leading-none transition ${
                          star <= rating ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-xs text-gray-500 ml-2">{rating}/5</span>
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Décrivez votre expérience (ponctualité, qualité du travail, communication)..."
                    className="w-full p-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                  {reviewStatus === 'error' && <p className="text-xs text-red-600">{reviewError}</p>}
                  <button
                    type="submit"
                    disabled={reviewStatus === 'submitting'}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
                  >
                    {user
                      ? reviewStatus === 'submitting'
                        ? 'Publication...'
                        : 'Publier mon avis'
                      : 'Se connecter pour laisser un avis'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Reviews List */}
          {profile.reviews.length > 0 ? (
            <div className="space-y-3">
              {profile.reviews.map((rev) => (
                <div key={rev.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={rev.author?.avatarUrl || 'https://picsum.photos/seed/person/200'}
                        alt={rev.author?.name || 'Client'}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                      <span className="text-sm font-semibold text-gray-800">{rev.author?.name || 'Utilisateur'}</span>
                    </div>
                    <span className="text-xs text-gray-400">{formatRelativeDate(rev.createdAt)}</span>
                  </div>

                  <div className="text-yellow-400 text-sm" aria-label={`Note ${rev.rating} sur 5`}>
                    {'★'.repeat(rev.rating)}
                    <span className="text-gray-200">{'★'.repeat(5 - rev.rating)}</span>
                  </div>

                  <p className="text-sm text-gray-700 whitespace-pre-line">{rev.comment}</p>

                  {rev.providerReply ? (
                    <div className="mt-2 bg-gray-50 border-l-2 border-teal-500 p-3 rounded-r-xl">
                      <p className="text-xs font-bold text-teal-800 mb-0.5">
                        Réponse de {profile.name.split(' ')[0]}
                      </p>
                      <p className="text-xs text-gray-600 whitespace-pre-line">{rev.providerReply}</p>
                    </div>
                  ) : isOwnProfile ? (
                    replyingReviewId === String(rev.id) ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Votre réponse publique..."
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-400"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setReplyingReviewId(null)}
                            className="text-xs text-gray-500 px-2 py-1"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            disabled={replySubmitting}
                            onClick={() => handleSubmitReply(String(rev.id))}
                            className="text-xs bg-teal-600 text-white font-semibold px-3 py-1 rounded-lg"
                          >
                            Publier la réponse
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingReviewId(String(rev.id));
                          setReplyText('');
                        }}
                        className="text-xs font-semibold text-teal-600 hover:underline"
                      >
                        Répondre à cet avis
                      </button>
                    )
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 bg-white rounded-xl p-4">
              Aucun avis publié pour le moment sur ce profil.
            </p>
          )}
        </section>

        {/* Report Profile */}
        {!isOwnProfile && (
          <div className="pt-2 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowReportForm((v) => !v)}
              className="text-xs text-gray-500 hover:text-red-600 underline font-medium"
            >
              Signaler ce profil
            </button>
            {showReportForm && (
              <div className="mt-3 bg-white p-4 rounded-xl border border-gray-200">
                {reportStatus === 'sent' ? (
                  <p className="text-xs font-semibold text-teal-700">
                    ✓ Merci, votre signalement a été transmis à la modération.
                  </p>
                ) : (
                  <form onSubmit={handleReportProfile} className="space-y-2">
                    <textarea
                      rows={2}
                      required
                      minLength={5}
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Expliquez le problème rencontré avec ce profil..."
                      className="w-full p-2.5 text-xs border border-gray-300 rounded-lg"
                    />
                    <div className="flex justify-end gap-2">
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
                        className="text-xs bg-red-600 text-white font-semibold px-3 py-1.5 rounded-lg"
                      >
                        {reportStatus === 'sending' ? 'Envoi...' : 'Signaler'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderProfileScreen;
