const { User, Service, ServiceRequest, Review, Conversation, Message } = require('../models');

// @desc    Fetch all providers
// @route   GET /api/providers
// @access  Public
const getProviders = async (req, res) => {
  try {
    const providers = await User.findAll({
      where: { role: 'user', isSuspended: false },
      attributes: [
        'id',
        'name',
        'avatarUrl',
        'city',
        'zipCode',
        'department',
        'accountType',
        'siret',
        'emailVerified',
        'phoneVerified',
        'identityVerified',
        'createdAt'
      ]
    });
    res.json(providers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Fetch public profile of a provider by ID
// @route   GET /api/providers/:id
// @access  Public
const getProviderById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: [
        'id',
        'name',
        'avatarUrl',
        'city',
        'zipCode',
        'department',
        'accountType',
        'siret',
        'emailVerified',
        'phoneVerified',
        'identityVerified',
        'isSuspended',
        'createdAt'
      ]
    });

    if (!user || user.isSuspended) {
      return res.status(404).json({ error: 'Profil prestataire introuvable.' });
    }

    const [services, reviews, completedMissionsCount, providerConversations] = await Promise.all([
      Service.findAll({
        where: { providerId: user.id },
        include: [
          {
            association: 'provider',
            attributes: ['id', 'name', 'avatarUrl', 'city', 'zipCode', 'department', 'accountType', 'siret']
          }
        ],
        order: [['createdAt', 'DESC']]
      }),
      Review.findAll({
        where: { providerId: user.id },
        include: [{ association: 'author', attributes: ['id', 'name', 'avatarUrl'] }],
        order: [['createdAt', 'DESC']]
      }),
      ServiceRequest.count({
        where: { providerId: user.id, status: 'completed' }
      }),
      Conversation.findAll({
        where: { providerId: user.id },
        include: [{ association: 'messages', attributes: ['senderId', 'createdAt'] }],
        limit: 50
      })
    ]);

    // Compute average first-response time in minutes when measurable
    const responseDelaysMinutes = [];
    for (const conv of providerConversations) {
      const msgs = (conv.messages || []).slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const firstClientMsg = msgs.find((m) => Number(m.senderId) !== Number(user.id));
      if (!firstClientMsg) continue;
      const firstProviderReply = msgs.find(
        (m) => Number(m.senderId) === Number(user.id) && new Date(m.createdAt) >= new Date(firstClientMsg.createdAt)
      );
      if (firstProviderReply) {
        const diffMin = (new Date(firstProviderReply.createdAt) - new Date(firstClientMsg.createdAt)) / 60000;
        if (diffMin >= 0 && diffMin <= 60 * 24 * 14) {
          responseDelaysMinutes.push(diffMin);
        }
      }
    }
    const avgResponseMinutes =
      responseDelaysMinutes.length > 0
        ? Math.round(responseDelaysMinutes.reduce((a, b) => a + b, 0) / responseDelaysMinutes.length)
        : null;

    const reviewsCount = reviews.length;
    const avgRating =
      reviewsCount > 0
        ? Math.round((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviewsCount) * 10) / 10
        : 0;

    res.json({
      id: user.id,
      name: user.name,
      avatarUrl: user.avatarUrl,
      city: user.city,
      zipCode: user.zipCode,
      department: user.department,
      accountType: user.accountType,
      siret: user.siret,
      emailVerified: Boolean(user.emailVerified),
      phoneVerified: Boolean(user.phoneVerified),
      identityVerified: Boolean(user.identityVerified),
      createdAt: user.createdAt,
      servicesCount: services.length,
      completedMissionsCount,
      rating: avgRating,
      reviewsCount,
      avgResponseMinutes,
      services,
      reviews
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getProviders,
  getProviderById
};
