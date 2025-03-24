import { Router } from "express";
import {
  createPurchase,
  getPurchases,
  getPurchaseById,
  getPurchasesByCustomerId,
  getPurchaseByCustomerIdAndPurchaseId,
  updatePurchase,
  softDeletePurchase,
  restorePurchase,
} from "../controller/purchase.js";
import { verifyToken } from "../middleware/authentication.js";

const router = Router();

router.post("/purchases", createPurchase); // Crear una compra
router.get("/purchases", getPurchases); // Obtener todas las compras
router.get("/purchases/:id", getPurchaseById); // Obtener una compra por ID
router.get("/purchases/customer/:id", getPurchasesByCustomerId);
router.get(
  "/purchases/customer/:customerId/purchase/:id",

  getPurchaseByCustomerIdAndPurchaseId,
);
router.patch("/purchases/:id", updatePurchase); // Actualizar una compra
router.delete("/purchases/:id", softDeletePurchase); // Eliminar una compra (soft delete)
router.patch("/purchases/:id/restore", restorePurchase); // Restaurar una compra eliminada

router.get("/purchases/customer/:id", getPurchasesByCustomerId);

export default router;
