import { Router } from "express";
import {
  createProjectFromPurchase,
  getProjects,
  getProjectById,
  getProjectByPurchaseId,
  getProjectByTeam,
  updateProject,
  updateProjectTeam,
  deleteProject,
} from "../controller/projectController.js";

import { verifyToken } from "../middleware/authentication.js";

const projectRouter = Router();

projectRouter.post(
  "/projects",
  verifyToken(["ADMIN", "CUSTOMER"]),
  createProjectFromPurchase,
); // Crear un proyecto
projectRouter.get(
  "/projects",
  verifyToken(["ADMIN", "QA", "DS", "PM", "CUSTOMER"]),
  getProjects,
); // Obtener todos los proyectos
projectRouter.get(
  "/projects/:id",
  verifyToken(["ADMIN", "QA", "DS", "PM", "CUSTOMER"]),
  getProjectById,
); // Obtener un proyecto por ID
projectRouter.get(
  "/projects/purchase/:purchaseId",
  verifyToken(["ADMIN", "QA", "DS", "PM", "CUSTOMER"]),
  getProjectByPurchaseId,
);

projectRouter.get("/projects/members/:pm/:ds/:qa", getProjectByTeam);

projectRouter.patch(
  "/projects/:id",
  verifyToken(["ADMIN", "QA", "DS", "PM", "CUSTOMER"]),
  updateProject,
); // Actualizar un proyecto
projectRouter.delete("/projects/:id", verifyToken(["ADMIN"]), deleteProject); // Eliminar un proyecto (soft delete)

projectRouter.patch("/projects/team/:id", updateProjectTeam);

export default projectRouter;
