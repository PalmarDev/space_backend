import { Router } from "express";
import {
  getDevelopments,
  getDevelopmentById,
  getDevelopmentByProjectId,
  createDevelopment,
  updateDevelopment,
  updateDevelopmentByProjectId,
  deleteDevelopment,
} from "../controller/developmentController.js"; // Ajusta la ruta según la estructura de tu proyecto
import { verifyToken } from "../middleware/authentication.js";

const router = Router();

// Rutas para el recurso Development
router.get("/developments", getDevelopments);
router.get("/developments/:id", getDevelopmentById);
router.get("/developments/project/:id", getDevelopmentByProjectId);
router.post("/developments", createDevelopment);
router.patch("/developments/:id", updateDevelopment);
router.patch("/developments/project/:id", updateDevelopmentByProjectId);
router.delete("/developments/:id", deleteDevelopment);

export default router;
