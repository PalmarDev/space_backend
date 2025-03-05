import { Request, Response } from "express";
import File from "../model/file.js"; // Ruta al modelo File
import { upload } from "../middleware/upload.js"; // Ruta de configuración multer
import Project from "../model/project.js"; // Modelo de Proyecto

// Controlador para manejar la subida de múltiples archivos
export const uploadFiles = async (req: Request, res: Response) => {
  // Aquí Multer procesará los archivos antes de llegar al controlador
  upload(req, res, async (err) => {
    if (err instanceof Error) {
      // Error relacionado con Multer
      return res.status(400).json({ message: err.message });
    }

    // Asegúrate de que los archivos fueron cargados
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    try {
      // Obtener el ID del proyecto desde el cuerpo de la solicitud
      const projectId = req.body.projectId;

      // Buscar el proyecto en la base de datos
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // Guardar los archivos en la base de datos
      const files = (req.files as Express.Multer.File[]).map((file) => ({
        path: file.path,
        filename: file.filename,
        project: projectId,
        softDelete: false,
      }));

      // Insertar los archivos en la base de datos
      const savedFiles = await File.insertMany(files);

      // Responder con los archivos guardados
      return res.status(201).json({
        message: "Files uploaded successfully",
        files: savedFiles,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error uploading files" });
    }
  });
};

// Otro controlador de ejemplo para descargar archivos
export const downloadFile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Buscar el archivo en la base de datos
    const file = await File.findById(id);
    if (!file || file.softDelete) {
      res.status(404).json({ message: "File not found" });
      return; // Aquí solo terminamos la función, sin necesidad de `return` en una función `void`
    }

    // Enviar el archivo al cliente
    res.download(file.path, file.filename);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error downloading file" });
  }
};
