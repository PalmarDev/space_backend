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

questionnaireRouter.post("/questionnaires", verifyToken(), createQuestionnaire);
questionnaireRouter.get("/questionnaires", verifyToken(), getQuestionnaires);
questionnaireRouter.get("/questionnaires/:id", verifyToken(), getQuestionnaireById);
questionnaireRouter.patch("/questionnaires/:id", verifyToken(), updateQuestionnaire);
questionnaireRouter.delete("/questionnaires/:id", verifyToken(), deleteQuestionnaire);

export default questionnaireRouter;
