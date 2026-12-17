require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const app = express();
const PORT = process.env.PORT || 3001;

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/servicesRoutes');
const providerRoutes = require('./routes/providersRoutes');
const serviceRequestRoutes = require('./routes/serviceRequestRoutes');
const messageRoutes = require('./routes/messageRoutes');
const supportRoutes = require('./routes/supportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const alertRoutes = require('./routes/alertRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const reportRoutes = require('./routes/reportRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// CORS Configuration
const allowedOrigins = [
  'http://localhost:3000', // Vite default dev port
  'http://localhost:5173', // Vite default dev port (sometimes)
  'http://192.168.1.166:3000', // Allow local network access
  process.env.FRONTEND_URL, // Allow specific Vercel URL defined in env vars
  'https://tidjob.com',
  'https://www.tidjob.com'
];

// Helper to check for Vercel preview deployments
const isVercelOrigin = (origin) => origin && origin.endsWith('.vercel.app');

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Allow allowed origins and any Render deployment and any Vercel deployment
    if (allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.onrender.com') || isVercelOrigin(origin)) {
      return callback(null, true);
    }

    const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
    return callback(new Error(msg), false);
  }
};

const path = require('path');

// Middleware
app.use(cors(corsOptions)); // Use configured CORS
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/servicerequests', serviceRequestRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);

// Dynamic sitemap.xml for SEO
app.get('/api/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = (process.env.FRONTEND_URL || 'https://tidjob.com').replace(/\/+$/, '');
    const slugify = (str = '') =>
      String(str)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);

    const staticPaths = ['/', '/offres', '/demandes', '/proposer', '/demander', '/aide', '/confiance', '/mentions-legales'];
    const services = await db.Service.findAll({ attributes: ['id', 'title', 'updatedAt'], order: [['updatedAt', 'DESC']], limit: 500 });

    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
      ...services.map((s) => {
        const slug = slugify(s.title);
        const loc = `${baseUrl}/offres/${s.id}${slug ? `-${slug}` : ''}`;
        const lastmod = s.updatedAt ? new Date(s.updatedAt).toISOString().split('T')[0] : '';
        return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<changefreq>weekly</changefreq></url>`;
      })
    ];

    res.header('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  } catch (error) {
    res.status(500).send('Unable to generate sitemap');
  }
});

// Basic health check route
app.get('/', (req, res) => {
  res.send('Tidjob Lokal Backend is running!');
});

// Sync database and start server
// Start server immediately to handle requests (and CORS) even if DB fails
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

// Attempt to sync database
db.sequelize.sync({ alter: true }).then(async () => {
  console.log('✅ Database synchronized.');

  // Seed admin user
  const seedAdminUser = require('./utils/seeder');
  await seedAdminUser();

  try {
    // Force removal of NOT NULL constraint on ServiceId which might persist despite sync
    await db.sequelize.query('ALTER TABLE "Conversations" ALTER COLUMN "ServiceId" DROP NOT NULL;');
    console.log('✅ Fixed ServiceId constraint.');
  } catch (e) {
    console.log('⚠️ Could not alter ServiceId (might already be nullable or other error):', e.message);
  }
}).catch(err => {
  console.error('❌ Unable to connect to the database:', err);
  console.error('⚠️ Server is running but database is not connected. API calls may fail.');
});
