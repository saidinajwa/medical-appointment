
const mongoose = require("mongoose");
const User = require("../models/User");

// 1. Afficher tous les utilisateurs
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des utilisateurs.",
      error: error.message,
    });
  }
};

// 2. Afficher un utilisateur par son ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID utilisateur invalide.",
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de l'utilisateur.",
      error: error.message,
    });
  }
};

// 3. Modifier un utilisateur (administrateur)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID utilisateur invalide.",
      });
    }

    const { firstName, lastName, phone, role, isActive } = req.body;

    const updateData = {};

    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;

    if (role !== undefined) {
      if (!["patient", "doctor", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Rôle invalide.",
        });
      }
      updateData.role = role;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive doit être un booléen.",
        });
      }
      updateData.isActive = isActive;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Utilisateur modifié avec succès.",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification de l'utilisateur.",
      error: error.message,
    });
  }
};

// 4. Désactiver un utilisateur (administrateur)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID utilisateur invalide.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Utilisateur désactivé avec succès.",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la désactivation de l'utilisateur.",
      error: error.message,
    });
  }
};

// 5. Afficher le profil de l'utilisateur connecté
const getMyProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du profil.",
    });
  }
};

// 6. Modifier le profil de l'utilisateur connecté
const updateMyProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;

    const updateData = {};

    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profil modifié avec succès.",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du profil.",
      error: error.message,
    });
  }
};

// Exporter toutes les fonctions
module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
};
