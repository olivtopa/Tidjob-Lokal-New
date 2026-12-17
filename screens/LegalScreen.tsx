import React, { useState } from 'react';
import { Screen, User } from '../types';

interface LegalScreenProps {
  navigateTo: (screen: Screen) => void;
  user?: User | null;
}

const LegalScreen: React.FC<LegalScreenProps> = ({ navigateTo, user }) => {
  const [activeTab, setActiveTab] = useState<'mentions' | 'cgu' | 'privacy'>('cgu');

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-gray-100 min-h-full flex flex-col">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center">
          <button onClick={() => navigateTo(user ? Screen.Profile : Screen.Find)} className="text-gray-600 p-2 rounded-full hover:bg-gray-100 mr-2 transition-colors" aria-label="Retour">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <h1 className="text-xl font-bold text-gray-900">Informations Légales</h1>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-gray-200 bg-white">
          <button
            onClick={() => scrollToSection('mentions')}
            className="flex-1 py-3 px-4 text-sm font-medium text-gray-600 hover:text-teal-600 border-b-2 border-transparent hover:border-teal-600 whitespace-nowrap"
          >
            Mentions Légales
          </button>
          <button
            onClick={() => scrollToSection('cgu')}
            className="flex-1 py-3 px-4 text-sm font-medium text-gray-600 hover:text-teal-600 border-b-2 border-transparent hover:border-teal-600 whitespace-nowrap"
          >
            CGU
          </button>
          <button
            onClick={() => scrollToSection('privacy')}
            className="flex-1 py-3 px-4 text-sm font-medium text-gray-600 hover:text-teal-600 border-b-2 border-transparent hover:border-teal-600 whitespace-nowrap"
          >
            Confidentialité
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-12 pb-20">

          {/* Mentions Légales */}
          <section id="mentions" className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-teal-700 mb-6 border-b pb-2">Mentions Légales</h2>
            <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
              <p>Conformément aux dispositions des Articles 6-III et 19 de la Loi n°2004-575 du 21 juin 2004 pour la Confiance dans l’économie numérique, dite L.C.E.N., il est porté à la connaissance des utilisateurs et visiteurs de l'application <strong>Tidjob Lokal</strong> les présentes mentions légales.</p>
              <p>La connexion et la navigation sur l'application Tidjob Lokal par l’Utilisateur implique acceptation intégrale et sans réserve des présentes mentions légales.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 1 - L'Éditeur</h3>
              <p>L'édition de l'application Tidjob Lokal est assurée par :</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Nom commercial</strong> : Tidjob Lokal</li>
                <li><strong>Forme juridique</strong> : Entreprise Individuelle (EI)</li>
                <li><strong>Localisation</strong> : Oissel (76350), France</li>
                <li><strong>Numéro SIREN</strong> : 527 491 054</li>
                <li><strong>Contact</strong> : <a href="mailto:contact@tidjob.com" className="text-teal-600 hover:underline">contact@tidjob.com</a></li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 2 - Les Hébergeurs</h3>
              <p>
                L'hébergement de l'interface web (frontend) est assuré par <strong>Vercel Inc.</strong> (San Francisco, USA) et l'hébergement du serveur applicatif (backend) est assuré par <strong>Render Services, Inc.</strong> (San Francisco, USA).
              </p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 3 - Accès à l'application</h3>
              <p>L'application est accessible par tout endroit, 7j/7, 24h/24 sauf cas de force majeure ou maintenance. L'Éditeur ne saurait être tenu responsable en cas de modification, interruption ou suspension de l'application.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 4 - Collecte des données</h3>
              <p>L'application assure une collecte et un traitement d'informations personnelles dans le respect de la vie privée conformément à la loi n°78-17 du 6 janvier 1978. L'Utilisateur dispose d'un droit d'accès, de rectification, de suppression et d'opposition de ses données personnelles.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 5 - Propriété intellectuelle</h3>
              <p>Toute utilisation, reproduction, diffusion, commercialisation, modification de toute ou partie de l'application Tidjob Lokal, sans autorisation de l’Editeur est prohibée.</p>
            </div>
          </section>

          {/* CGU */}
          <section id="cgu" className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-teal-700 mb-6 border-b pb-2">Conditions Générales d'Utilisation (CGU)</h2>
            <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
              <p className="font-medium text-gray-500">Dernière mise à jour : 17 Décembre 2026</p>
              <p>Les présentes CGU encadrent l'accès et l’utilisation de l'application <strong>Tidjob Lokal</strong>.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 1 : Mentions Légales</h3>
              <p>Voir section "Mentions Légales" ci-dessus.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 2 : Accès et Gratuité</h3>
              <p>Tidjob Lokal met en relation des <strong>Clients</strong> et des <strong>Prestataires</strong> (particuliers ou professionnels). L'inscription, la publication d'annonces et la messagerie sont gratuites pendant la phase de lancement (hors coûts internet). Le paiement des prestations s'effectue directement entre utilisateurs, sans intermédiaire financier de Tidjob Lokal.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 3 : Inscription, Statut et Compte</h3>
              <p>L'inscription est requise pour publier, contacter ou laisser un avis. L'Utilisateur s'engage à fournir des informations exactes (y compris son statut particulier/professionnel et son SIRET le cas échéant) et à préserver la confidentialité de son mot de passe.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 4 : Contenus interdits & Modération</h3>
              <p>Sont strictement interdits : activités illégales, vente de biens sans service associé, usurpation d'identité, tarifs trompeurs, spam, harcèlement ou discrimination. Chaque annonce et profil peut être signalé. L'Éditeur se réserve le droit de retirer sans préavis tout contenu non conforme et de suspendre ou supprimer le compte concerné en cas d'abus.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 5 : Avis et Droit de réponse</h3>
              <p>Les utilisateurs connectés peuvent publier un avis honnête et objectif après un échange ou une prestation (un avis maximum par prestataire, auto-évaluation interdite). Le prestataire dispose d'un droit de réponse public. Tout avis diffamatoire ou frauduleux peut être signalé à <a href="mailto:contact@tidjob.com" className="text-teal-600 hover:underline">contact@tidjob.com</a>.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 6 : Annulation, Catégories sensibles et Responsabilité</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Rôle d'intermédiaire</strong> : Tidjob Lokal n'est pas partie aux contrats conclus entre utilisateurs et ne saurait être tenu responsable de l'exécution, de l'annulation ou du règlement des prestations.</li>
                <li><strong>Catégories sensibles</strong> : pour la garde d'enfant, le covoiturage, les travaux réglementés ou le bien-être, les utilisateurs s'engagent à vérifier mutuellement les qualifications, assurances, agréments et obligations déclaratives (ex. CESU, SIRET) applicables.</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 7 : Propriété Intellectuelle</h3>
              <p>Tous les contenus de l'application sont protégés par le droit d'auteur. Reproduction interdite sans autorisation.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 8 : Données Personnelles & Cookies</h3>
              <p>Régies par la Politique de Confidentialité ci-dessous. Le choix relatif aux cookies non essentiels est recueilli via le bandeau dédié.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Article 9 : Droit Applicable & Médiation</h3>
              <p>Législation française. En cas de litige, une solution amiable est recherchée en priorité via <a href="mailto:contact@tidjob.com" className="text-teal-600 hover:underline">contact@tidjob.com</a> avant toute saisine des tribunaux français compétents.</p>
            </div>
          </section>

          {/* Politique de Confidentialité */}
          <section id="privacy" className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-teal-700 mb-6 border-b pb-2">Politique de Confidentialité</h2>
            <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
              <p className="font-medium text-gray-500">Dernière mise à jour : 17 Décembre 2026</p>
              <p><strong>Tidjob Lokal</strong> traite vos données personnelles conformément au RGPD (Règlement UE 2016/679) et à la loi Informatique et Libertés.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">1. Responsable du Traitement</h3>
              <p>Tidjob Lokal (Entreprise Individuelle, SIREN 527 491 054), Oissel (76350), France — contact : <a href="mailto:contact@tidjob.com" className="text-teal-600 hover:underline">contact@tidjob.com</a>.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">2. Données Réellement Collectées</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Identification :</strong> nom, prénom, photo de profil, statut particulier/pro et numéro SIRET (si fourni).</li>
                <li><strong>Contact :</strong> adresse email, numéro de téléphone (si renseigné).</li>
                <li><strong>Localisation :</strong> ville, code postal, département et coordonnées de la commune (via l'API officielle geo.api.gouv.fr).</li>
                <li><strong>Contenu & activité :</strong> offres, demandes, avis, alertes de recherche, signalements et messages échangés.</li>
                <li><strong>Technique :</strong> mot de passe haché, journaux de connexion et sécurité.</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">3. Finalités & Bases Légales</h3>
              <p>Exécution du contrat (gestion du compte, mise en relation, messagerie, avis), consentement (alertes email, cookies non essentiels), intérêt légitime (modération, lutte contre la fraude) et obligations légales.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">4. Sous-traitants & Transferts</h3>
              <p>Les données sont hébergées par <strong>Vercel Inc.</strong> (frontend, États-Unis) et <strong>Render Services, Inc.</strong> (backend et base de données, États-Unis), encadrés par des clauses contractuelles types (CCT) conformes au RGPD. L'autocomplétion des communes interroge <strong>geo.api.gouv.fr</strong> (France). Aucune donnée n'est revendue à des tiers.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">5. Durées de Conservation</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Compte et annonces :</strong> durée d'activité du compte, puis suppression ou anonymisation sous 30 jours après clôture (ou 3 ans d'inactivité).</li>
                <li><strong>Alertes de recherche :</strong> 12 mois maximum ou jusqu'à désinscription.</li>
                <li><strong>Logs techniques et modération :</strong> 12 mois maximum à des fins de sécurité et preuve.</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">6. Cookies & Consentement</h3>
              <p>Les cookies strictement nécessaires assurent l'authentification et les préférences locales. Tout cookie de mesure d'audience n'est activé qu'après votre consentement explicite via le bandeau cookies, modifiable à tout moment.</p>

              <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">7. Vos Droits</h3>
              <p>Accès, rectification, effacement, limitation, portabilité et opposition en écrivant à <a href="mailto:contact@tidjob.com" className="text-teal-600 hover:underline">contact@tidjob.com</a>. Vous disposez également du droit d'introduire une réclamation auprès de la CNIL (www.cnil.fr).</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default LegalScreen;