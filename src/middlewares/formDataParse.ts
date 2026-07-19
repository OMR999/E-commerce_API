import AppError from "../utils/AppError";
import { Request, Response, NextFunction } from "express";

export default (req: Request, res: Response, next: NextFunction): void => {
  try {
    if (!req.body.data) return next(new AppError("No data given", 400));
    req.body.data = JSON.parse(req.body.data);
    next();
  } catch (err) {
    if (err instanceof SyntaxError) {
      return next(new AppError("Invalid JSON", 400));
    }
    next(err);
  }
};
