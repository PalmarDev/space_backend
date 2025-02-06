import { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../model/project.js";
import Development from "../model/development.js";

// Crear un nuevo proyecto
export const createProject = async (req: Request, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      name,
      description,
      steps,
      questionnaire,
      purchase,
      team,
      development,
      isActive,
    } = req.body;

    const newProject = new Project({
      name,
      description,
      steps,
      questionnaire,
      purchase,
      team,
      development,
      isActive,
      softDelete: false,
    });

    const savedProject = await newProject.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(savedProject);
  } catch (error) {
    session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Error al crear el proyecto", error });
  }
};

// Obtener todos los proyectos
export const getProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const projects = await Project.find()
      .populate("questionnaire")
      .populate("purchase")
      .populate("team")
      .populate("development")
      .exec();

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los proyectos", error });
  }
};

// Obtener un proyecto por ID
export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("questionnaire")
      .populate("purchase")
      .populate("team")
      .populate("development")
      .exec();

    if (!project) {
      res.status(404).json({ message: "Proyecto no encontrado" });
      return;
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el proyecto", error });
  }
};

// Actualizar un proyecto
export const updateProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      description,
      steps,
      questionnaire,
      purchase,
      team,
      development,
      isActive,
    } = req.body;

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        steps,
        questionnaire,
        purchase,
        team,
        development,
        isActive,
      },
      { new: true },
    )
      .populate("questionnaire")
      .populate("purchase")
      .populate("team")
      .populate("development");

    if (!updatedProject) {
      res.status(404).json({ message: "Proyecto no encontrado" });
      return;
    }

    res.status(200).json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el proyecto", error });
  }
};

// Eliminar (soft delete) un proyecto
export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const deletedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );

    if (!deletedProject) {
      res.status(404).json({ message: "Proyecto no encontrado" });
      return;
    }

    res.status(200).json({ message: "Proyecto eliminado correctamente (soft delete)" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el proyecto", error });
  }
};
