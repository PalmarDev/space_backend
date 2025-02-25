import { Router } from "express";
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
} from "../controller/questionController.js";
import { verifyToken } from "../middleware/authentication.js";

import { upload } from "../middleware/upload.js";

const questionRouter = Router();

questionRouter.post("/questions", verifyToken(), upload.array("files"), createQuestion);
questionRouter.get("/questions", verifyToken(), getQuestions);
questionRouter.get("/questions/:id", verifyToken(), getQuestionById);
questionRouter.patch(
  "/questions/:id",
  verifyToken(),
  upload.array("files"),
  updateQuestion,
);
questionRouter.delete("/questions/:id", verifyToken(), deleteQuestion);

export default questionRouter;
