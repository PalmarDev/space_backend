import { Router } from "express";
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controller/questionController.js";

import { upload } from "../middleware/upload.js";

const questionRouter = Router();

questionRouter.post("/questions", upload.array("files"), createQuestion);
questionRouter.get("/questions", getQuestions);
questionRouter.get("/questions/:id", getQuestionById);
questionRouter.patch("/questions/:id", upload.array("files"), updateQuestion);
questionRouter.delete("/questions/:id", deleteQuestion);

export default questionRouter;
