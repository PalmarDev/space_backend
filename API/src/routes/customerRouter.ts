import { Router } from "express";
import {
  createCustomer,
  authenticateCustomer,
  deleteCustomer,
  getCustomer,
  getCustomers,
  updateCustomer,
  logoutCustomer,
} from "../controller/customerController.js";
import { verifyToken } from "../middleware/authentication.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const customerRouter = Router();

// Rutas públicas
customerRouter.post("/customers/login", asyncHandler(authenticateCustomer));
customerRouter.post("/customers/logout/:id", asyncHandler(logoutCustomer));
customerRouter.post("/customers", asyncHandler(createCustomer));

// Rutas protegidas con middleware
customerRouter.get("/customers", verifyToken(["ADMIN"]), asyncHandler(getCustomers));
customerRouter.get(
  "/customers/:id",
  verifyToken(["ADMIN", "CUSTOMER", "QA", "DS", "PM"]),
  asyncHandler(getCustomer),
);
customerRouter.patch(
  "/customers/:id",
  verifyToken(["ADMIN", "CUSTOMER"]),
  asyncHandler(updateCustomer),
);
customerRouter.delete(
  "/customers/:id",
  verifyToken(["ADMIN"]),
  asyncHandler(deleteCustomer),
);

export default customerRouter;
