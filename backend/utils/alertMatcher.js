const { SearchAlert } = require('../models');
const sendEmail = require('./sendEmail');

const normalize = (str = '') =>
  String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const slugify = (str = '') =>
  normalize(str)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

/**
 * Matches newly published service against stored SearchAlerts and notifies matching emails.
 * Runs asynchronously in background; errors are logged and never block service creation.
 */
async function notifyMatchingAlerts(service) {
  try {
    const alerts = await SearchAlert.findAll();
    if (!alerts || alerts.length === 0) return;

    const baseUrl = (process.env.FRONTEND_URL || 'https://tidjob.com').replace(/\/+$/, '');
    const slug = slugify(service.title);
    const serviceUrl = `${baseUrl}/offres/${service.id}${slug ? `-${slug}` : ''}`;

    const serviceSearchable = normalize(
      [service.title, service.description, service.category, service.city, service.department]
        .filter(Boolean)
        .join(' ')
    );
    const serviceCat = normalize(service.category);
    const serviceCity = normalize(service.city);
    const serviceDept = normalize(service.department);

    const notifiedEmails = new Set();

    for (const alert of alerts) {
      if (!alert.email || notifiedEmails.has(alert.email)) continue;

      // Category check
      if (alert.category && normalize(alert.category) !== serviceCat) {
        continue;
      }

      // Location check (city or department)
      if (alert.city || alert.department) {
        const alertCity = normalize(alert.city);
        const alertDept = normalize(alert.department);
        const cityMatch = alertCity && serviceCity && serviceCity.includes(alertCity);
        const deptMatch = alertDept && serviceDept && (serviceDept.includes(alertDept) || alertDept.includes(serviceDept));
        if (!cityMatch && !deptMatch) {
          continue;
        }
      }

      // Query keyword check
      if (alert.query) {
        const tokens = normalize(alert.query).split(/\s+/).filter(Boolean);
        const allMatch = tokens.every((t) => serviceSearchable.includes(t));
        if (!allMatch) continue;
      }

      notifiedEmails.add(alert.email);

      const cityLabel = service.city ? ` à ${service.city}` : '';
      const subject = `Nouveau prestataire disponible${cityLabel} : ${service.title} — Tidjob Lokal`;
      const message =
        `Bonjour,\n\n` +
        `Bonne nouvelle ! Une nouvelle annonce correspondant à votre alerte vient d'être publiée sur Tidjob Lokal :\n\n` +
        `• Service : ${service.title}\n` +
        `• Catégorie : ${service.category}\n` +
        (service.city ? `• Ville : ${service.city}${service.zipCode ? ` (${service.zipCode})` : ''}\n` : '') +
        `• Voir l'annonce : ${serviceUrl}\n\n` +
        `À bientôt sur Tidjob Lokal !`;

      try {
        await sendEmail({ email: alert.email, subject, message });
      } catch (mailErr) {
        console.warn(`Alert email failed for ${alert.email}:`, mailErr.message);
      }
    }
  } catch (err) {
    console.error('Error in notifyMatchingAlerts:', err.message);
  }
}

module.exports = { notifyMatchingAlerts };
