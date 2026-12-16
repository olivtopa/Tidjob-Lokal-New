
import React, { useState } from 'react';
import { Screen, User } from '../types';
import { API_BASE_URL } from '../constants';

interface HelpCenterScreenProps {
    navigateTo: (screen: Screen) => void;
    user: User | null;
}

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-gray-100 py-3">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex justify-between items-center w-full text-left font-medium text-gray-800"
            >
                <span>{question}</span>
                <span className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>
            {isOpen && (
                <p className="mt-2 text-gray-600 text-sm leading-relaxed">
                    {answer}
                </p>
            )}
        </div>
    );
};

const HelpCenterScreen: React.FC<HelpCenterScreenProps> = ({ navigateTo, user }) => {
    return (
        <div className="bg-gray-100 min-h-full pb-20">
            <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
                <button onClick={() => navigateTo(user ? Screen.Profile : Screen.Find)} className="text-gray-600 mr-4" aria-label="Retour">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold text-gray-800">Centre d'aide</h1>
            </div>

            <div className="p-4 space-y-6">

                {/* Section FAQ */}
                <section className="bg-white rounded-xl shadow-sm p-5">
                    <h2 className="text-lg font-bold text-teal-600 mb-4">Questions Fréquentes</h2>

                    <FAQItem
                        question="Tidjob Lokal est-il gratuit ?"
                        answer="Oui, l'inscription, la consultation des annonces, la publication d'offres ou de demandes et la messagerie sont 100 % gratuites et sans commission."
                    />
                    <FAQItem
                        question="Comment proposer un service ou publier une demande ?"
                        answer="Depuis l'onglet Offres, cliquez sur « Proposer un service ». Depuis l'onglet Demandes, cliquez sur « Publier une demande ». Si vous n'êtes pas encore connecté, la création d'un compte gratuit vous sera proposée."
                    />
                    <FAQItem
                        question="Comment contacter un prestataire ?"
                        answer="Cliquez sur l'annonce qui vous intéresse pour voir tous les détails, puis rédigez votre message en bas de la fiche pour démarrer une discussion directe."
                    />
                    <FAQItem
                        question="Comment se passe le paiement ?"
                        answer="Tidjob Lokal met en relation des particuliers. Le règlement s'effectue directement entre vous et le prestataire selon les modalités convenues ensemble. Par sécurité, évitez tout acompte à distance avant la réalisation de la prestation."
                    />
                    <FAQItem
                        question="J'ai oublié mon mot de passe"
                        answer="Sur l'écran de connexion, cliquez sur « Mot de passe oublié ? » et saisissez votre adresse email pour recevoir un lien de réinitialisation."
                    />
                    <FAQItem
                        question="Comment signaler une annonce ou un problème ?"
                        answer="Utilisez le formulaire de contact ci-dessous ou écrivez-nous à contact@tidjob.com en précisant le titre de l'annonce ou le nom du profil concerné."
                    />
                </section>

                {/* Section Contact Form */}
                <section className="bg-white rounded-xl shadow-sm p-5">
                    <h2 className="text-lg font-bold text-teal-600 mb-2">Nous contacter</h2>
                    <p className="text-gray-600 text-sm mb-4">
                        Vous ne trouvez pas la réponse à votre question ? Envoyez-nous un message directement ou écrivez à{' '}
                        <a href="mailto:contact@tidjob.com" className="text-teal-600 font-medium hover:underline">
                            contact@tidjob.com
                        </a>.
                    </p>

                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        const form = e.target as HTMLFormElement;
                        const messageInput = form.elements.namedItem('message') as HTMLTextAreaElement;
                        const nameInput = form.elements.namedItem('name') as HTMLInputElement | null;
                        const emailInput = form.elements.namedItem('email') as HTMLInputElement | null;
                        const message = messageInput.value;
                        const contactName = user?.name || nameInput?.value.trim() || '';
                        const contactEmail = user?.email || emailInput?.value.trim() || '';
                        const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;

                        if (!message.trim()) return;
                        if (!user && !contactEmail) {
                            alert('Veuillez indiquer votre adresse email afin que nous puissions vous répondre.');
                            return;
                        }

                        submitButton.disabled = true;
                        submitButton.textContent = 'Envoi...';

                        try {
                            const response = await fetch(`${API_BASE_URL}/support/contact`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    message,
                                    email: contactEmail,
                                    name: contactName
                                })
                            });

                            if (response.ok) {
                                alert('Message envoyé avec succès !');
                                messageInput.value = '';
                                if (nameInput) nameInput.value = '';
                                if (emailInput) emailInput.value = '';
                            } else {
                                alert('Erreur lors de l\'envoi.');
                            }
                        } catch (error) {
                            console.error(error);
                            alert('Erreur de connexion.');
                        } finally {
                            submitButton.disabled = false;
                            submitButton.textContent = 'Envoyer le message';
                        }
                    }}>
                        {!user && (
                            <div className="space-y-3 mb-3">
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    placeholder="Votre nom"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                                />
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="Votre adresse email (pour vous répondre)"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500"
                                />
                            </div>
                        )}
                        <textarea
                            name="message"
                            rows={4}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 mb-3"
                            placeholder="Votre message..."
                        ></textarea>

                        <button
                            type="submit"
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-teal-300"
                        >
                            Envoyer le message
                        </button>
                    </form>
                </section>

            </div>
        </div>
    );
};

export default HelpCenterScreen;
