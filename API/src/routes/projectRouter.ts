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

projectRouter.post("/projects", verifyToken(), createProjectFromPurchase); // Crear un proyecto
projectRouter.get("/projects", verifyToken(), getProjects); // Obtener todos los proyectos
projectRouter.get("/projects/:id", verifyToken(), getProjectById); // Obtener un proyecto por ID
projectRouter.get(
  "/projects/purchase/:purchaseId",
  verifyToken(),
  getProjectByPurchaseId,
);

projectRouter.patch("/projects/:id", verifyToken(), updateProject); // Actualizar un proyecto
projectRouter.delete("/projects/:id", verifyToken(), deleteProject); // Eliminar un proyecto (soft delete)

export default projectRouter;
