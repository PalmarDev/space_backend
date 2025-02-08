import { Request, Response } from "express";
import mongoose from "mongoose";
import Questionnaire from "../model/questionnaire.js";

// Crear un nuevo cuestionario
export const createQuestionnaire = async (req: Request, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { category, questions, isComplete, isActive } = req.body;

    const newQuestionnaire = new Questionnaire({
      category: category || [],
      questions: questions || [], // IDs de preguntas
      isComplete,
      isActive,
      softDelete: false,
    });

    const savedQuestionnaire = await newQuestionnaire.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      message: "Questionnaire created successfully",
      savedQuestionnaire,
    });
  } catch (error) {
    session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Error al crear el cuestionario", error });
  }
};

// Obtener todos los cuestionarios
export const getQuestionnaires = async (req: Request, res: Response): Promise<void> => {
  try {
    const questionnaires = await Questionnaire.find()
      .populate("questions") // Poblamos las referencias a preguntas
      .exec();

    res
      .status(200)
      .json({ message: "Questionnaires retrieved successfully", questionnaires });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener los cuestionarios", error });
  }
};

// Obtener un cuestionario por ID
export const getQuestionnaireById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const questionnaire = await Questionnaire.findById(req.params.id)
      .populate("questions") // Poblamos las referencias a preguntas
      .exec();

    if (!questionnaire) {
      res.status(404).json({ message: "Cuestionario no encontrado" });
      return;
    }

    res.status(200).json({
      message: "Questionnaire retrieved successfully",
      questionnaire,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el cuestionario", error });
  }
};

// Actualizar un cuestionario
export const updateQuestionnaire = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, background, questions, isComplete, isActive } = req.body;

    const updatedQuestionnaire = await Questionnaire.findByIdAndUpdate(
      req.params.id,
      {
        category,
        background: background || "",
        questions: questions || [], // IDs de preguntas actualizadas
        isComplete,
        isActive,
      },
      { new: true },
    ).populate("questions");

    if (!updatedQuestionnaire) {
      res.status(404).json({ message: "Cuestionario no encontrado" });
      return;
    }

    res.status(200).json({
      message: "Questionnaire updated successfully",
      updatedQuestionnaire,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el cuestionario", error });
  }
};

// Eliminar (soft delete) un cuestionario
export const deleteQuestionnaire = async (req: Request, res: Response): Promise<void> => {
  try {
    const deletedQuestionnaire = await Questionnaire.findByIdAndUpdate(
      req.params.id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );

    if (!deletedQuestionnaire) {
      res.status(404).json({ message: "Cuestionario no encontrado" });
      return;
    }

    res.status(200).json({ message: "Questionnaire deleted successfully (soft delete)" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar el cuestionario", error });
  }
};
