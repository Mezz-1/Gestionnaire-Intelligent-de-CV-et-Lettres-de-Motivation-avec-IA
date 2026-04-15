const axios = require('axios');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Token manquant' });

  const token = authHeader.split(' ')[1];

  try {
    // Vérification auprès de Keycloak
    const response = await axios.get(
      `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    // Synchronisation avec MongoDB
    let user = await User.findOne({ keycloakId: response.data.sub });
    
    if (!user) {
      user = await User.create({
        keycloakId: response.data.sub,
        email: response.data.email,
        firstName: response.data.given_name,
        lastName: response.data.family_name,
        role: 'candidat' // Rôle par défaut
      });
    }
    
    req.user = user; // On attache l'utilisateur complet à la requête
    next();
  } catch (error) {
    console.error('Erreur Auth Middleware:', error.message);
    res.status(401).json({ message: 'Session invalide ou expirée' });
  }
};