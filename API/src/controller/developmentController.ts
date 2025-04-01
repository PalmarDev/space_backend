import { Request, Response } from "express";
import Development from "../model/development.js"; // Ajusta la ruta según la estructura de tu proyecto

// Obtener todos los desarrollos (excluyendo los eliminados de forma suave)
export const getDevelopments = async (req: Request, res: Response): Promise<void> => {
  try {
    const developments = await Development.find({ softDelete: false });
    res.status(200).json(developments);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los desarrollos", error });
  }
};

// Obtener un desarrollo por ID
export const getDevelopmentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const development = await Development.findById(id);
    if (!development || development.softDelete) {
      res.status(404).json({ message: "Desarrollo no encontrado" });
      return;
    }
    res.status(200).json(development);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el desarrollo", error });
  }
};

export const getDevelopmentByProjectId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { projectId } = req.params;
    const development = await Development.findOne({ projectId });
    if (!development || development.softDelete) {
      res.status(404).json({ message: "Development not found" });
      return;
    }
    res.status(200).json({ message: "Development found", development });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el desarrollo", error });
  }
};

// Crear un nuevo desarrollo
export const createDevelopment = async (req: Request, res: Response): Promise<void> => {
  try {
    const newDevelopment = new Development(req.body);
    const savedDevelopment = await newDevelopment.save();
    res.status(201).json(savedDevelopment);
  } catch (error) {
    res.status(500).json({ message: "Error al crear el desarrollo", error });
  }
};

// Actualizar un desarrollo existente
export const updateDevelopment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updatedDevelopment = await Development.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!updatedDevelopment) {
      res.status(404).json({ message: "Desarrollo no encontrado" });
      return;
    }
    res.status(200).json(updatedDevelopment);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el desarrollo", error });
  }
};

// Eliminar (soft delete) un desarrollo
export const deleteDevelopment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    // Se marca el documento como eliminado de forma suave actualizando softDelete y deletedAt
    const deletedDevelopment = await Development.findByIdAndUpdate(
      id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );
    if (!deletedDevelopment) {
      res.status(404).json({ message: "Desarrollo no encontrado" });
      return;
    }
    res
      .status(200)
      .json({ message: "Desarrollo eliminado", development: deletedDevelopment });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el desarrollo", error });
  }
};
