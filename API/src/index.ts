import express from "express";
import { connectDB } from "./config/dbConfig.js";
import cors from "cors";
import "dotenv/config";
import userRouter from "./routes/userRouter.js";
import customerRouter from "./routes/customerRouter.js";

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// Routes
app.get("/", (req, res) => {
  res.send("API is working");
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Routes
app.use("/space", userRouter);
app.use("/space", customerRouter);
