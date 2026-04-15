const mongoose = require('mongoose');

const generatedDocumentSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // ID venant de Keycloak
  jobOfferId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobOffer' },
  content: { type: String, required: true },
  type: { type: String, enum: ['CV', 'CoverLetter'], default: 'CoverLetter' }
}, { timestamps: true });

module.exports = mongoose.model('GeneratedDocument', generatedDocumentSchema);