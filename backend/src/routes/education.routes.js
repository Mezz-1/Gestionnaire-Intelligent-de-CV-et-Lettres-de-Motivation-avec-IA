const express = require('express');
const router = express.Router();
const Education = require('../models/Education');

// Get all educations
router.get('/', async (req, res) => {
  try {
    const educations = await Education.find({ userId: req.user._id }).sort({ startDate: -1 });
    res.json(educations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create education
router.post('/', async (req, res) => {
  try {
    const education = await Education.create({
      ...req.body,
      userId: req.user._id
    });
    res.status(201).json(education);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update education
router.put('/:id', async (req, res) => {
  try {
    const education = await Education.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    res.json(education);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete education
router.delete('/:id', async (req, res) => {
  try {
    await Education.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;