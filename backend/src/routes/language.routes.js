const express = require('express');
const router = express.Router();
const Language = require('../models/Language');

// Get all languages
router.get('/', async (req, res) => {
  try {
    const languages = await Language.find({ userId: req.user._id });
    res.json(languages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create language
router.post('/', async (req, res) => {
  try {
    const language = await Language.create({
      ...req.body,
      userId: req.user._id
    });
    res.status(201).json(language);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update language
router.put('/:id', async (req, res) => {
  try {
    const language = await Language.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    res.json(language);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete language
router.delete('/:id', async (req, res) => {
  try {
    await Language.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;