import { Request, Response } from "express";
import mongoose from "mongoose";
import Question from "../model/question.js";
import Questionnaire from "../model/questionnaire.js";
import path from "path";
import { promises as fs } from "fs";

const fileExists = async (filePath: string): Promise<boolean> => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

  export const createQuestion = async (req: Request, res: Response): Promise<void> => {
    let files: Express.Multer.File[] = [];
    let uploadedFiles: string[] = [];
  
    try {
      const { quest, category, text, note, selecteds, select, people, questionnaireId } = req.body;
  
      // Verificar si ya existe una pregunta con el mismo título asociada al mismo questionnaireId
      const existingQuestion = await Question.findOne({ quest, questionnaireId });
      if (existingQuestion) {
        res.status(400).json({ message: "Ya existe una pregunta con este título en la misma compra." });
        return;
      }
  
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files as Express.Multer.File[]) {
          files.push(file);
        }
      }
  
      if (files.length > 0) {
        for (const file of files) {
          uploadedFiles.push(file.path);
        }
      }
  
      const newQuestion = new Question({
        quest,
        category,
        text,
        note,
        selecteds,
        select,
        people,
        questionnaireId,
        files: uploadedFiles,
        softDelete: false,
        deletedAt: null,
      });
  
      await newQuestion.save();
  
      res.status(201).json({ message: "Pregunta creada con éxito", question: newQuestion });
    } catch (error) {
      res.status(500).json({ message: "Error al crear la pregunta", error });
    }
  };



// Obtener todas las preguntas
export const getQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const questions = await Question.find();
    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las preguntas", error });
  }
};

// Obtener una pregunta por ID
export const getQuestionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) res.status(404).json({ message: "Pregunta no encontrada" });
    res.status(200).json(question);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la pregunta", error });
  }
};

// Actualizar una pregunta
export const updateQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const updatedQuestion = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updatedQuestion) res.status(404).json({ message: "Pregunta no encontrada" });
    res.status(200).json(updatedQuestion);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la pregunta", error });
  }
};

// Eliminar una pregunta
export const deleteQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const deletedQuestion = await Question.findByIdAndDelete(req.params.id);

    if (!deletedQuestion) {
      res.status(404).json({ message: "Pregunta no encontrada" });
      return;
    }

    // Eliminar archivos asociados
    if (deletedQuestion.files && deletedQuestion.files.length > 0) {
      for (const file of deletedQuestion.files) {
        const filePath = path.join(__dirname, "../public/uploads/questions/", file);
        if (await fileExists(filePath)) {
          await fs.unlink(filePath); // Elimina el archivo
        }
      }
    }

    res.status(200).json({ message: "Pregunta eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la pregunta", error });
  }
};
