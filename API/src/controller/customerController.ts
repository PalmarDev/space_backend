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

export const createCustomer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, lastname, email, password, confirmPassword, phone, skype, address, birthdate  } = req.body;

    if ( password === confirmPassword ) {
        // Encriptar con bcrypt directamente
      const hashedPassword = await bcrypt.hash(password, 10);

      const newCustomer = new Customer({
        name,
        lastname,
        email,
        password: hashedPassword,
        phone,
        skype,
        address,
        birthdate
      });
      await newCustomer.save();

      res
        .status(201)
        .json({ message: "Customer created successfully", customer: newCustomer });
      } else {
        res.status(400).json({ message: "Passwords do not match" });
      }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error creating customer", error: errorMessage });
  }
};

export const authenticateCustomer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email });

    if (!customer) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, customer.password);

    if (!isMatch) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"] || "unknown";

    let session = await Session.findOne({
      customerId: customer._id,
      "ubication.ipAddress": ipAddress,
    });

    const token = jwt.sign({ id: customer._id }, privateKey, {
      algorithm: "RS256",
      expiresIn: "1h",
    });

    if (session) {
      // Si la sesión existe y está expirada, actualizarla
      const isExpired = session.expiretAt < new Date();
      if (isExpired) {
        session.token = token;
        session.expiretAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hora
        session.updatedAt = new Date();
      } else if (session.ubication.userAgent !== userAgent) {
        // Si el agente de usuario es diferente, crear una nueva sesión
        session = new Session({
          token,
          userId: null,
          customerId: customer._id,
          ubication: { ipAddress, userAgent },
        });
      }
    } else {
      // Si no hay sesión, crear una nueva
      session = new Session({
        token,
        userId: null,
        customerId: customer._id,
        ubication: { ipAddress, userAgent },
      });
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
