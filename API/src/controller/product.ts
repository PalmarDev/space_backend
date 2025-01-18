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
    const { name, type, area, include, extra, cost, price, picture, isActive } = req.body;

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
        res
          .status(400)
          .json({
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
        res
          .status(400)
          .json({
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
      picture,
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
        res
          .status(400)
          .json({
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
        res
          .status(400)
          .json({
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

// Leer todos los productos (con opción para incluir eliminados y expandir "extra")
export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { includeDeleted } = req.query;
    const query = includeDeleted === "true" ? {} : { softDelete: false };

    const products = await Product.aggregate([
      { $match: query },
      {
        $lookup: {
          from: "extras", // Nombre de la colección relacionada
          localField: "extra",
          foreignField: "_id",
          as: "extraDetails",
        },
      },
    ]);

    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

// Leer un producto por ID (incluyendo "extra")
export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id).populate("extra");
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
    const product = await Product.findByIdAndUpdate(
      id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }

    res.status(200).json({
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
    const product = await Product.findByIdAndUpdate(
      id,
      { softDelete: false, deletedAt: null },
      { new: true },
    );
    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Producto restaurado correctamente",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};
