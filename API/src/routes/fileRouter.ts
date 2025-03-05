import express from "express";
import { uploadFiles, downloadFile } from "../controller/fileController.js"; // Ruta al controlador

const router = express.Router();

// Ruta para manejar la subida de múltiples archivos
router.post("/upload", uploadFiles); // Multer se maneja dentro de uploadFiles

// Ruta para manejar la descarga de archivos
router.get("/files/:id", downloadFile);

export default router;
