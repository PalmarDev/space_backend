import { Request, Response } from "express";
import Customer from "../model/customer.js";
import Session from "../model/session.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import "dotenv/config";

const privateKey = fs.readFileSync(path.resolve("keys", "private.pem"), "utf8");
const publicKey = fs.readFileSync(path.resolve("keys", "public.pem"), "utf8");

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const {
      name,
      lastname,
      email,
      password, // Se espera la contraseña en texto plano
      confirmPassword,
      phone,
      skype,
      address,
      birthdate,
    } = req.body;

    // Verificar si las contraseñas coinciden
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Generar hash usando bcrypt con un salt único (por ejemplo, saltRounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newCustomer = new Customer({
      name,
      lastname,
      email,
      password: hashedPassword, // Se guarda el hash
      phone,
      skype,
      address,
      birthdate,
    });

    await newCustomer.save();

    res
      .status(201)
      .json({ message: "Customer created successfully", customer: newCustomer });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error creating customer", error: errorMessage });
  }
};

export const authenticateCustomer = async (req: Request, res: Response) => {
  try {
    const { email, password, geolocation } = req.body; // password en texto plano
    const customer = await Customer.findOne({ email: email.toLowerCase() });

    if (!customer) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Comparar la contraseña en texto plano con el hash almacenado
    const isMatch = await bcrypt.compare(password, customer.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"] || "unknown";

    // Generar token JWT para Node
    const nodeToken = jwt.sign({ id: customer._id }, privateKey, {
      algorithm: "RS256",
      expiresIn: "1h",
    });

    // Manejo de la sesión
    let session = await Session.findOne({
      customerId: customer._id,
      "ubication.ipAddress": ipAddress,
    });

    if (!session) {
      session = new Session({
        token: {
          node: nodeToken,
        },
        customerId: customer._id,
        ubication: { ipAddress, userAgent, geolocation },
      });
    } else {
      session.token.node = nodeToken;
      session.updatedAt = new Date();
    }

    await session.save();

    res.status(200).json({ message: "Authentication successful", session });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ message: "Error authenticating customer", error: errorMessage });
  }
};

export const logoutCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Session ID is required" });
    }

    // Buscar la sesión y eliminarla
    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    await Session.findByIdAndDelete(id);

    // Eliminar cookies en el frontend
    res.setHeader("Set-Cookie", [
      "next-auth.session-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
      "next-auth.callback-url=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
      "next-auth.csrf-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax",
    ]);

    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    console.error("Error during logout:", error);
    res.status(500).json({ message: "Error logging out customer", error });
  }
};

export const getCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const customer = await Customer.findById(id);
    if (!customer) {
      res.status(404).json({ message: "Customer not found" });
    } else {
      res.status(200).json(customer);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error retrieving customer", error: errorMessage });
  }
};

export const getCustomers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const customers = await Customer.find();
    res.status(200).json(customers);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error retrieving customers", error: errorMessage });
  }
};

export const updateCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, lastname, email, password, phone, verified, isActive, softDelete } =
      req.body;

    // Crear un objeto de actualización manualmente
    const updateData: any = {
      name,
      lastname,
      email,
      phone,
    };

    // Encriptar la contraseña si está presente
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    // Convertir valores booleanos correctamente
    if (verified !== undefined) {
      updateData.verified = verified === "true" || verified === true;
    }

    if (isActive !== undefined) {
      updateData.isActive = isActive === "true" || isActive === true;
    }

    if (softDelete !== undefined) {
      updateData.softDelete = softDelete === "true" || softDelete === true;
    }

    // Realizar la actualización
    const updatedCustomer = await Customer.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedCustomer) {
      res.status(404).json({ message: "Customer not found" });
    } else {
      res
        .status(200)
        .json({ message: "Customer updated successfully", customer: updatedCustomer });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error updating customer", error: errorMessage });
  }
};

export const deleteCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateSoftDelete = await Customer.findByIdAndUpdate(
      id,
      { softDelete: true },
      { new: true },
    );
    if (!updateSoftDelete) {
      res.status(404).json({ message: "Customer not found" });
    } else {
      res
        .status(200)
        .json({ message: "Customer deleted successfully", customer: updateSoftDelete });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error deleting customer", error: errorMessage });
  }
};
