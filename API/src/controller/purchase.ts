import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Purchase from "../model/purchase.js";
import Product from "../model/product.js";
import Extra from "../model/extra.js";
import { get } from "axios";

// Crear una nueva compra
export const createPurchase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    console.log("body", req.body);
    const { customer, product, selectedAreas, price, extras, status, isActive } = req.body;

    // Verificar que el producto exista
    const foundProduct = await Product.findById(product).lean();
    if (!foundProduct) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }

    // Verificar que las áreas seleccionadas sean válidas
    const validAreas = selectedAreas.every(
      (area: { nameArea: string; isActive: boolean }) =>
        typeof area.nameArea === "string" && typeof area.isActive === "boolean",
    );
    if (!validAreas) {
      res.status(400).json({ success: false, message: "Áreas seleccionadas no válidas" });
      return;
    }

    // Verificar que los extras existan y calcular el precio total de los extras
    let extrasTotal = 0;
    if (extras && extras.length > 0) {
      for (const [index, item] of extras.entries()) {
        const foundExtra = await Extra.findById(item.extra).lean();
        if (!foundExtra) {
          res
            .status(404)
            .json({ success: false, message: `Extra no encontrado: ${item.extra}` });
          return;
        }

        // Solo sumar el precio de los extras activos
        if (item.isActive) {
          // Si el producto es "Pro", ignorar los extras con índice 1 y 2
          if (foundProduct.type === "Pro" && (index === 1 || index === 2)) {
            continue; // Ignorar extras en las posiciones 1 y 2 para productos "Pro"
          } else {
            extrasTotal += foundExtra.price; // Sumar el precio del extra
          }
        }
      }
    }

    // Calcular el total
    const total = foundProduct.price + extrasTotal;

    // Crear la compra
    const purchase = new Purchase({
      customer,
      product,
      extras,
      selectedAreas,
      price,
      total,
      status,
      isActive,
    });

    // Guardar la compra en la base de datos
    await purchase.save();

    // Enviar respuesta al cliente
    res.status(201).json({ success: true, data: purchase });
  } catch (error) {
    next(error);
  }
};


// Obtener todas las compras
export const getPurchases = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { includeDeleted } = req.query;
    const query = includeDeleted === "true" ? {} : { softDelete: false };

    const purchases = await Purchase.find(query)
      .populate("customer")
      .populate("product")
      .populate("extras.extra");

    res.status(200).json({ success: true, data: purchases });
  } catch (error) {
    next(error);
  }
};

// Obtener una compra por ID
export const getPurchaseById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    const purchase = await Purchase.findById(id)
      .populate("customer")
      .populate("product")
      .populate("extras.extra");

    if (!purchase) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({ success: true, data: purchase });
  } catch (error) {
    next(error);
  }
};

export const getPurchasesByCustomerId = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    const purchases = await Purchase.find({ customer: id })
    .populate("customer")
    .populate("product")
    .populate("extras.extra");

    if (!purchases) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({ success: true, data: purchases });
  } catch (error) {
    next(error);
  }
}

export const getPurchaseByCustomerIdAndPurchaseId = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { customerId, id } = req.params;

    const purchase = await Purchase.findOne({ customer: customerId, _id: id })
      .populate("customer")
      .populate("product")
      .populate("extras.extra");

    if (!purchase) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({ success: true, data: purchase });
  } catch (error) {
    next(error);
  }
}


// Actualizar una compra por ID
export const updatePurchase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Si se actualizan los extras o el producto, recalcular el total
    let total = 0;

    if (updates.product) {
      const foundProduct = await Product.findById(updates.product).lean();
      if (!foundProduct) {
        res.status(404).json({ success: false, message: "Producto no encontrado" });
        return;
      }
      total += foundProduct.price;
    } else {
      const existingPurchase = await Purchase.findById(id).populate("product");
      if (existingPurchase?.product && typeof existingPurchase.product !== "string") {
        total += (existingPurchase.product as any).price;
      }
    }

    if (updates.extras) {
      for (const item of updates.extras) {
        const foundExtra = await Extra.findById(item.extra).lean();
        if (!foundExtra) {
          res
            .status(404)
            .json({ success: false, message: `Extra no encontrado: ${item.extra}` });
          return;
        }
        if (item.isActive) {
          total += foundExtra.price;
        }
      }
    }

    updates.total = total;

    const purchase = await Purchase.findByIdAndUpdate(id, updates, { new: true })
      .populate("product")
      .populate("extras.extra");

    if (!purchase) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({ success: true, data: purchase });
  } catch (error) {
    next(error);
  }
};

// Eliminar una compra de forma lógica
export const softDeletePurchase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findByIdAndUpdate(
      id,
      { softDelete: true, deletedAt: new Date() },
      { new: true },
    );
    if (!purchase) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Compra eliminada correctamente",
      data: purchase,
    });
  } catch (error) {
    next(error);
  }
};

// Restaurar una compra eliminada
export const restorePurchase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findByIdAndUpdate(
      id,
      { softDelete: false, deletedAt: null },
      { new: true },
    );
    if (!purchase) {
      res.status(404).json({ success: false, message: "Compra no encontrada" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Compra restaurada correctamente",
      data: purchase,
    });
  } catch (error) {
    next(error);
  }
};
