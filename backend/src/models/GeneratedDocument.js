const mongoose = require('mongoose');

const generatedDocumentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['CV', 'LM', 'EMAIL'], required: true },
  content: { type: String, required: true },
  jobOfferId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobOffer' },
  aiModel: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GeneratedDocument', generatedDocumentSchema);