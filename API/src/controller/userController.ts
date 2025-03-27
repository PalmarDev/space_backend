import { Request, Response } from "express";
import User from "../model/user.js";
import Session from "../model/session.js";
import fs from "fs/promises";
import fs2 from "fs";
import path from "path";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";

const privateKey = fs2.readFileSync(path.resolve("keys", "private.pem"), "utf8");
const publicKey = fs2.readFileSync(path.resolve("keys", "public.pem"), "utf8");

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, lastname, email, password, phone, role } = req.body;
    const picture = req.file ? req.file.filename : "profile.png";

    // Encriptar con bcrypt directamente
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      lastname,
      email,
      password: hashedPassword,
      phone,
      role,
      picture,
    });
    await newUser.save();

    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (error) {
    // Si hay un error, eliminar la imagen cargada
    if (req.file) {
      await fs.unlink(path.join(__dirname, "../uploads/", req.file.filename));
    }
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error creating user", error: errorMessage });
  }
};

export const authenticateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"] || "unknown";

    let session = await Session.findOne({
      userId: user._id,
      "ubication.ipAddress": ipAddress,
    });

    const token = jwt.sign({ id: user._id, role: user.role }, privateKey, {
      algorithm: "RS256",
      expiresIn: "1h",
    });

    if (session) {
      // Si la sesión existe y está expirada, actualizarla
      const isExpired = session.expiretAt < new Date();
      if (isExpired) {
        session.token.node = token; // Asignamos el JWT generado a 'node'
        session.expiretAt = new Date(Date.now() + 3600000); // Actualizar la fecha de expiración
        session.updatedAt = new Date();
        await session.save();
      } else if (session.ubication.userAgent !== userAgent) {
        // Si el agente de usuario es diferente, crear una nueva sesión
        session = new Session({
          token: {
            node: token, // Asignamos el token en el formato correcto
          },
          userId: user._id,
          customerId: null,
          role: user.role,
          ubication: { ipAddress, userAgent, geolocation: "unknown" },
        });
        await session.save();
      }
    } else {
      // Si no existe sesión, crear una nueva
      session = new Session({
        token: {
          node: token, // Asegúrate de asignar el token a 'node' dentro de 'token'
        },
        userId: user._id,
        customerId: null,
        role: user.role,
        ubication: { ipAddress, userAgent, geolocation: "unknown" },
      });
      await session.save();
    }

    res.status(200).json({
      message: "Authentication successful",
      session: {
        _id: session._id,
        userId: session.userId,
        token: session.token.node,
        role: session.role,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error authenticating user", error: errorMessage });
  }
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
    } else {
      res.status(200).json(user);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error retrieving user", error: errorMessage });
  }
};

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error retrieving users", error: errorMessage });
  }
};

export const getUserByRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.params;
    const users = await User.find({ role }).select("_id name lastname email phone");
    if (!users) {
      res.status(404).json({ message: "Users not found" });
    } else {
      res.status(200).json({ message: "Users found", users: users });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error retrieving users", error: errorMessage });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, lastname, email, password, phone, role, picture, verified } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, lastname, email, password, phone, role, picture, verified },
      { new: true },
    );
    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
    } else {
      res.status(200).json({ message: "User updated successfully", user: updatedUser });
    }
  } catch (error) {
    // Si hay un error, eliminar la imagen cargada
    if (req.file) {
      await fs.unlink(path.join(__dirname, "../public/images/", req.file.filename));
    }
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error updating user", error: errorMessage });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateSoftDelete = await User.findByIdAndUpdate(
      id,
      { softDelete: true },
      { new: true },
    );
    if (!updateSoftDelete) {
      res.status(404).json({ message: "User not found" });
    } else {
      res
        .status(200)
        .json({ message: "User deleted successfully", user: updateSoftDelete });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error deleting user", error: errorMessage });
  }
};

export const unauthenticate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await Session.findByIdAndDelete(id);
    res.status(200).json({ message: "User unauthenticated successfully" });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ message: "Error unauthenticating user", error: errorMessage });
  }
};
