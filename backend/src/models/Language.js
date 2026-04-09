const mongoose = require('mongoose');

const languageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Natif'], required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Language', languageSchema);