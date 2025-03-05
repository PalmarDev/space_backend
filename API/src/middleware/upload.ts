import multer from "multer";
import path from "path";
import fs from "fs";

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../public/uploads/questions/");
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// Configuración de validación de archivos
export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".pdf",
      ".docx",
      ".xlsx",
    ];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true); // Permitir archivo
    } else {
      cb(new Error("Formato de archivo no permitido")); // Rechazar archivo
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // Limitar a 10MB
}).array("files", 5); // Permitir hasta 5 archivos a la vez
