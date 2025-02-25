import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

// Cargar la clave pública
const publicKey = fs.readFileSync(path.resolve("keys", "public.pem"), "utf8");

export const verifyToken = (allowedRoles: string[] = []): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    // Verificar si authHeader está presente y comienza con "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // No usar return, solo responder aquí
      res.status(401).json({ message: "Unauthorized" });
      return; // Finalizamos la ejecución del middleware sin continuar con next()
    }

    const token = authHeader.split(" ")[1];

    try {
      // Verificar el token JWT
      const decoded: any = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
      req.user = decoded;

      // Verificar si req.user está presente y no es undefined
      if (!req.user) {
        res.status(401).json({ message: "User data is missing in token" });
        return; // Terminamos el flujo si no hay datos del usuario
      }

      // Verificar si el rol está permitido
      if (
        allowedRoles.length > 0 &&
        req.user.role &&
        !allowedRoles.includes(req.user.role)
      ) {
        res.status(403).json({
          message: "Forbidden: You don't have permission to access this resource",
        });
        return; // Terminamos el flujo si el rol no es permitido
      }

      // Si todo está bien, pasamos el control a la siguiente función
      next(); // Llamamos a next() solo si no se ha enviado una respuesta ya
    } catch (error) {
      // En caso de que el token sea inválido o haya un error con la validación
      res.status(401).json({ message: "Invalid or expired token" });
      return; // Terminamos el flujo si hay un error
    }
  };
};
