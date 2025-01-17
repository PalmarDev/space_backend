// controllers/stepController.js
import Step from "../model/step.js";
import { Request, Response } from "express";

// Crear un nuevo paso
export const createStep = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      information: [],
      content: [],
    } = req.body;
    const step = new Step({
      name,
      information: [{ status: "", isComplete: false }],
      content: [{ file: "", text: "", date: new Date() }],
    });
    await step.save();
    res.status(201).json({ success: true, data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creando el paso", error });
  }
};

// Leer todos los pasos (incluyendo opción para mostrar eliminados)
export const getSteps = async (req: Request, res: Response): Promise<void> => {
  try {
    const { includeDeleted } = req.query;
    const query = includeDeleted === "true" ? {} : { softDelete: false };
    const steps = await Step.find(query);
    res.status(200).json({ success: true, data: steps });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error obteniendo los pasos", error });
  }
};

// Leer un paso por ID
export const getStepById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const step = await Step.findById(id);
    if (!step) {
      res.status(404).json({ success: false, message: "Paso no encontrado" });
    }
    res.status(200).json({ success: true, data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error obteniendo el paso", error });
  }
};

// Actualizar un paso por ID
export const updateStep = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const step = await Step.findByIdAndUpdate(id, updates, { new: true });
    if (!step) {
      res.status(404).json({ success: false, message: "Paso no encontrado" });
    }
    res.status(200).json({ success: true, data: step });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error actualizando el paso", error });
  }
};

// Eliminar un paso de forma lógica (soft delete)
export const softDeleteStep = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const step = await Step.findByIdAndUpdate(
      id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );
    if (!step) {
      res.status(404).json({ success: false, message: "Paso no encontrado" });
    }
    res
      .status(200)
      .json({ success: true, message: "Paso eliminado correctamente", data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error eliminando el paso", error });
  }
};

// Restaurar un paso eliminado
export const restoreStep = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const step = await Step.findByIdAndUpdate(
      id,
      { softDelete: false, deletedAt: null },
      { new: true },
    );
    if (!step) {
      res.status(404).json({ success: false, message: "Paso no encontrado" });
    }
    res
      .status(200)
      .json({ success: true, message: "Paso restaurado correctamente", data: step });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error restaurando el paso", error });
  }
};
