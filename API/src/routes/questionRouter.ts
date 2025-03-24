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

questionRouter.post("/questions", createQuestion);
questionRouter.get("/questions", getQuestions);
questionRouter.get("/questions/:id", getQuestionById);
questionRouter.patch("/questions/:id", updateQuestion);
questionRouter.delete("/questions/:id", deleteQuestion);

export default questionRouter;
