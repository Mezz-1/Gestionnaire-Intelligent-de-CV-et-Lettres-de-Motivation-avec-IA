const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.post('/keycloak-callback', async (req, res) => {
  try {
    const { keycloakId, email, firstName, lastName } = req.body;
    
    let user = await User.findOne({ keycloakId });
    
    if (!user) {
      user = await User.create({
        keycloakId,
        email,
        firstName,
        lastName
      });
    }
    
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token' });
    }
    
    // Get user info from Keycloak
    const response = await axios.get(
      `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    let user = await User.findOne({ keycloakId: response.data.sub });
    
    if (!user) {
      user = await User.create({
        keycloakId: response.data.sub,
        email: response.data.email,
        firstName: response.data.given_name,
        lastName: response.data.family_name
      });
    }
    
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;