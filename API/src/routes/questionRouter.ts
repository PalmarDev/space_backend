import { Router } from "express";
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controller/questionController.js";
import { verifyToken } from "../middleware/authentication.js";

const questionRouter = Router();

questionRouter.post("/questions", verifyToken(), createQuestion);
questionRouter.get("/questions", verifyToken(), getQuestions);
questionRouter.get("/questions/:id", verifyToken(), getQuestionById);
questionRouter.patch("/questions/:id", verifyToken(), updateQuestion);
questionRouter.delete("/questions/:id", verifyToken(), deleteQuestion);

export default questionRouter;
