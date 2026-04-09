const express = require('express');
const router = express.Router();
const JobOffer = require('../models/JobOffer');

// Get all job offers
router.get('/', async (req, res) => {
  try {
    const jobOffers = await JobOffer.find({ userId: req.user._id }).sort({ addedAt: -1 });
    res.json(jobOffers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create job offer
router.post('/', async (req, res) => {
  try {
    const jobOffer = await JobOffer.create({
      ...req.body,
      userId: req.user._id
    });
    res.status(201).json(jobOffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update job offer
router.put('/:id', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    res.json(jobOffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete job offer
router.delete('/:id', async (req, res) => {
  try {
    await JobOffer.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;