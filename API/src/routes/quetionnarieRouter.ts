import { Router } from "express";
import {
  createQuestionnaire,
  getQuestionnaires,
  getQuestionnaireById,
  updateQuestionnaire,
  deleteQuestionnaire,
} from "../controller/questionnaireController.js";

import { verifyToken } from "../middleware/authentication.js";

const questionnaireRouter = Router();

questionnaireRouter.post("/questionnaires", createQuestionnaire);
questionnaireRouter.get("/questionnaires", getQuestionnaires);
questionnaireRouter.get("/questionnaires/:id", getQuestionnaireById);
questionnaireRouter.patch("/questionnaires/:id", updateQuestionnaire);
questionnaireRouter.delete("/questionnaires/:id", deleteQuestionnaire);

export default questionnaireRouter;
