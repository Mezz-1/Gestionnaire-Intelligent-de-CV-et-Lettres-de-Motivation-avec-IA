const express = require('express');
const router = express.Router();
const aiService = require('../services/ai.service');

// Améliorer une expérience
router.post('/improve-experience/:id', async (req, res) => {
  try {
    const improved = await aiService.improveExperience(req.params.id);
    res.json({ improved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Générer une lettre
router.post('/generate-cover-letter/:jobOfferId', async (req, res) => {
  try {
    const userId = req.user.sub || req.user._id;
    const letter = await aiService.generateCoverLetter(userId, req.params.jobOfferId);
    res.json({ letter });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Email de candidature
router.post('/generate-email/:jobOfferId', async (req, res) => {
  try {
    const userId = req.user.sub || req.user._id;
    const email = await aiService.generateEmail(userId, req.params.jobOfferId);
    res.json({ email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Résumé de profil
router.post('/generate-summary', async (req, res) => {
  try {
    const userId = req.user.sub || req.user._id;
    const summary = await aiService.generateProfileSummary(userId);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// NOUVEAU : Générer CV Complet
router.post('/generate-full-cv', async (req, res) => {
  try {
    const userId = req.user.sub || req.user._id;
    const cvContent = await aiService.generateFullCV(userId);
    res.json({ cvContent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Suggestions libres
router.post('/suggest-improvements', async (req, res) => {
  try {
    const suggestions = await aiService.suggestImprovements(req.body.text);
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;