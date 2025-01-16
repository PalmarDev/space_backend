// routes/stepRoutes.js
import { Router } from "express";
import {
  createStep,
  getSteps,
  getStepById,
  updateStep,
  softDeleteStep,
  restoreStep,
} from "../controller/step.js";

const router = Router();

router.post("/steps", createStep); // Crear un paso
router.get("/steps", getSteps); // Obtener todos los pasos
router.get("/steps/:id", getStepById); // Obtener un paso por ID
router.patch("/steps/:id", updateStep); // Actualizar un paso
router.delete("/steps/:id", softDeleteStep); // Eliminar un paso (soft delete)
router.patch("/steps/:id/restore", restoreStep); // Restaurar un paso eliminado

export default router;
