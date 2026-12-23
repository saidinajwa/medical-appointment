
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Vérifier que l'utilisateur est authentifié
    if (!req.user) {
      return res.status(401).json({
        message: "Vous devez être connecté."
      });
    }

    // Vérifier le rôle de l'utilisateur
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Accès interdit. Vous n'avez pas les permissions nécessaires."
      });
    }

    next();
  };
};

module.exports = { authorizeRoles };
