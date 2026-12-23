
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Appointment = require("../models/Appointment");

// Créer un avis après un rendez-vous terminé
const createReview = async (req, res) => {
  try {
    const { appointment, rating, comment } = req.body;

    if (!appointment || rating === undefined) {
      return res.status(400).json({
        success: false,
        message: "Le rendez-vous et la note sont obligatoires.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(appointment)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du rendez-vous invalide.",
      });
    }

    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        success: false,
        message: "La note doit être un nombre entier entre 1 et 5.",
      });
    }

    const appointmentFound = await Appointment.findById(appointment);

    if (!appointmentFound) {
      return res.status(404).json({
        success: false,
        message: "Rendez-vous introuvable.",
      });
    }

    if (appointmentFound.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez pas évaluer le rendez-vous d'un autre patient.",
      });
    }

    if (appointmentFound.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Vous pouvez évaluer uniquement un rendez-vous terminé.",
      });
    }

    const existingReview = await Review.findOne({ appointment });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "Un avis existe déjà pour ce rendez-vous.",
      });
    }

    const review = await Review.create({
      patient: req.user._id,
      doctor: appointmentFound.doctor,
      appointment,
      rating: Number(rating),
      comment: comment || "",
    });

    const populatedReview = await Review.findById(review._id)
      .populate("patient", "firstName lastName")
      .populate({
        path: "doctor",
        populate: { path: "user", select: "firstName lastName" },
      })
      .populate("appointment");

    return res.status(201).json({
      success: true,
      message: "Avis créé avec succès.",
      review: populatedReview,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la création de l'avis.",
      error: error.message,
    });
  }
};

// Afficher les avis du patient connecté
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ patient: req.user._id })
      .populate("patient", "firstName lastName")
      .populate({
        path: "doctor",
        populate: { path: "user", select: "firstName lastName" },
      })
      .populate("appointment")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des avis.",
      error: error.message,
    });
  }
};

// Afficher les avis d'un médecin
const getDoctorReviews = async (req, res) => {
  try {
    const { doctorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du médecin invalide.",
      });
    }

    const reviews = await Review.find({ doctor: doctorId })
      .populate("patient", "firstName lastName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des avis du médecin.",
      error: error.message,
    });
  }
};

// Modifier son propre avis
const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant de l'avis invalide.",
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Avis introuvable.",
      });
    }

    if (review.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez modifier que votre propre avis.",
      });
    }

    if (rating !== undefined) {
      if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
        return res.status(400).json({
          success: false,
          message: "La note doit être un nombre entier entre 1 et 5.",
        });
      }
      review.rating = Number(rating);
    }

    if (comment !== undefined) {
      review.comment = comment;
    }

    await review.save();

    return res.status(200).json({
      success: true,
      message: "Avis modifié avec succès.",
      review,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la modification de l'avis.",
      error: error.message,
    });
  }
};

// Supprimer son propre avis
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant de l'avis invalide.",
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Avis introuvable.",
      });
    }

    if (review.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez supprimer que votre propre avis.",
      });
    }

    await Review.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Avis supprimé avec succès.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de l'avis.",
      error: error.message,
    });
  }
};

module.exports = {
  createReview,
  getMyReviews,
  getDoctorReviews,
  updateReview,
  deleteReview,
};
