const express = require('express');
const router = express.Router();
const { Review, User } = require('../models');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get reviews for a provider
// @route   GET /api/reviews/provider/:providerId
// @access  Public
router.get('/provider/:providerId', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { providerId: req.params.providerId },
      include: [
        {
          association: 'author',
          attributes: ['id', 'name', 'avatarUrl']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Create a review for a provider (basic anti-abuse)
// @route   POST /api/reviews
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { providerId, serviceId, rating, comment } = req.body;
    const numericProviderId = Number(providerId);
    const numericRating = Number(rating);

    if (!numericProviderId) {
      return res.status(400).json({ error: 'Prestataire invalide.' });
    }
    if (numericProviderId === Number(req.user.id)) {
      return res.status(400).json({ error: 'Vous ne pouvez pas laisser un avis sur votre propre profil.' });
    }
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'La note doit être comprise entre 1 et 5.' });
    }
    if (!comment || String(comment).trim().length < 5) {
      return res.status(400).json({ error: 'Veuillez écrire un commentaire d’au moins 5 caractères.' });
    }

    const provider = await User.findByPk(numericProviderId);
    if (!provider) {
      return res.status(404).json({ error: 'Prestataire introuvable.' });
    }

    // Anti-abuse: max 1 review per author -> provider
    const existing = await Review.findOne({
      where: { authorId: req.user.id, providerId: numericProviderId }
    });
    if (existing) {
      return res.status(409).json({ error: 'Vous avez déjà publié un avis pour ce prestataire.' });
    }

    const review = await Review.create({
      rating: numericRating,
      comment: String(comment).trim(),
      authorId: req.user.id,
      providerId: numericProviderId,
      serviceId: serviceId ? Number(serviceId) : null
    });

    const fullReview = await Review.findByPk(review.id, {
      include: [{ association: 'author', attributes: ['id', 'name', 'avatarUrl'] }]
    });

    res.status(201).json(fullReview);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// @desc    Provider replies to a review on their profile
// @route   PUT /api/reviews/:id/reply
// @access  Private
router.put('/:id/reply', protect, async (req, res) => {
  try {
    const { reply } = req.body;
    if (!reply || String(reply).trim().length < 2) {
      return res.status(400).json({ error: 'Veuillez saisir une réponse.' });
    }

    const review = await Review.findByPk(req.params.id);
    if (!review) {
      return res.status(404).json({ error: 'Avis introuvable.' });
    }
    if (Number(review.providerId) !== Number(req.user.id)) {
      return res.status(403).json({ error: 'Seul le prestataire concerné peut répondre à cet avis.' });
    }

    review.providerReply = String(reply).trim();
    review.providerRepliedAt = new Date();
    await review.save();

    const updated = await Review.findByPk(review.id, {
      include: [{ association: 'author', attributes: ['id', 'name', 'avatarUrl'] }]
    });

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
