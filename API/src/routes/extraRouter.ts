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
extraRouter.post("/extras", verifyToken(), createProduct);
extraRouter.get("/extras/:id", verifyToken(), getProductById);
extraRouter.patch("/extras/:id", verifyToken(), updateProduct);
extraRouter.delete("/extras/:id", verifyToken(), softDeleteProduct);
extraRouter.patch("/extras/:id/restore", verifyToken(), restoreProduct);

export default extraRouter;
