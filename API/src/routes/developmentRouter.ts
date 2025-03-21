import { Router } from "express";
import {
  getDevelopments,
  getDevelopmentById,
  createDevelopment,
  updateDevelopment,
  deleteDevelopment,
} from "../controller/developmentController.js"; // Ajusta la ruta según la estructura de tu proyecto

const router = Router();

// Rutas para el recurso Development
router.get("/", getDevelopments);
router.get("/:id", getDevelopmentById);
router.post("/", createDevelopment);
router.put("/:id", updateDevelopment);
router.delete("/:id", deleteDevelopment);

export default router;
