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
productRouter.post("/products", verifyToken(), createProduct);
productRouter.get("/products/:id", verifyToken(), getProductById);
productRouter.patch("/products/:id", verifyToken(), updateProduct);
productRouter.delete("/products/:id", verifyToken(), softDeleteProduct);
productRouter.patch("/products/:id/restore", verifyToken(), restoreProduct);

export default productRouter;
