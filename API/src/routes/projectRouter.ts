import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controller/projectController.js";

const projectRouter = Router();

projectRouter.post("/", createProject); // Crear un proyecto
projectRouter.get("/", getProjects); // Obtener todos los proyectos
projectRouter.get("/:id", getProjectById); // Obtener un proyecto por ID
projectRouter.patch("/:id", updateProject); // Actualizar un proyecto
projectRouter.delete("/:id", deleteProject); // Eliminar un proyecto (soft delete)

export default projectRouter;
