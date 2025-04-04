import { Request, Response, NextFunction } from "express";
import File from "../model/file.js"; // Ruta al modelo File
import { upload } from "../middleware/upload.js"; // Ruta de configuración multer
import { uploadDev } from "../middleware/uploadDev.js";
import Project from "../model/project.js"; // Modelo de Proyecto
import Development from "../model/development.js";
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
  // Se usa el middleware de multer para procesar la carga
  uploadDev(req, res, async (err: any) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    // Verifica que se hayan cargado archivos
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: "No se han subido archivos" });
    }
    const filesUploaded = req.files as Express.Multer.File[];

    // Se espera el id del Development en params y el nombre del campo en body
    const { id } = req.params;
    const field = req.body.field; // Debe ser "finalDesign", "dataDs" o "projectDelivery"

    if (!field || !["dataDs", "finalDesign", "projectDelivery"].includes(field)) {
      // Elimina los archivos subidos si no se especifica un campo válido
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

      // Se obtiene el projectId del development para buscar duplicados
      const projectId = development.project;
      // Preparamos la data básica de los archivos subidos
      const uploadedFilesData = filesUploaded.map((file) => ({
        path: `/public/uploads/design/${file.filename}`, // ruta relativa según la configuración
        filename: file.filename,
        originalname: file.originalname,
      }));

      // Verificamos si ya existen archivos con el mismo originalname para ese proyecto
      const existingFiles = await File.find({
        project: projectId,
        originalname: { $in: uploadedFilesData.map((file) => file.originalname) },
        softDelete: false,
      });
      const existingOriginalNames = existingFiles.map((file) => file.originalname);

      // Filtramos para conservar únicamente los nuevos (no duplicados)
      const newFilesData = uploadedFilesData.filter(
        (file) => !existingOriginalNames.includes(file.originalname),
      );

      // Eliminamos del sistema de archivos los duplicados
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

      // Preparamos los archivos para insertar en la base de datos
      const filesToSave = newFilesData.map((file) => ({
        path: file.path,
        filename: file.filename,
        originalname: file.originalname,
        category: req.body.category || "",
        project: projectId,
        softDelete: false,
      }));

      const savedFiles = await File.insertMany(filesToSave);

      // Actualizamos el campo del Development
      // Obtenemos el array actual del campo
      const currentArray = development.get(field) || [];

      if (currentArray.length > 0) {
        // Si ya existe un subdocumento, actualizamos el primero
        // Se insertan los nuevos archivos al inicio del array de archivos existentes
        const updatedFiles = [
          ...savedFiles.map((file) => file._id),
          ...(currentArray[0].files || []),
        ];
        currentArray[0].date = new Date();
        currentArray[0].files = updatedFiles;
        development.set(field, currentArray);
      } else {
        // Si no existe ningún subdocumento, creamos uno nuevo
        const subDocument = {
          date: new Date(),
          description: req.body.description || "",
          files: savedFiles.map((file) => file._id),
        };
        development.set(field, [subDocument]);
      }
      await development.save();

      return res.status(200).json({
        message: "Archivos subidos y Development actualizado correctamente",
        development,
        uploadedFiles: savedFiles,
        duplicates: existingOriginalNames,
      });
    } catch (error: any) {
      // En caso de error se eliminan los archivos subidos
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
