import { Request, Response } from "express";
import File from "../model/file.js"; // Ruta al modelo File
import { upload } from "../middleware/upload.js"; // Ruta de configuración multer
import Project from "../model/project.js"; // Modelo de Proyecto
import fs from "fs"; // Necesario para eliminar archivos

export const uploadFiles = async (req: Request, res: Response) => {
  upload(req, res, async (err: Error | any) => {
    if (err instanceof Error) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const uploadedFiles = (req.files as Express.Multer.File[]).map((file) => ({
      path: file.path,
      filename: file.filename,
    }));

    try {
      // Obtener el ID del proyecto desde el cuerpo de la solicitud
      const projectId = req.body.project;
      const project = await Project.findById(projectId);
      if (!project) {
        // Eliminar los archivos si no encontramos el proyecto
        uploadedFiles.forEach((file) => fs.unlinkSync(file.path));
        return res.status(404).json({ message: "Project not found" });
      }

      // Guardar los archivos en la base de datos
      const files = (req.files as Express.Multer.File[]).map((file) => ({
        path: `/public/uploads/questions/${file.filename}`, // Guarda la ruta relativa
        filename: file.filename,
        category: req.body.category,
        project: projectId,
        softDelete: false,
      }));

      const savedFiles = await File.insertMany(files);

      // Si la inserción en la base de datos falla, elimina los archivos subidos
      if (!savedFiles) {
        uploadedFiles.forEach((file) => fs.unlinkSync(file.path));
        return res.status(500).json({ message: "Error saving files to the database" });
      }

      // Responder con los archivos guardados
      return res.status(201).json({
        message: "Files uploaded successfully",
        files: savedFiles,
      });
    } catch (error) {
      console.error(error);
      // Eliminar los archivos si ocurre un error
      uploadedFiles.forEach((file) => fs.unlinkSync(file.path));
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

export const viewFilesByProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);
    console.log(project);
    if (!project) {
      res.status(404).json({ message: "Project not found" });
      return;
    }
    const files = await File.find({ project: project._id, softDelete: false });
    res.status(200).json({ message: "Files found", files: files });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error downloading file" });
  }
};
