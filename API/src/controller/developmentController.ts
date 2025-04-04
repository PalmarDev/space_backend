import { Request, Response } from "express";
import Development from "../model/development.js"; // Ajusta la ruta según la estructura de tu proyecto
import Project from "../model/project.js";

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

export const updateDevelopmentByProjectId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // Buscar el proyecto por su ID
    const project = await Project.findById(id);
    if (!project) {
      res.status(404).json({ message: "Proyecto no encontrado" });
      return;
    }

    // Validar dataPm: verificar que el userId en cada entrada coincida con el PM asignado
    if (req.body.dataPm) {
      const isValidPm = req.body.dataPm.every(
        (item: any) => String(item.userId) === String(project.team.pm),
      );
      if (!isValidPm) {
        res.status(400).json({
          message: "El usuario en dataPm no coincide con el PM asignado al proyecto",
        });
        return;
      }
    }

    // Validar dataDs: verificar que el userId en cada entrada coincida con el DS asignado
    if (req.body.dataDs) {
      const isValidDs = req.body.dataDs.every(
        (item: any) => String(item.userId) === String(project.team.ds),
      );
      if (!isValidDs) {
        res.status(400).json({
          message: "El usuario en dataDs no coincide con el DS asignado al proyecto",
        });
        return;
      }
    }

    // Validar dataQa: verificar que el userId en cada entrada coincida con el QA asignado
    if (req.body.dataQa) {
      const isValidQa = req.body.dataQa.every(
        (item: any) => String(item.userId) === String(project.team.qa),
      );
      if (!isValidQa) {
        res.status(400).json({
          message: "El usuario en dataQa no coincide con el QA asignado al proyecto",
        });
        return;
      }
    }

    // Buscar el desarrollo relacionado con el proyecto
    const development = await Development.findOne({ project: id });
    if (!development) {
      res.status(404).json({ message: "Desarrollo no encontrado" });
      return;
    }

    // Lista de campos que son arreglos y que se actualizarán mediante merge
    const arrayFields = [
      "dataPm",
      "dataDs",
      "dataQa",
      "revision",
      "deliveryDate",
      "finalDesign",
      "projectDelivery",
    ];

    // Para indexar dinámicamente el documento, lo convertimos a 'any'
    const dev = development as any;

    // Iteramos sobre las propiedades enviadas en el body
    for (const key in req.body) {
      if (req.body.hasOwnProperty(key)) {
        // Si el campo es uno de los que manejamos como arreglo para actualizar
        if (arrayFields.includes(key)) {
          // Si ya existe al menos un objeto en el arreglo y se envía un arreglo no vacío en el body,
          // actualizamos el primer objeto haciendo merge (sin perder las propiedades existentes)
          if (
            Array.isArray(dev[key]) &&
            dev[key].length > 0 &&
            Array.isArray(req.body[key]) &&
            req.body[key].length > 0
          ) {
            // Se utiliza .toObject() en caso de que el subdocumento tenga métodos de Mongoose
            const currentData = dev[key][0].toObject
              ? dev[key][0].toObject()
              : dev[key][0];
            dev[key][0] = { ...currentData, ...req.body[key][0] };
          } else {
            // Si no existe un objeto previo, asignamos lo que viene
            dev[key] = req.body[key];
          }
        } else {
          // Para campos que no son arreglos, se asigna el valor si está definido
          if (req.body[key] !== undefined) {
            dev[key] = req.body[key];
          }
        }
      }
    }

    await development.save();
    res.status(200).json(development);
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
