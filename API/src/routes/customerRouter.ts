import { Router } from "express";
import {
  createCustomer,
  authenticateCustomer,
  deleteCustomer,
  getCustomer,
  getCustomers,
  updateCustomer,
} from "../controller/customerController.js";

const customerRouter = Router();

customerRouter.get("/customers", getCustomers);
customerRouter.post("/customers/login", authenticateCustomer);
customerRouter.get("/customers/:id", getCustomer);
customerRouter.post("/customers", createCustomer);
customerRouter.patch("/customers/:id", updateCustomer);
customerRouter.delete("/customers/:id", deleteCustomer);

export default customerRouter;
