// controllers/productController.ts
import { Request, Response, NextFunction } from "express";
import Extra from "../model/extra.js";

// Crear un nuevo producto
export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, cost, price } = req.body;
    const product = new Extra({ name, cost, price, isActive: true });
    await product.save();
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// Obtener todos los productos (incluyendo opción para mostrar eliminados)
export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { includeDeleted } = req.query;
    const query = includeDeleted === "true" ? {} : { softDelete: false };
    const products = await Extra.find(query);
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

// Obtener un producto por ID
export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Extra.findById(id);
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// Actualizar un producto por ID
export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const product = await Extra.findByIdAndUpdate(id, updates, { new: true });
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// Eliminar un producto de forma lógica (soft delete)
export const softDeleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Extra.findByIdAndUpdate(
      id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }
    res
      .status(200)
      .json({
        success: true,
        message: "Producto eliminado correctamente",
        data: product,
      });
  } catch (error) {
    next(error);
  }
};

// Restaurar un producto eliminado
export const restoreProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Extra.findByIdAndUpdate(
      id,
      { softDelete: false, deletedAt: null },
      { new: true },
    );
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }
    res
      .status(200)
      .json({
        success: true,
        message: "Producto restaurado correctamente",
        data: product,
      });
  } catch (error) {
    next(error);
  }
};
