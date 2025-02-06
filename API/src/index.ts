import express from "express";
import { connectDB } from "./config/dbConfig.js";
import cors from "cors";
import "dotenv/config";
import userRouter from "./routes/userRouter.js";
import customerRouter from "./routes/customerRouter.js";
import extraRouter from "./routes/extraRouter.js";
import productRouter from "./routes/productRouter.js";
import purchaseRouter from "./routes/purchaseRouter.js";
import stripeRouter from "./routes/stripeRouter.js";
import questionRouter from "./routes/questionRouter.js";
import questionnaireRouter from "./routes/quetionnarieRouter.js";
import projectRouter from "./routes/projectRouter.js";
import { access } from "fs";

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = [
  "http://localhost:3000", // Para desarrollo local
  "https://0256-89-187-164-251.ngrok-free.app",
];

// https://space-creation.vercel.app
// https://715vq04v-3000.use2.devtunnels.ms

const corsOptions = {
  origin: "http://localhost:3000",
  credentials: true, // Permite el envío de cookies
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

app.use(express.json());

// Database Connection
connectDB();

// Routes
app.use("/space", userRouter);
app.use("/space", customerRouter);
app.use("/space", extraRouter);
app.use("/space", productRouter);
app.use("/space", purchaseRouter);
app.use("/space", stripeRouter);
app.use("/space", questionRouter);
app.use("/space", questionnaireRouter);
app.use("/space", projectRouter);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
