import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

// Cargar la clave pública para verificar el token
const publicKey = fs.readFileSync(path.resolve("keys", "public.pem"), "utf8");

export const verifyToken = (allowedRoles: string[] = []): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ message: "Unauthorized: No token provided" });
      return;
    }

    const token = authHeader.split(" ")[1];
    console.log("Token recibido:", token);

    try {
      const decoded = jwt.verify(token, publicKey, { algorithms: ["RS256"] }) as {
        role?: string;
      };

      if (!decoded || !decoded.role) {
        res.status(401).json({ message: "Invalid token: Missing role information" });
        return;
      }

      // Guardamos el usuario autenticado en `req.authUser` en lugar de sobrescribir `req.user`
      (req as any).authUser = decoded;

      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        res.status(403).json({
          message: "Forbidden: You don't have permission to access this resource",
        });
        return;
      }

      next();
    } catch (error: any) {
      console.error("Token verification error:", error);
      if (error.name === "TokenExpiredError") {
        res.status(401).json({ message: "Token expired" });
        return;
      }
      res.status(401).json({ message: "Invalid token" });
      return;
    }
  };
};
