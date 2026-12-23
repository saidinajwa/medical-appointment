
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Vérifier si l'utilisateur est authentifié
const protect = async (req, res, next) => {
  try {
    let token;

    // Récupérer le token dans le Header Authorization
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Accès refusé. Token manquant."
      });
    }

    // Vérifier le token JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Récupérer l'utilisateur connecté
    const user = await User.findById(decoded.id).select("-password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Utilisateur introuvable ou désactivé."
      });
    }

    // Ajouter l'utilisateur à la requête
    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Token invalide ou expiré."
    });
  }
};

module.exports = { protect };
