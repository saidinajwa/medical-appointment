
const express = require("express");
const router = express.Router();

const {
  createReview,
  getMyReviews,
  getDoctorReviews,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

// Avis du médecin (public)
router.get("/doctor/:doctorId", getDoctorReviews);

// Routes réservées aux patients
router.post("/", protect, authorizeRoles("patient"), createReview);
router.get("/my", protect, authorizeRoles("patient"), getMyReviews);
router.put("/:id", protect, authorizeRoles("patient"), updateReview);
router.delete("/:id", protect, authorizeRoles("patient"), deleteReview);

module.exports = router;
