const express = require('express');
const router = express.Router();
const { AnalyticsEvent } = require('../models');

const ALLOWED_EVENTS = new Set([
  'search',
  'service_view',
  'contact_click',
  'signup_started',
  'signup_completed',
  'service_published',
  'request_published',
  'alert_created',
  'message_sent'
]);

// @desc    Record a privacy-friendly product analytics event
// @route   POST /api/analytics/event
// @access  Public
router.post('/event', async (req, res) => {
  try {
    const { eventType, query, category, city, resultCount, targetId, userId } = req.body || {};
    if (!eventType || !ALLOWED_EVENTS.has(eventType)) {
      return res.status(400).json({ error: 'Invalid eventType' });
    }

    await AnalyticsEvent.create({
      eventType,
      query: query ? String(query).slice(0, 120) : null,
      category: category ? String(category).slice(0, 80) : null,
      city: city ? String(city).slice(0, 80) : null,
      resultCount: typeof resultCount === 'number' ? resultCount : null,
      targetId: targetId ? String(targetId).slice(0, 64) : null,
      userId: userId ? Number(userId) : null
    });

    res.status(201).json({ ok: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
