import { NextFunction, Request, Response } from "express";

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.isAuthenticated())
    return res.status(401).json({ message: "Não autenticado." });
  next();
};
