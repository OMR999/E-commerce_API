import { validationResult } from "express-validator";
import AppError from "../utils/AppError";
import { Request, Response, NextFunction } from "express";

export default (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new AppError("Validation failed", 422);
    error.data = errors.array();
    return next(error);
  }
  next();
};
