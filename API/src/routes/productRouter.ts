import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  softDeleteProduct,
  restoreProduct,
} from "../controller/product.js";

const productRouter = express.Router();

productRouter.get("/products", getProducts);
productRouter.post("/products", createProduct);
productRouter.get("/products/:id", getProductById);
productRouter.patch("/products/:id", updateProduct);
productRouter.delete("/products/:id", softDeleteProduct);
productRouter.patch("/products/:id/restore", restoreProduct);

export default productRouter;
