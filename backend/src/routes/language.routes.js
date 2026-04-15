const express = require('express');
const router = express.Router();
const Language = require('../models/Language');

router.get('/', async (req, res) => {
  const data = await Language.find({ userId: req.user._id });
  res.json(data);
});

router.post('/', async (req, res) => {
  const newItem = new Language({ ...req.body, userId: req.user._id });
  await newItem.save();
  res.status(201).json(newItem);
});

router.delete('/:id', async (req, res) => {
  await Language.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.json({ message: "Supprimé" });
});

module.exports = router;