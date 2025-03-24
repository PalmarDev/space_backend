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

export const createQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  let files: Express.Multer.File[] = [];
  let uploadedFiles: string[] = [];

  try {
    const {
      quest,
      category,
      type,
      text,
      notes,
      selecteds,
      select,
      people,
      questionnaireId,
    } = req.body;

    // Validaciones iniciales
    if (!quest || !category || !questionnaireId) {
      res.status(400).json({ message: "Faltan campos obligatorios" });
      return;
    }

    // Verificar si el cuestionario existe
    const questionnaire = await Questionnaire.findById(questionnaireId);
    if (!questionnaire) {
      res.status(404).json({ message: "Cuestionario no encontrado" });
      return;
    }

    // Verificar si ya existe una pregunta con el mismo 'quest' y 'category'
    const questionExists = await Promise.all(
      questionnaire.questions.map(async (item) => {
        const questionId = item.question.toString();
        const questionObj = await Question.findById(questionId);

        return (
          questionObj?.quest === quest && questionObj?.category === category
        );
      })
    ).then((results) => results.includes(true));

    if (questionExists) {
      res
        .status(400)
        .json({ message: "Ya existe una pregunta con ese nombre y categoría" });
      return;
    }

    // Manejo de archivos
    if (req.files && Array.isArray(req.files)) {
      files = req.files as Express.Multer.File[];
      uploadedFiles = files.map((file) => file.path);
    }

    // Crear la nueva pregunta
    const newQuestion = new Question({
      quest,
      category,
      type,
      text,
      notes,
      selecteds,
      select,
      people,
      files: uploadedFiles,
      softDelete: false,
      deletedAt: null,
    });

    await newQuestion.save();

    // Actualizar el cuestionario para asociarle la nueva pregunta
    const updateQuestionnaire = await Questionnaire.findByIdAndUpdate(
      questionnaireId,
      {
        $push: {
          questions: { question: newQuestion._id, isComplete: true },
        },
      },
      { new: true }
    ).populate("questions");

    if (!updateQuestionnaire) {
      res.status(404).json({ message: "Error al actualizar el cuestionario" });
      return;
    }

    res.status(201).json({
      message: "Pregunta creada y añadida al cuestionario con éxito",
      question: newQuestion,
      questionnaire: updateQuestionnaire,
    });
  } catch (error) {
    console.error("Error al crear la pregunta:", error);
    const messageError =
      error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ message: "Error interno del servidor", error: messageError });
  }
};

// Obtener todas las preguntas
export const getQuestions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const questions = await Question.find();
    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las preguntas", error });
  }
};

// Obtener una pregunta por ID
export const getQuestionById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) res.status(404).json({ message: "Pregunta no encontrada" });
    res.status(200).json(question);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la pregunta", error });
  }
};

// Actualizar una pregunta
export const updateQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );
    if (!updatedQuestion)
      res.status(404).json({ message: "Pregunta no encontrada" });
    res.status(200).json({
      message: "Question updated successfully",
      question: updatedQuestion,
    });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar la pregunta", error });
  }
};

// Eliminar una pregunta
export const deleteQuestion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const deletedQuestion = await Question.findByIdAndDelete(req.params.id);

    if (!deletedQuestion) {
      res.status(404).json({ message: "Pregunta no encontrada" });
      return;
    }

    // Eliminar archivos asociados
    if (deletedQuestion.files && deletedQuestion.files.length > 0) {
      for (const file of deletedQuestion.files) {
        const filePath = path.join(
          __dirname,
          "../public/uploads/questions/",
          file
        );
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
