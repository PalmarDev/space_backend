import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  softDeleteProduct,
  restoreProduct,
} from "../controller/product.js";
import { verifyToken } from "../middleware/authentication.js";

const productRouter = express.Router();

productRouter.get("/products", getProducts);
productRouter.post("/products", verifyToken(["ADMIN"]), createProduct);
productRouter.get("/products/:id", verifyToken(["ADMIN", "CUSTOMER"]), getProductById);
productRouter.patch("/products/:id", verifyToken(["ADMIN"]), updateProduct);
productRouter.delete("/products/:id", verifyToken(["ADMIN"]), softDeleteProduct);
productRouter.patch("/products/:id/restore", verifyToken(["ADMIN"]), restoreProduct);

export default productRouter;
