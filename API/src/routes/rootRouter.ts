import express, { Request, Response } from "express";

const rootRouter = express.Router();

rootRouter.get("/", (req: Request, res: Response) => {
  console.log(`[${new Date().toISOString()}] Welcome to Space Creation`);
  res.send(`[${new Date().toISOString()}] Welcome to Space Creation`);
});

export default rootRouter;
