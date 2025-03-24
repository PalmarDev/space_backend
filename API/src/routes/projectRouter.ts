import { Router } from "express";
import {
  createProjectFromPurchase,
  getProjects,
  getProjectById,
  getProjectByPurchaseId,
  updateProject,
  deleteProject,
} from "../controller/projectController.js";

import { verifyToken } from "../middleware/authentication.js";

const projectRouter = Router();

projectRouter.post("/projects", createProjectFromPurchase); // Crear un proyecto
projectRouter.get("/projects", getProjects); // Obtener todos los proyectos
projectRouter.get("/projects/:id", getProjectById); // Obtener un proyecto por ID
projectRouter.get(
  "/projects/purchase/:purchaseId",

  getProjectByPurchaseId,
);

projectRouter.patch("/projects/:id", updateProject); // Actualizar un proyecto
projectRouter.delete("/projects/:id", deleteProject); // Eliminar un proyecto (soft delete)

export default projectRouter;
