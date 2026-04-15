const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Middleware pour vérifier que l'utilisateur est admin
const isAdmin = async (req, res, next) => {
  // Pour le développement : le premier utilisateur ou un email spécifique
  if (req.user && req.user.email === 'admin@example.com') {
    next();
  } else {
    res.status(403).json({ message: 'Accès réservé à l\'administrateur' });
  }
};

// Changer le rôle d'un utilisateur
router.put('/users/:userId/role', isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['candidat', 'recruteur'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { role },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    res.json({ message: `Le rôle de ${user.email} a été changé en ${role}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Lister tous les utilisateurs
router.get('/users', isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;