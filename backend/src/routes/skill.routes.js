const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');

// Get all skills
router.get('/', async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user._id });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create skill
router.post('/', async (req, res) => {
  try {
    const skill = await Skill.create({
      ...req.body,
      userId: req.user._id
    });
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update skill
router.put('/:id', async (req, res) => {
  try {
    const skill = await Skill.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete skill
router.delete('/:id', async (req, res) => {
  try {
    await Skill.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;