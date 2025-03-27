import express from "express";
import {
  uploadFiles,
  updateDevelopmentFiles,
  downloadFile,
  viewFilesByProject,
} from "../controller/fileController.js"; // Ruta al controlador

const router = express.Router();

// Ruta para manejar la subida de múltiples archivos
router.post("/upload", uploadFiles); // Multer se maneja dentro de uploadFiles

// Ruta para manejar la actualización de archivos de desarrollo
router.patch("/development/upload/:id", updateDevelopmentFiles);

// Ruta para manejar la descarga de archivos
router.get("/files/download/:id", downloadFile);

// Ruta para manejar la descarga de archivos
router.get("/files/:id", viewFilesByProject);

export default router;
