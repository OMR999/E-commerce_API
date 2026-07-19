import jwt from "jsonwebtoken";
import AppError from "../utils/AppError";
import { Request, Response, NextFunction } from "express";

export default (
  req: Request,
  res: Response,
  next: NextFunction,
): asserts req is Request & { userID: string; role: string } => {
  let token = req.get("Authorization");
  if (!token || !token.startsWith("Bearer ")) {
    return next(new AppError("Not authenticated", 401));
  }
  token = token.split(" ")[1];
  let tokenData;
  try {
    tokenData = jwt.verify(
      token,
      process.env.JWT_KEY as string,
    ) as jwt.JwtPayload;
    req.userID = tokenData.userID;
    req.role = tokenData.role;
    next();
  } catch (err) {
    next(err);
  }
};
