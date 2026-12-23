
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Service = require("../models/Service");

// Vérifier si l'utilisateur peut accéder au rendez-vous
const canAccessAppointment = async (appointment, user) => {
  if (user.role === "admin") return true;

  if (user.role === "patient") {
    return appointment.patient._id.toString() === user._id.toString();
  }

  if (user.role === "doctor") {
    return appointment.doctor.user._id.toString() === user._id.toString();
  }

  return false;
};

// GET : Afficher tous les rendez-vous (admin)
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patient", "firstName lastName email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "firstName lastName email",
        },
      })
      .populate("service", "name category price duration")
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des rendez-vous.",
      error: error.message,
    });
  }
};

// GET : Afficher les rendez-vous de l'utilisateur connecté
const getMyAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "patient") {
      filter.patient = req.user._id;
    } else if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({ user: req.user._id });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Profil médecin introuvable.",
        });
      }

      filter.doctor = doctor._id;
    } else {
      return res.status(403).json({
        success: false,
        message: "Cette fonctionnalité est réservée aux patients et médecins.",
      });
    }

    const appointments = await Appointment.find(filter)
      .populate("patient", "firstName lastName email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "firstName lastName email",
        },
      })
      .populate("service", "name category price duration")
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de vos rendez-vous.",
      error: error.message,
    });
  }
};

// GET : Afficher un rendez-vous par ID
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du rendez-vous invalide.",
      });
    }

    const appointment = await Appointment.findById(id)
      .populate("patient", "firstName lastName email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "firstName lastName email",
        },
      })
      .populate("service", "name category price duration");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Rendez-vous introuvable.",
      });
    }

    const allowed = await canAccessAppointment(appointment, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Accès refusé à ce rendez-vous.",
      });
    }

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du rendez-vous.",
      error: error.message,
    });
  }
};

// POST : Créer un rendez-vous (patient connecté)
const createAppointment = async (req, res) => {
  try {
    const {
      doctor: doctorId,
      service: serviceId,
      appointmentDate,
      appointmentTime,
      reason = "",
    } = req.body;

    if (!doctorId || !serviceId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        success: false,
        message: "Le médecin, le service, la date et l'heure sont obligatoires.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(doctorId) ||
      !mongoose.Types.ObjectId.isValid(serviceId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du médecin ou du service invalide.",
      });
    }

    const date = new Date(appointmentDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Date du rendez-vous invalide.",
      });
    }

    if (date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "La date du rendez-vous doit être dans le futur.",
      });
    }

    // Vérifier le format de l'heure HH:mm
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(appointmentTime)) {
      return res.status(400).json({
        success: false,
        message: "Format de l'heure invalide. Utilisez HH:mm.",
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(404).json({
        success: false,
        message: "Médecin introuvable ou indisponible.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service introuvable ou désactivé.",
      });
    }

    // Vérifier que le médecin propose ce service
    if (!doctor.services.some((id) => id.toString() === serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Ce médecin ne propose pas ce service.",
      });
    }

    // Empêcher deux rendez-vous actifs au même créneau
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: date,
      appointmentTime,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "Ce créneau est déjà réservé.",
      });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      service: serviceId,
      appointmentDate: date,
      appointmentTime,
      reason,
    });

    const result = await Appointment.findById(appointment._id)
      .populate("patient", "firstName lastName email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "firstName lastName email",
        },
      })
      .populate("service", "name category price duration");

    res.status(201).json({
      success: true,
      message: "Rendez-vous créé avec succès.",
      appointment: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création du rendez-vous.",
      error: error.message,
    });
  }
};

// PATCH : Modifier le statut (admin ou médecin concerné)
const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled",
      "completed",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du rendez-vous invalide.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Statut invalide.",
      });
    }

    const appointment = await Appointment.findById(id).populate({
      path: "doctor",
      populate: {
        path: "user",
        select: "firstName lastName",
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Rendez-vous introuvable.",
      });
    }

    if (req.user.role === "doctor") {
      const isOwnAppointment =
        appointment.doctor.user._id.toString() === req.user._id.toString();

      if (!isOwnAppointment) {
        return res.status(403).json({
          success: false,
          message: "Vous ne pouvez pas modifier ce rendez-vous.",
        });
      }

      if (!["confirmed", "completed"].includes(status)) {
        return res.status(403).json({
          success: false,
          message: "Le médecin peut confirmer ou terminer un rendez-vous.",
        });
      }
    }

    if (appointment.status === "cancelled" ||
        appointment.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Ce rendez-vous est déjà terminé ou annulé.",
      });
    }

    appointment.status = status;
    await appointment.save();

    const updatedAppointment = await Appointment.findById(id)
      .populate("patient", "firstName lastName email")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "firstName lastName email",
        },
      })
      .populate("service", "name category price");

    res.status(200).json({
      success: true,
      message: "Statut du rendez-vous modifié avec succès.",
      appointment: updatedAppointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du statut.",
      error: error.message,
    });
  }
};

// PATCH : Annuler un rendez-vous (patient concerné ou admin)
const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Identifiant du rendez-vous invalide.",
      });
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Rendez-vous introuvable.",
      });
    }

    if (
      req.user.role === "patient" &&
      appointment.patient.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez pas annuler ce rendez-vous.",
      });
    }

    if (!["patient", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Seul le patient concerné ou l'administrateur peut annuler.",
      });
    }

    if (["cancelled", "completed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "Ce rendez-vous est déjà terminé ou annulé.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Rendez-vous annulé avec succès.",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'annulation du rendez-vous.",
      error: error.message,
    });
  }
};

module.exports = {
  getAppointments,
  getMyAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
};
