const express = require('express');
const router = express.Router();
const { Report } = require('../models');

// @desc    Submit a moderation report (service, profile, or request)
// @route   POST /api/reports
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { targetType, targetId, targetTitle, reason, reporterEmail, reporterId } = req.body;

    if (!['service', 'profile', 'request'].includes(targetType)) {
      return res.status(400).json({ error: 'Type de signalement invalide.' });
    }
    if (!targetId || !reason || String(reason).trim().length < 5) {
      return res.status(400).json({ error: 'Veuillez préciser le motif du signalement (min. 5 caractères).' });
    }

    const report = await Report.create({
      targetType,
      targetId: String(targetId),
      targetTitle: targetTitle ? String(targetTitle).slice(0, 200) : null,
      reason: String(reason).trim(),
      reporterEmail: reporterEmail ? String(reporterEmail).trim().toLowerCase() : null,
      reporterId: reporterId ? Number(reporterId) : null,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Signalement transmis à l’équipe de modération.',
      report
    });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Impossible d’enregistrer le signalement.' });
  }
});

module.exports = router;
