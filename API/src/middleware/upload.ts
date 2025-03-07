import multer from "multer"; // Importamos multer correctamente
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Obtener la ruta del directorio actual con import.meta.url
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de almacenamiento de Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../public/uploads/questions/");
    fs.mkdirSync(uploadPath, { recursive: true }); // Asegúrate de que el directorio exista
    cb(null, uploadPath); // Pasa el destino al callback
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename =
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname);
    cb(null, filename);
  },
});

const upload = multer({ storage: storage }).array("files", 10); // 10 es el número máximo de archivos

export { upload };
