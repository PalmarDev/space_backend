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
      originalname: file.originalname,
    }));

    try {
      const projectId = req.body.project;
      const project = await Project.findById(projectId);
      if (!project) {
        uploadedFiles.forEach((file) => fs.unlinkSync(file.path));
        return res.status(404).json({ message: "Project not found" });
      }

      // Verificar archivos duplicados por nombre original
      const existingFiles = await File.find({
        project: projectId,
        originalname: { $in: uploadedFiles.map((file) => file.originalname) },
        softDelete: false,
      });

      const existingOriginalNames = existingFiles.map((file) => file.originalname);

      // Filtrar archivos no duplicados
      const newFiles = uploadedFiles.filter(
        (file) => !existingOriginalNames.includes(file.originalname),
      );

      // Eliminar archivos duplicados del sistema de archivos
      uploadedFiles
        .filter((file) => existingOriginalNames.includes(file.originalname))
        .forEach((file) => fs.unlinkSync(file.path));

      if (newFiles.length === 0) {
        return res.status(400).json({
          message: "No new files to upload. All files were duplicates.",
          duplicates: existingOriginalNames,
        });
      }

      // Preparar archivos para guardar en la base de datos
      const filesToSave = newFiles.map((file) => ({
        path: `/public/uploads/questions/${file.filename}`,
        filename: file.filename,
        originalname: file.originalname,
        category: req.body.category,
        project: projectId,
        softDelete: false,
      }));

      const savedFiles = await File.insertMany(filesToSave);

      return res.status(201).json({
        message: "Files uploaded successfully",
        uploadedFiles: savedFiles,
        duplicates: existingOriginalNames,
      });
    } catch (error) {
      console.error(error);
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
