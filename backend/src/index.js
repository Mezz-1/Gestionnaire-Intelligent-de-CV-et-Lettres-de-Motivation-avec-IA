require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const authMiddleware = require('./middleware/auth.middleware');
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const experienceRoutes = require('./routes/experience.routes');
const educationRoutes = require('./routes/education.routes');
const skillRoutes = require('./routes/skill.routes');
const languageRoutes = require('./routes/language.routes');
const jobOfferRoutes = require('./routes/jobOffer.routes');
const documentRoutes = require('./routes/document.routes');
const aiRoutes = require('./routes/ai.routes');
const cvImportRoutes = require('./routes/cvImport.routes');

const app = express();

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes (public)
app.use('/api/auth', authRoutes);

// Routes (protected)
app.use('/api/profile', authMiddleware, profileRoutes);
app.use('/api/experiences', authMiddleware, experienceRoutes);
app.use('/api/educations', authMiddleware, educationRoutes);
app.use('/api/skills', authMiddleware, skillRoutes);
app.use('/api/languages', authMiddleware, languageRoutes);
app.use('/api/job-offers', authMiddleware, jobOfferRoutes);
app.use('/api/documents', authMiddleware, documentRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/cv-import', authMiddleware, cvImportRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong!',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 3001;  
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;