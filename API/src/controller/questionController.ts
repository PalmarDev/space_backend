import { Request, Response } from "express";
import mongoose from "mongoose";
import Question from "../model/question.js";
import path from "path";
import { promises as fs } from "fs";

const fileExists = async (path: string): Promise<boolean> => {
  try {
    await fs.access(path);
    return true;
  } catch {
    return false;
  }
};

// Crear una nueva pregunta
// Crear una nueva pregunta
export const createQuestion = async (req: Request, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  // Declarar files fuera del bloque try
  let files: Express.Multer.File[] = [];

  try {
    const { text, options, buttonText, note, people } = req.body;

    // Asignar el valor a files
    files = req.files as Express.Multer.File[];

    if (!text || !options) {
      res
        .status(400)
        .json({ message: "Los campos 'text' y 'options' son obligatorios." });
      return;
    }

    let images: string[] = [];
    let documents: string[] = [];

    if (files) {
      for (const file of files) {
        const ext = path.extname(file.originalname).toLowerCase();
        if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
          images.push(file.filename);
        } else {
          documents.push(file.filename);
        }
      }
    }

    const newQuestion = new Question({
      text,
      options: JSON.parse(options || "[]"),
      buttonText,
      note,
      people,
      images,
      files: documents,
      isActive: true,
    });

    const savedQuestion = await newQuestion.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(savedQuestion);
  } catch (error) {
    session.abortTransaction();
    session.endSession();

    // Usar la variable files declarada en un alcance más amplio
    if (files.length > 0) {
      for (const file of files) {
        const filePath = file.path;
        if (await fileExists(filePath)) {
          await fs.unlink(filePath);
        }
      }
    }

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

    // Eliminar imágenes asociadas
    if (deletedQuestion.images && deletedQuestion.images.length > 0) {
      for (const img of deletedQuestion.images) {
        const imgPath = path.join(__dirname, "../public/uploads/questions/", img);
        if (await fileExists(imgPath)) {
          await fs.unlink(imgPath); // Elimina el archivo
        }
      }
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
