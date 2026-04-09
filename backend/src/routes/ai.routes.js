const express = require('express');
const router = express.Router();
const aiService = require('../services/ai.service');
const Experience = require('../models/Experience');
const JobOffer = require('../models/JobOffer');

// Améliorer une expérience
router.post('/improve-experience/:id', async (req, res) => {
  try {
    const experience = await Experience.findOne({ 
      _id: req.params.id, 
      userId: req.user._id 
    });
    
    if (!experience) {
      return res.status(404).json({ message: 'Expérience non trouvée' });
    }
    
    const improved = await aiService.improveExperience(experience);
    res.json({ original: experience.description, improved });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Générer résumé de profil (avec toutes les données)
router.post('/generate-summary', async (req, res) => {
  try {
    const summary = await aiService.generateProfileSummary(req.user._id);
    res.json({ summary });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Générer lettre de motivation (avec toutes les données)
router.post('/generate-cover-letter/:jobOfferId', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findOne({ 
      _id: req.params.jobOfferId, 
      userId: req.user._id 
    });
    
    if (!jobOffer) {
      return res.status(404).json({ message: 'Offre non trouvée' });
    }
    
    const letter = await aiService.generateCoverLetter(req.user._id, req.params.jobOfferId);
    
    // Sauvegarder le document
    const GeneratedDocument = require('../models/GeneratedDocument');
    await GeneratedDocument.create({
      userId: req.user._id,
      type: 'LM',
      content: letter,
      jobOfferId: jobOffer._id,
      aiModel: 'AI-Advanced'
    });
    
    res.json({ letter });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Générer email
router.post('/generate-email/:jobOfferId', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findOne({ 
      _id: req.params.jobOfferId, 
      userId: req.user._id 
    });
    
    if (!jobOffer) {
      return res.status(404).json({ message: 'Offre non trouvée' });
    }
    
    const email = await aiService.generateEmail(req.user._id, req.params.jobOfferId);
    
    const GeneratedDocument = require('../models/GeneratedDocument');
    await GeneratedDocument.create({
      userId: req.user._id,
      type: 'EMAIL',
      content: email,
      jobOfferId: jobOffer._id,
      aiModel: 'AI-Advanced'
    });
    
    res.json({ email });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Suggestions d'amélioration
router.post('/suggest-improvements', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ message: 'Texte requis' });
    }
    const suggestions = await aiService.suggestImprovements(text);
    res.json({ suggestions });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;