
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const userRoutes = require("./routes/userRoutes");
dotenv.config();

const connectDB = require("./config/db");

// Middlewares
const { protect } = require("./middlewares/authMiddleware");

// Routes
const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Accueil API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MediCare+ API is running successfully",
  });
});

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/users", userRoutes);

// Profil utilisateur connecté
app.get("/api/auth/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentification réussie",
    user: req.user,
  });
});

// Route introuvable
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route introuvable.",
  });
});

// Démarrage serveur
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
