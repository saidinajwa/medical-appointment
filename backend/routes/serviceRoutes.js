
const express = require("express");
const router = express.Router();

const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

// Lecture des services : accessible à tous
router.get("/", getServices);
router.get("/:id", getServiceById);

// Gestion des services : réservée à l'administrateur
router.post("/", protect, authorizeRoles("admin"), createService);
router.put("/:id", protect, authorizeRoles("admin"), updateService);
router.delete("/:id", protect, authorizeRoles("admin"), deleteService);

module.exports = router;
