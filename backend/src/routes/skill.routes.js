const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');

router.get('/', async (req, res) => {
  const data = await Skill.find({ userId: req.user._id });
  res.json(data);
});

router.post('/', async (req, res) => {
  const newItem = new Skill({ ...req.body, userId: req.user._id });
  await newItem.save();
  res.status(201).json(newItem);
});

router.delete('/:id', async (req, res) => {
  await Skill.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.json({ message: "Supprimé" });
});

module.exports = router;