import AppError from "../utils/AppError";
import { Request, Response, NextFunction } from "express";
import { requireAuth } from "../utils/helpers";

export default function (...roles: string[]) {
  const func = (req: Request, res: Response, next: NextFunction): void => {
    requireAuth(req);
    const role = req.role;
    if (!roles.includes(role)) {
      return next(new AppError("Access denied", 403));
    }
    next();
  };
  return func;
}
