
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Service = require("../models/Service");

// GET : Afficher tous les médecins
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des médecins.",
      error: error.message,
    });
  }
};

// GET : Afficher un médecin par ID
const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant invalide.",
      });
    }

    const doctor = await Doctor.findById(id)
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Médecin introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du médecin.",
      error: error.message,
    });
  }
};

// GET : Afficher le profil du médecin connecté
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Profil médecin introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du profil médecin.",
      error: error.message,
    });
  }
};

// PUT : Modifier le profil du médecin connecté
const updateMyDoctorProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      bio,
      experience,
      consultationFee,
      services,
      isAvailable,
    } = req.body;

    // Récupérer le profil du médecin connecté
    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Profil médecin introuvable.",
      });
    }

    // Vérifier les informations professionnelles avant toute modification
    if (
      experience !== undefined &&
      (!Number.isFinite(Number(experience)) || Number(experience) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expérience invalide.",
      });
    }

    if (
      consultationFee !== undefined &&
      (!Number.isFinite(Number(consultationFee)) ||
        Number(consultationFee) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Tarif invalide.",
      });
    }

    if (services !== undefined) {
      if (
        !Array.isArray(services) ||
        !services.every((id) => mongoose.Types.ObjectId.isValid(id))
      ) {
        return res.status(400).json({
          success: false,
          message: "Liste des services invalide.",
        });
      }

      const count = await Service.countDocuments({
        _id: { $in: services },
        isActive: true,
      });

      if (count !== services.length) {
        return res.status(400).json({
          success: false,
          message: "Un ou plusieurs services sont invalides ou désactivés.",
        });
      }
    }

    if (
      isAvailable !== undefined &&
      typeof isAvailable !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Disponibilité invalide.",
      });
    }

    // Modifier les informations personnelles
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;

    await user.save();

    // Modifier les informations professionnelles
    if (bio !== undefined) doctor.bio = bio;
    if (experience !== undefined) doctor.experience = Number(experience);
    if (consultationFee !== undefined) {
      doctor.consultationFee = Number(consultationFee);
    }
    if (services !== undefined) doctor.services = services;
    if (isAvailable !== undefined) doctor.isAvailable = isAvailable;

    await doctor.save();

    const updatedDoctor = await Doctor.findById(doctor._id)
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    res.status(200).json({
      success: true,
      message: "Profil médecin modifié avec succès.",
      doctor: updatedDoctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du profil médecin.",
      error: error.message,
    });
  }
};

// POST : Ajouter un médecin
const createDoctor = async (req, res) => {
  try {
    const {
      user,
      services = [],
      bio = "",
      experience = 0,
      consultationFee,
    } = req.body;

    if (!user || consultationFee === undefined) {
      return res.status(400).json({
        success: false,
        message: "Le compte utilisateur et le tarif sont obligatoires.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(user)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide.",
      });
    }

    if (
      !Array.isArray(services) ||
      !services.every((id) => mongoose.Types.ObjectId.isValid(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Liste des services invalide.",
      });
    }

    if (
      !Number.isFinite(Number(consultationFee)) ||
      Number(consultationFee) < 0 ||
      !Number.isFinite(Number(experience)) ||
      Number(experience) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Le tarif et l'expérience doivent être des nombres positifs ou nuls.",
      });
    }

    const userExists = await User.findById(user);

    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    if (userExists.role !== "doctor") {
      return res.status(400).json({
        success: false,
        message: "L'utilisateur doit avoir le rôle doctor.",
      });
    }

    const existingDoctor = await Doctor.findOne({ user });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "Ce médecin possède déjà un profil.",
      });
    }

    if (services.length > 0) {
      const count = await Service.countDocuments({
        _id: { $in: services },
        isActive: true,
      });

      if (count !== services.length) {
        return res.status(400).json({
          success: false,
          message: "Un ou plusieurs services sont invalides ou désactivés.",
        });
      }
    }

    const doctor = await Doctor.create({
      user,
      services,
      bio,
      experience: Number(experience),
      consultationFee: Number(consultationFee),
    });

    const result = await Doctor.findById(doctor._id)
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    res.status(201).json({
      success: true,
      message: "Médecin ajouté avec succès.",
      doctor: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'ajout du médecin.",
      error: error.message,
    });
  }
};

// PUT : Modifier un médecin (administrateur)
const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant médecin invalide.",
      });
    }

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Médecin introuvable.",
      });
    }

    const {
      services,
      bio,
      experience,
      consultationFee,
      isAvailable,
    } = req.body;

    if (services !== undefined) {
      if (
        !Array.isArray(services) ||
        !services.every((serviceId) =>
          mongoose.Types.ObjectId.isValid(serviceId)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Liste des services invalide.",
        });
      }

      const count = await Service.countDocuments({
        _id: { $in: services },
        isActive: true,
      });

      if (count !== services.length) {
        return res.status(400).json({
          success: false,
          message: "Un ou plusieurs services sont invalides ou désactivés.",
        });
      }

      doctor.services = services;
    }

    if (bio !== undefined) doctor.bio = bio;

    if (experience !== undefined) {
      if (!Number.isFinite(Number(experience)) || Number(experience) < 0) {
        return res.status(400).json({
          success: false,
          message: "Expérience invalide.",
        });
      }
      doctor.experience = Number(experience);
    }

    if (consultationFee !== undefined) {
      if (
        !Number.isFinite(Number(consultationFee)) ||
        Number(consultationFee) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Tarif invalide.",
        });
      }
      doctor.consultationFee = Number(consultationFee);
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "La disponibilité doit être true ou false.",
        });
      }
      doctor.isAvailable = isAvailable;
    }

    await doctor.save();

    const updatedDoctor = await Doctor.findById(id)
      .populate("user", "firstName lastName email phone profileImage")
      .populate("services", "name category price duration");

    res.status(200).json({
      success: true,
      message: "Médecin modifié avec succès.",
      doctor: updatedDoctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du médecin.",
      error: error.message,
    });
  }
};

// DELETE : Désactiver un médecin
const deleteDoctor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant médecin invalide.",
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable: false },
      { new: true, runValidators: true }
    )
      .populate("user", "firstName lastName email")
      .populate("services", "name category");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Médecin introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Médecin désactivé avec succès.",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la désactivation du médecin.",
      error: error.message,
    });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};
