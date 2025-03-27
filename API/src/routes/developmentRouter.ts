import { Router } from "express";
import {
  getDevelopments,
  getDevelopmentById,
  createDevelopment,
  updateDevelopment,
  deleteDevelopment,
} from "../controller/developmentController.js"; // Ajusta la ruta según la estructura de tu proyecto
import { verifyToken } from "../middleware/authentication.js";

const router = Router();

// Rutas para el recurso Development
router.get("/", verifyToken(["ADMIN", "PM"]), getDevelopments);
router.get("/:id", verifyToken(["ADMIN", "PM"]), getDevelopmentById);
router.post("/", verifyToken(["ADMIN", "PM"]), createDevelopment);
router.patch("/:id", verifyToken(["ADMIN"]), updateDevelopment);
router.delete("/:id", verifyToken(["ADMIN"]), deleteDevelopment);

export default router;
