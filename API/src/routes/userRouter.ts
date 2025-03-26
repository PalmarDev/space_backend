import { Router } from "express";
import {
  createUser,
  authenticateUser,
  unauthenticate,
  deleteUser,
  getUser,
  getUsers,
  updateUser,
} from "../controller/userController.js";
import { upload } from "../middleware/multer.js";
import { verifyToken } from "../middleware/authentication.js";

const userRouter = Router();

userRouter.get("/users", verifyToken(["ADMIN"]), getUsers);
userRouter.post("/users/login", authenticateUser);
userRouter.post("/users/logout/:id", unauthenticate);
userRouter.get("/users/:id", getUser);
userRouter.post("/users", upload.single("picture"), createUser);
userRouter.patch("/users/:id", upload.single("picture"), updateUser);
userRouter.delete("/users/:id", deleteUser);

export default userRouter;
