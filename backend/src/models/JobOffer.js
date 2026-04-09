const mongoose = require('mongoose');

const jobOfferSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  requirements: String,
  location: String,
  salary: String,
  addedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('JobOffer', jobOfferSchema);