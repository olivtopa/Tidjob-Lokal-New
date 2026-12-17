import React from 'react';
import { Screen, User } from '../types';

interface TrustSafetyScreenProps {
  navigateTo: (screen: Screen) => void;
  user?: User | null;
}

const TrustSafetyScreen: React.FC<TrustSafetyScreenProps> = ({ navigateTo, user }) => {
  return (
    <div className="bg-gray-100 min-h-full pb-24">
      <header className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
        <button
          onClick={() => navigateTo(user ? Screen.Home : Screen.Landing)}
          aria-label="Retour"
          className="text-gray-600 mr-3 p-1.5 rounded-full hover:bg-gray-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-bold text-gray-900">Confiance & sécurité</h1>
      </header>

      <div className="p-4 space-y-5 max-w-2xl mx-auto">
        <section className="bg-teal-700 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-200 mb-1">
            Nos engagements
          </p>
          <h2 className="text-xl font-extrabold mb-2">
            Des échanges locaux simples, transparents et sereins
          </h2>
          <p className="text-sm text-teal-50 leading-relaxed">
            Tidjob Lokal met en relation directe des particuliers et professionnels de proximité, sans commission. Voici les règles essentielles pour faire appel à un prestataire ou proposer un service en toute sécurité.
          </p>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-gray-900">1. Paiement direct en sécurité</h3>
          <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
            <li>
              <strong>Aucun acompte à un inconnu :</strong> ne versez jamais d'argent à distance avant la rencontre ou le début réel de la prestation.
            </li>
            <li>
              <strong>Payez après la prestation :</strong> convenez du montant total et de l'unité (€/h, forfait, sur devis) avant le démarrage, puis réglez une fois le travail réalisé.
            </li>
            <li>
              <strong>Gardez une trace écrite :</strong> confirmez le tarif, la date et le périmètre dans la messagerie Tidjob Lokal. Pour les professionnels, demandez une facture ou un devis écrit.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-gray-900">2. Préparer la rencontre</h3>
          <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
            <li>Consultez le profil public du prestataire, son statut (Particulier / Pro), ses avis et ses vérifications réelles.</li>
            <li>Posez vos questions via la messagerie avant de partager votre adresse exacte ou vos coordonnées personnelles.</li>
            <li>En cas de premier rendez-vous pour un devis, privilégiez la présence d'un proche ou un lieu public si nécessaire.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-gray-900">3. Règles pour les catégories sensibles</h3>
          <p className="text-sm text-gray-600">
            Certaines activités engagent votre sécurité ou des obligations légales spécifiques :
          </p>
          <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
            <li>
              <strong>Garde d'enfant :</strong> rencontrez toujours la personne au préalable, vérifiez son identité, ses références et, le cas échéant, son agrément ou déclaration (CESU / Pajemploi).
            </li>
            <li>
              <strong>Covoiturage & transport :</strong> assurez-vous que le partage de frais reste strictement non lucratif et que le conducteur dispose d'un permis et d'une assurance en règle.
            </li>
            <li>
              <strong>Travaux techniques & santé/bien-être :</strong> pour les interventions réglementées (électricité, plomberie lourde, soins), privilégiez un professionnel déclaré (SIRET) disposant d'une assurance responsabilité civile professionnelle.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-gray-900">4. Règles de publication & modération</h3>
          <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
            <li>Sont strictement interdits : annonces illégales, vente de produits sans service associé, fausses offres, tarifs trompeurs, harcèlement ou spam.</li>
            <li>Chaque fiche et chaque profil dispose d'un bouton <strong>« Signaler »</strong> relié à notre file de modération (traitement visé sous 24 h).</li>
            <li>En cas d'abus avéré, l'annonce est supprimée et le compte concerné peut être suspendu immédiatement.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-base font-bold text-gray-900">5. Litiges & assistance</h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            En cas de désaccord ou de comportement suspect, contactez-nous immédiatement via le{' '}
            <button onClick={() => navigateTo(Screen.HelpCenter)} className="text-teal-600 font-semibold hover:underline">
              Centre d'aide
            </button>{' '}
            ou par email à{' '}
            <a href="mailto:contact@tidjob.com" className="text-teal-600 font-semibold hover:underline">
              contact@tidjob.com
            </a>
            . Nous intervenons en médiation amiable et supprimons les comptes frauduleux.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TrustSafetyScreen;
