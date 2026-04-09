const express = require('express');
const router = express.Router();
const GeneratedDocument = require('../models/GeneratedDocument');

// Get all documents
router.get('/', async (req, res) => {
  try {
    const documents = await GeneratedDocument.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('jobOfferId');
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get document by id
router.get('/:id', async (req, res) => {
  try {
    const document = await GeneratedDocument.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('jobOfferId');
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete document
router.delete('/:id', async (req, res) => {
  try {
    await GeneratedDocument.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;