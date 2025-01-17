import Product from "../model/product.js";
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

// Crear un nuevo producto
export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, type, area, include, extra, cost, price, isActive } = req.body;

    // Validar `area`
    if (area && Array.isArray(area)) {
      const isValidArea = area.every(
        (item: { nameArea: string; isActive: boolean }) =>
          item.nameArea &&
          typeof item.nameArea === "string" &&
          /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\\s]+$/.test(item.nameArea) &&
          typeof item.isActive === "boolean",
      );
      if (!isValidArea) {
        res.status(400).json({
          success: false,
          message: "El campo 'area' tiene un formato inválido.",
        });
        return;
      }
    } else {
      res
        .status(400)
        .json({ success: false, message: "El campo 'area' debe ser un array válido." });
      return;
    }

    // Validar `extra`
    if (extra && extra.length > 0) {
      const isValidExtra = extra.every((id: string) =>
        mongoose.Types.ObjectId.isValid(id),
      );
      if (!isValidExtra) {
        res.status(400).json({
          success: false,
          message: "El campo 'extra' debe contener solo IDs válidos.",
        });
        return;
      }
    }

    const product = new Product({
      name,
      type,
      area,
      include,
      extra,
      cost,
      price,
      isActive,
    });

    await product.save();
    res.status(201).json({ success: true, data: product });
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

    // Validar `area` si está presente
    if (updates.area) {
      const isValidArea = updates.area.every(
        (item: { nameArea: string; isActive: boolean }) =>
          item.nameArea &&
          typeof item.nameArea === "string" &&
          /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\\s]+$/.test(item.nameArea) &&
          typeof item.isActive === "boolean",
      );
      if (!isValidArea) {
        res.status(400).json({
          success: false,
          message: "El campo 'area' tiene un formato inválido.",
        });
        return;
      }
    }

    // Validar `extra` si está presente
    if (updates.extra) {
      const isValidExtra = updates.extra.every((id: string) =>
        mongoose.Types.ObjectId.isValid(id),
      );
      if (!isValidExtra) {
        res.status(400).json({
          success: false,
          message: "El campo 'extra' debe contener solo IDs válidos.",
        });
        return;
      }
    }

    const product = await Product.findByIdAndUpdate(id, updates, { new: true });
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};
