const express = require('express');
const router = express.Router();
const Education = require('../models/Education');

router.get('/', async (req, res) => {
  const data = await Education.find({ userId: req.user._id });
  res.json(data);
});

router.post('/', async (req, res) => {
  const newItem = new Education({ ...req.body, userId: req.user._id });
  await newItem.save();
  res.status(201).json(newItem);
});

router.put('/:id', async (req, res) => {
  const updated = await Education.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    { new: true }
  );
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  await Education.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.json({ message: "Supprimé" });
});

module.exports = router;