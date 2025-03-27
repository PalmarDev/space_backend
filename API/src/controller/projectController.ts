import { updatePurchase } from "./purchase";
import { purchases } from "./../model/purchase";
import { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../model/project.js";
import Questionnaire from "../model/questionnaire.js";
import Purchase from "../model/purchase.js";
import Product from "../model/product.js";
import Extra from "../model/extra.js";
import { nanoid } from "nanoid";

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
    const populatedProject = await Project.findById(req.params.id)
      .populate("questionnaire")
      .populate("questionnaire.questions.question")
      .populate("purchase")
      .populate("purchase.customer")
      .populate("team")
      .populate("development")
      .exec();

    if (!populatedProject) {
      res.status(404).json({ message: "Proyecto no encontrado" });
      return;
    }
    res.status(200).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el proyecto", error });
  }
};

export const getProjectByPurchaseId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { purchaseId } = req.params;

    if (!purchaseId) {
      res.status(400).json({ message: "El ID de la compra es requerido" });
      return;
    }

    const project = await Project.findOne({ purchase: purchaseId })
      .populate("questionnaire")
      .populate("questionnaire.questions.question")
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
      .populate("questionnaire.questions.question")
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

export const updateProjectTeam = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params; // id del proyecto a actualizar
    const { team } = req.body; // arreglo de IDs de trabajadores a agregar

    // Validación para asegurarnos que 'team' es un arreglo
    if (!Array.isArray(team)) {
      res.status(400).json({ message: "El campo 'team' debe ser un arreglo de IDs." });
      return;
    }

    // Se utiliza $addToSet para agregar elementos únicos al array team
    const updatedProject = await Project.findByIdAndUpdate(
      id,
      { $addToSet: { team: { $each: team } } },
      { new: true }, // retorna el documento actualizado
    );

    if (!updatedProject) {
      res.status(404).json({ message: "Proyecto no encontrado" });
    } else {
      res
        .status(200)
        .json({ message: "Equipo actualizado correctamente", project: updatedProject });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Error desconocido";
    res
      .status(500)
      .json({ message: "Error al actualizar el equipo", error: errorMessage });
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

export const createProjectFromPurchase = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { purchaseId } = req.body;

    if (!purchaseId) {
      res.status(400).json({ message: "Missing required fields." });
      return;
    }

    // Verificar si la compra existe
    const purchase = await Purchase.findById(purchaseId);

    if (!purchase) {
      res.status(404).json({ message: "Purchase not found." });
      return;
    }

    // 🔹 Verificar si la compra ya tiene un proyecto asociado
    const existingProject = await Project.findOne({ purchase: purchaseId });

    if (existingProject) {
      res.status(400).json({
        message: "A project is already associated with this purchase.",
        project: existingProject,
      });
      return;
    }

    // Verificar si el producto existe
    const product = await Product.findById(purchase.product);
    if (!product) {
      res.status(404).json({ message: "Product not found." });
      return;
    }

    // Determinar el prefijo del proyecto según las áreas seleccionadas
    const selectedAreas = purchase.selectedAreas
      .filter((area) => area.isActive)
      .map((area) => String(area.nameArea).toLowerCase());

    let areaPrefix = "";

    const hasFrontyard = selectedAreas.includes("frontyard");
    const hasBackyard = selectedAreas.includes("backyard");

    if (hasFrontyard && hasBackyard) {
      areaPrefix = "fb"; // Ambas áreas
    } else if (hasFrontyard) {
      areaPrefix = "fy"; // Solo frontyard
    } else if (hasBackyard) {
      areaPrefix = "by"; // Solo backyard
    } else {
      res.status(400).json({ message: "No valid active areas selected." });
      return;
    }

    // Generar un código numérico único para el proyecto
    const projectCode = nanoid(6);
    const projectName = `${areaPrefix}-${projectCode}`;

    // Obtener los nombres de los extras usando los IDs de la compra
    const activeExtras = purchase.extras.filter((extra) => extra.isActive);
    const extraIds = activeExtras.map((extra) => extra.extra);
    const extras = await Extra.find({ _id: { $in: extraIds } });
    const extrasList =
      extras.map((extra) => extra.name).join(", ") || "No extras selected";

    // Descripción del proyecto, incluyendo los datos del producto y extras
    const projectDescriptionObj = {
      name: product.name,
      type: product.type,
      extras: extrasList,
      areas: purchase.selectedAreas
        .filter((area) => area.isActive)
        .map((area) => area.nameArea),
    };

    // Definir las categorías
    const categories = [
      { type: "General", isComplete: false },
      { type: "Extras", isComplete: false },
    ];

    purchase.selectedAreas.forEach((area) => {
      if (area.isActive) {
        const areaName = String(area.nameArea).toLowerCase();
        if (areaName === "frontyard") {
          categories.push({ type: "Frontyard", isComplete: false });
        }
        if (areaName === "backyard") {
          categories.push({ type: "Backyard", isComplete: false });
        }
      }
    });

    // Crear el cuestionario
    const questionnaire = new Questionnaire({
      category: categories,
      questions: [],
      isComplete: false,
    });

    await questionnaire.save();

    // Definir los pasos del proyecto
    const steps = [
      {
        step: "Project Created Successfully",
        information: [],
        content: [],
        isActive: true,
      },
      { step: "Questionnaire", information: [], content: [], isActive: false },
      { step: "Coordination Call", information: [], content: [], isActive: false },
      { step: "First Draft", information: [], content: [], isActive: false },
      { step: "Revision Call", information: [], content: [], isActive: false },
      { step: "Design Revision", information: [], content: [], isActive: false },
      { step: "Final Design", information: [], content: [], isActive: false },
    ];

    // Crear el proyecto
    const project = new Project({
      name: projectName,
      description: projectDescriptionObj,
      steps,
      questionnaire: questionnaire._id,
      purchase: purchase._id,
      isActive: true,
    });

    await project.save();

    if (project) {
      const updatePurchase = await Purchase.findByIdAndUpdate(
        purchaseId,
        { inProject: true },
        { new: true },
      );

      if (!updatePurchase) {
        res.status(404).json({ message: "Purchase not found." });
        return;
      }
      const projectPopulated = await Project.findById(project._id)
        .populate("questionnaire")
        .populate("purchase")
        .populate("team");

      res
        .status(200)
        .json({ message: "Project created successfully.", projectPopulated });
    }
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
