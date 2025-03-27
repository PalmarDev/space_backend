import { Router } from "express";
import {
  createUser,
  authenticateUser,
  unauthenticate,
  deleteUser,
  getUser,
  getUsers,
  getUserByRole,
  updateUser,
} from "../controller/userController.js";
import { upload } from "../middleware/multer.js";
import { verifyToken } from "../middleware/authentication.js";

const userRouter = Router();

userRouter.get("/users", getUsers);
userRouter.get("/users/role/:role", getUserByRole);
userRouter.post("/users/login", authenticateUser);
userRouter.post("/users/logout/:id", unauthenticate);
userRouter.get("/users/:id", getUser);
userRouter.post("/users", upload.single("picture"), createUser);
userRouter.patch("/users/:id", upload.single("picture"), updateUser);
userRouter.delete("/users/:id", deleteUser);

export default userRouter;
