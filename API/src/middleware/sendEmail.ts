import nodemailer from "nodemailer";
import { Request, Response, NextFunction } from "express";

interface MailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

const transporter = nodemailer.createTransport({
  host: "mail.spacecreations.net", // Puedes cambiar esto según tu proveedor
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
    servername: "mail.spacecreations.net",
  },
});

/**
 * Middleware para enviar correos
 */
export const sendEmail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { to, subject, text, html }: MailOptions = req.body;

    if (!to || !subject || (!text && !html)) {
      return res.status(400).json({ message: "Faltan campos requeridos" });
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Correo enviado:", info.messageId);
    res.locals.emailInfo = info; // Puedes pasar la info a la siguiente middleware
    next();
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ message: "Error enviando el correo" });
  }
};
