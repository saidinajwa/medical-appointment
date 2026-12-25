
const express = require("express");
const router = express.Router();

const {
  getDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

// Routes publiques
router.get("/", getDoctors);

// Routes réservées au médecin connecté
router.get(
  "/me",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile
);

router.put(
  "/me",
  protect,
  authorizeRoles("doctor"),
  updateMyDoctorProfile
);

// Route publique : afficher un médecin par ID
router.get("/:id", getDoctorById);

// Routes réservées à l'administrateur
router.post("/", protect, authorizeRoles("admin"), createDoctor);
router.put("/:id", protect, authorizeRoles("admin"), updateDoctor);
router.delete("/:id", protect, authorizeRoles("admin"), deleteDoctor);

module.exports = router;
