import AppError from "./AppError";
import { Request } from "express";

export function requireAuth(
  req: Request,
): asserts req is Request & { userID: string; role: string } {
  if (!req.userID || !req.role) throw new AppError("Not authenticated", 401);
}
