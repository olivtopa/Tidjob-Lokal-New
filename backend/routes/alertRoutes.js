const express = require('express');
const router = express.Router();
const { SearchAlert } = require('../models');

// @desc    Create an email alert for a search with no results
// @route   POST /api/alerts
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { email, query, category, city, zipCode, department, radiusKm } = req.body;
    if (!email || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Veuillez renseigner une adresse email valide.' });
    }

    const alert = await SearchAlert.create({
      email: String(email).trim().toLowerCase(),
      query: query ? String(query).trim() : null,
      category: category && category !== 'Tous' ? String(category).trim() : null,
      city: city ? String(city).trim() : null,
      zipCode: zipCode ? String(zipCode).trim() : null,
      department: department ? String(department).trim() : null,
      radiusKm: radiusKm ? Number(radiusKm) : 10
    });

    res.status(201).json({
      success: true,
      message: 'Alerte enregistrée ! Vous serez prévenu dès qu’une offre correspondante sera publiée.',
      alert
    });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Impossible de créer l’alerte.' });
  }
});

module.exports = router;
