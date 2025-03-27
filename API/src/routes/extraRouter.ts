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
extraRouter.post("/extras", verifyToken(["ADMIN"]), createProduct);
extraRouter.get("/extras/:id", getProductById);
extraRouter.patch("/extras/:id", verifyToken(["ADMIN"]), updateProduct);
extraRouter.delete("/extras/:id", verifyToken(["ADMIN"]), softDeleteProduct);
extraRouter.patch("/extras/:id/restore", verifyToken(["ADMIN"]), restoreProduct);

export default extraRouter;
