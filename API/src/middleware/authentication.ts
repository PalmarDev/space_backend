import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

declare global {
  namespace Express {
    interface Request {
      user?: any; // Puedes especificar un tipo más preciso si conoces la estructura de `user`
    }
  }
}

const publicKey = fs.readFileSync(path.resolve("keys", "public.pem"), "utf8");

export const verifyToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
    req.user = decoded; // Ahora TypeScript reconoce esta propiedad
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
