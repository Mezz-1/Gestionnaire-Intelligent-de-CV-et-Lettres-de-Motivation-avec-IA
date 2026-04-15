const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  keycloakId: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  firstName: { type: String },
  lastName: { type: String },
  role: { 
    type: String, 
    enum: ['candidat', 'recruteur', 'admin'], 
    default: 'candidat' 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);