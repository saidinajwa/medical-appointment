
const express = require("express");
const router = express.Router();

const {
  getAppointments,
  getMyAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
} = require("../controllers/appointmentController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

// Afficher tous les rendez-vous : administrateur
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAppointments
);

// Afficher les rendez-vous de l'utilisateur connecté
router.get(
  "/my",
  protect,
  authorizeRoles("patient", "doctor"),
  getMyAppointments
);

// Créer un rendez-vous : patient
router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  createAppointment
);

// Modifier le statut : administrateur ou médecin
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "doctor"),
  updateAppointmentStatus
);

// Annuler : patient ou administrateur
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("patient", "admin"),
  cancelAppointment
);

// Consulter un rendez-vous par ID
router.get(
  "/:id",
  protect,
  getAppointmentById
);

module.exports = router;
