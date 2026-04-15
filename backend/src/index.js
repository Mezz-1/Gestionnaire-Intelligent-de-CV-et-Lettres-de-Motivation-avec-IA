require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

// Import des Middlewares
const authMiddleware = require('./middleware/auth.middleware');

// Import des Routes
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const experienceRoutes = require('./routes/experience.routes');
const educationRoutes = require('./routes/education.routes');
const skillRoutes = require('./routes/skill.routes');
const languageRoutes = require('./routes/language.routes');
const jobOfferRoutes = require('./routes/jobOffer.routes');
const aiRoutes = require('./routes/ai.routes');
// Optionnels selon votre avancement :
const documentRoutes = require('./routes/document.routes');
// const cvImportRoutes = require('./routes/cvImport.routes');

const app = express();


// --- CONFIGURATION SÉCURITÉ ---
// Protection contre les attaques par force brute (surtout pour l'IA)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite chaque IP à 100 requêtes par fenêtre
  message: { message: "Trop de requêtes, veuillez réessayer plus tard." }
});

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use('/api/', limiter); 


// --- CONNEXION BASE DE DONNÉES ---
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connecté'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

// --- ROUTES ---

// Route de santé (Healthcheck)
app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Toutes les routes ci-dessous sont protégées par Keycloak
app.use('/api/auth', authMiddleware, authRoutes);
app.use('/api/profile', authMiddleware, profileRoutes);
app.use('/api/experiences', authMiddleware, experienceRoutes);
app.use('/api/educations', authMiddleware, educationRoutes);
app.use('/api/skills', authMiddleware, skillRoutes);
app.use('/api/languages', authMiddleware, languageRoutes);
app.use('/api/job-offers', authMiddleware, jobOfferRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/documents', authMiddleware, documentRoutes);
// --- GESTION DES ERREURS ---

// Capture des routes inexistantes (404)
app.use((req, res) => {
  res.status(404).json({ message: "Route non trouvée" });
});

// Gestion d'erreurs globale (500)
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({ 
    message: err.message || "Une erreur interne est survenue",
    error: process.env.NODE_ENV === 'development' ? err : {} 
  });
});

// --- DÉMARRAGE ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`
  🚀 Serveur actif sur le port ${PORT}
  🔗 API Base URL: http://localhost:${PORT}/api
  🛡️ Protection Keycloak activée
  🤖 Service OpenAI prêt
  `);
});