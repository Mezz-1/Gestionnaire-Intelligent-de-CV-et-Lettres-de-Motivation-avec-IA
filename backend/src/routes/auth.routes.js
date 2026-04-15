const express = require('express');
const router = express.Router();

router.get('/me', (req, res) => {
  // Retourne l'utilisateur déjà injecté par le middleware
  res.json(req.user);
});

module.exports = router;