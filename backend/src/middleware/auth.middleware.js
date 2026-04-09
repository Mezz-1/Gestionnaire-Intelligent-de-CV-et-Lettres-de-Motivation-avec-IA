const axios = require('axios');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    // Vérifier le token avec Keycloak
    const response = await axios.get(
      `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    let user = await User.findOne({ keycloakId: response.data.sub });
    
    if (!user) {
      user = await User.create({
        keycloakId: response.data.sub,
        email: response.data.email,
        firstName: response.data.given_name || 'User',
        lastName: response.data.family_name || ''
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    console.error('Keycloak error:', error.response?.data || error.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;