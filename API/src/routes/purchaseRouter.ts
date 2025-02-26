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

router.post("/purchases", verifyToken(), createPurchase); // Crear una compra
router.get("/purchases", verifyToken(), getPurchases); // Obtener todas las compras
router.get("/purchases/:id", verifyToken(), getPurchaseById); // Obtener una compra por ID
router.get("/purchases/customer/:id", verifyToken(), getPurchasesByCustomerId);
router.get(
  "/purchases/customer/:customerId/purchase/:id",
  verifyToken(),
  getPurchaseByCustomerIdAndPurchaseId,
);
router.patch("/purchases/:id", verifyToken(), updatePurchase); // Actualizar una compra
router.delete("/purchases/:id", verifyToken(), softDeletePurchase); // Eliminar una compra (soft delete)
router.patch("/purchases/:id/restore", verifyToken(), restorePurchase); // Restaurar una compra eliminada

router.get("/purchases/customer/:id", verifyToken(), getPurchasesByCustomerId);

export default router;
