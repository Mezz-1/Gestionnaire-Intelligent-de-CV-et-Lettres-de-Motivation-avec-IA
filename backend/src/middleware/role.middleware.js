// Vérifier si l'utilisateur est recruteur
const isRecruteur = (req, res, next) => {
  if (req.user && req.user.role === 'recruteur') {
    next();
  } else {
    res.status(403).json({ message: 'Accès refusé. Seuls les recruteurs peuvent effectuer cette action.' });
  }
};

// Vérifier si l'utilisateur est candidat
const isCandidat = (req, res, next) => {
  if (req.user && req.user.role === 'candidat') {
    next();
  } else {
    res.status(403).json({ message: 'Accès refusé. Cette action est réservée aux candidats.' });
  }
};

// Vérifier un rôle spécifique
const hasRole = (roles) => {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ message: 'Accès refusé. Vous n\'avez pas les permissions nécessaires.' });
    }
  };
};

module.exports = { isRecruteur, isCandidat, hasRole };