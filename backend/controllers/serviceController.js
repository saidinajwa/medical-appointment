
const Service = require("../models/Service");

// 1. Afficher tous les services
const getServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des services.",
      error: error.message,
    });
  }
};

// 2. Afficher un service par son ID
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du service.",
      error: error.message,
    });
  }
};

// 3. Ajouter un service
const createService = async (req, res) => {
  try {
    const { name, description, category, price, duration } = req.body;

    if (!name || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Les champs name, description, category et price sont obligatoires.",
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Le prix doit être un nombre positif ou nul.",
      });
    }

    const service = await Service.create({
      name,
      description,
      category,
      price,
      duration,
    });

    res.status(201).json({
      success: true,
      message: "Service ajouté avec succès.",
      service,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Ce service existe déjà.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur lors de la création du service.",
      error: error.message,
    });
  }
};

// 4. Modifier un service
const updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service modifié avec succès.",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la modification du service.",
      error: error.message,
    });
  }
};

// 5. Supprimer un service (suppression logique)
const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service introuvable.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service désactivé avec succès.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du service.",
      error: error.message,
    });
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
