
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Générer un token JWT
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Inscription d'un utilisateur
const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    // Vérifier les champs obligatoires
    if (!firstName || !lastName || !email || !password || !phone) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires."
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée."
      });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const user = await User.create({
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone
    });

    // Générer le token
    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      message: "Inscription réussie.",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de l'inscription.",
      error: error.message
    });
  }
};

// Connexion d'un utilisateur
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires."
      });
    }

    // Rechercher l'utilisateur
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect."
      });
    }

    // Comparer les mots de passe
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect."
      });
    }

    // Générer le token
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      message: "Connexion réussie.",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la connexion.",
      error: error.message
    });
  }
};

module.exports = { register, login };
