import { Router } from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  softDeleteProduct,
  restoreProduct,
} from "../controller/extra.js";
import { verifyToken } from "../middleware/authentication.js";

const extraRouter = Router();

extraRouter.get("/extras", getProducts);
extraRouter.post("/extras", createProduct);
extraRouter.get("/extras/:id", getProductById);
extraRouter.patch("/extras/:id", updateProduct);
extraRouter.delete("/extras/:id", softDeleteProduct);
extraRouter.patch("/extras/:id/restore", restoreProduct);

export default extraRouter;
