import { Request, Response, NextFunction } from "express";
import File from "../model/file.js"; // Ruta al modelo File
import { upload } from "../middleware/upload.js"; // Ruta de configuración multer
import { uploadDev } from "../middleware/uploadDev.js";
import Project from "../model/project.js"; // Modelo de Proyecto
import Development from "../model/development.js";
import fs from "fs"; // Necesario para eliminar archivos
import mongoose, { Schema } from "mongoose";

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
        category: req.body.category,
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

export const updateDevelopmentFiles = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  uploadDev(req, res, async (err: any) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: "No se han subido archivos" });
    }
    const filesUploaded = req.files as Express.Multer.File[];

    const { id } = req.params;
    const field = req.body.field as "dataDs" | "finalDesign" | "projectDelivery";

    if (!field || !["dataDs", "finalDesign", "projectDelivery"].includes(field)) {
      filesUploaded.forEach((file) => fs.unlinkSync(file.path));
      return res
        .status(400)
        .json({ message: "Campo inválido o ausente para actualizar" });
    }

    try {
      const development = await Development.findById(id);
      if (!development || development.softDelete) {
        filesUploaded.forEach((file) => fs.unlinkSync(file.path));
        return res.status(404).json({ message: "Development no encontrado" });
      }

      const projectId = development.project;
      const uploadedFilesData = filesUploaded.map((file) => ({
        path: `/public/uploads/design/${file.filename}`,
        filename: file.filename,
        originalname: file.originalname,
      }));

      const existingFiles = await File.find({
        project: projectId,
        originalname: { $in: uploadedFilesData.map((file) => file.originalname) },
        softDelete: false,
      });
      const existingOriginalNames = existingFiles.map((file) => file.originalname);

      const newFilesData = uploadedFilesData.filter(
        (file) => !existingOriginalNames.includes(file.originalname),
      );

      uploadedFilesData
        .filter((file) => existingOriginalNames.includes(file.originalname))
        .forEach((file) => {
          const fileToRemove = filesUploaded.find(
            (f) => f.originalname === file.originalname,
          );
          if (fileToRemove) fs.unlinkSync(fileToRemove.path);
        });

      if (newFilesData.length === 0) {
        return res.status(400).json({
          message: "No hay nuevos archivos para subir. Todos son duplicados.",
          duplicates: existingOriginalNames,
        });
      }

      const filesToSave = newFilesData.map((file) => ({
        path: file.path,
        filename: file.filename,
        originalname: file.originalname,
        category: req.body.category || "",
        project: projectId,
        softDelete: false,
      }));

      const savedFiles = await File.insertMany(filesToSave);

      // Actualizamos solo la propiedad "files" del primer subdocumento del campo sin modificar otras propiedades.
      const subDocs =
        (development[field] as Array<{
          date: Date;
          description: string;
          files: mongoose.Types.ObjectId[];
          userId?: mongoose.Types.ObjectId;
        }>) || [];

      if (subDocs.length > 0) {
        // Extraemos los nuevos IDs y los existentes forzando el tipo correcto.
        const newFileIds: mongoose.Types.ObjectId[] = savedFiles.map(
          (file: any) => file._id,
        );
        const existingFileIds: mongoose.Types.ObjectId[] = subDocs[0]
          .files as mongoose.Types.ObjectId[];
        subDocs[0].files = [...newFileIds, ...existingFileIds];
      } else {
        if (field === "dataDs") {
          if (!req.body.userId) {
            filesUploaded.forEach((file) => fs.unlinkSync(file.path));
            return res.status(400).json({ message: "Falta el userId para dataDs" });
          }
          development[field] = [
            {
              date: new Date(),
              description: req.body.description || "",
              files: savedFiles.map((file: any) => file._id) as mongoose.Types.ObjectId[],
              userId: req.body.userId,
            },
          ];
        } else {
          development[field] = [
            {
              date: new Date(),
              description: req.body.description || "",
              files: savedFiles.map((file: any) => file._id) as mongoose.Types.ObjectId[],
              userId: req.body.userId,
            },
          ];
        }
      }

      await development.save();

      return res.status(200).json({
        message: "Archivos subidos y Development actualizado correctamente",
        development,
        uploadedFiles: savedFiles,
        duplicates: existingOriginalNames,
      });
    } catch (error: any) {
      filesUploaded.forEach((file) => fs.unlinkSync(file.path));
      return res.status(500).json({
        message: "Error al actualizar el development con archivos",
        error: error.message,
      });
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
