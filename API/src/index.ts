import express from "express";
import { fileURLToPath } from "url";
import path from "path";
import { connectDB } from "./config/dbConfig.js";
import cors from "cors";
import "dotenv/config";
import rootRouter from "./routes/rootRouter.js";
import userRouter from "./routes/userRouter.js";
import customerRouter from "./routes/customerRouter.js";
import extraRouter from "./routes/extraRouter.js";
import productRouter from "./routes/productRouter.js";
import purchaseRouter from "./routes/purchaseRouter.js";
import stripeRouter from "./routes/stripeRouter.js";
import questionRouter from "./routes/questionRouter.js";
import questionnaireRouter from "./routes/quetionnarieRouter.js";
import projectRouter from "./routes/projectRouter.js";
import fileRouter from "./routes/fileRouter.js";
import developmentRouter from "./routes/developmentRouter.js";
import { access } from "fs";

const app = express();
const PORT = process.env.PORT || 4000;

const corsOptions = {
  origin: [
    "http://localhost:3000", // Permite llamadas desde Next.js en desarrollo
    "http://192.168.12.43:3000", // Si accedes desde la VM
    "https://space-creation.vercel.app", // Para producción
    "https://02bvc130-3000.use.devtunnels.ms/",
    "http://localhost:3001",
  ],
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/public", express.static(path.join(__dirname, "public")));

// Database Connection
connectDB();

// Routes
app.use("/", rootRouter);
app.use("/space", userRouter);
app.use("/space", customerRouter);
app.use("/space", extraRouter);
app.use("/space", productRouter);
app.use("/space", purchaseRouter);
app.use("/space", stripeRouter);
app.use("/space", questionRouter);
app.use("/space", questionnaireRouter);
app.use("/space", projectRouter);
app.use("/space", fileRouter);
app.use("/space", developmentRouter);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
