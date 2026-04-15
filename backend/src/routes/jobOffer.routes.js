const express = require('express');
const router = express.Router();
const JobOffer = require('../models/JobOffer');

router.get('/', async (req, res) => {
  const data = await JobOffer.find({ userId: req.user._id });
  res.json(data);
});

router.post('/', async (req, res) => {
  const newItem = new JobOffer({ ...req.body, userId: req.user._id });
  await newItem.save();
  res.status(201).json(newItem);
});

router.delete('/:id', async (req, res) => {
  await JobOffer.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.json({ message: "Offre supprimée" });
});

module.exports = router;