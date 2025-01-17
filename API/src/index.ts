import express from "express";
import { connectDB } from "./config/dbConfig.js";
import cors from "cors";
import "dotenv/config";
import userRouter from "./routes/userRouter.js";
import customerRouter from "./routes/customerRouter.js";
import extraRouter from "./routes/extraRouter.js";
import stepRouter from "./routes/stepRouter.js";
import productRouter from "./routes/productRouter.js";

const app = express();
const PORT = process.env.PORT || 4000;

// CORS Configuration


// Middleware


app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});
app.use(express.json());

// Database Connection
connectDB();

// Routes
app.use("/space", userRouter);
app.use("/space", customerRouter);
app.use("/space", extraRouter);
app.use("/space", stepRouter);
app.use("/space", productRouter);

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
