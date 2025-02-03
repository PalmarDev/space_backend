import { Router } from "express";
import {
  createQuestionnaire,
  getQuestionnaires,
  getQuestionnaireById,
  updateQuestionnaire,
  deleteQuestionnaire,
} from "../controller/questionnaireController.js";

const questionnaireRouter = Router();

questionnaireRouter.post("/", createQuestionnaire);
questionnaireRouter.get("/", getQuestionnaires);
questionnaireRouter.get("/:id", getQuestionnaireById);
questionnaireRouter.patch("/:id", updateQuestionnaire);
questionnaireRouter.delete("/:id", deleteQuestionnaire);

export default questionnaireRouter;
