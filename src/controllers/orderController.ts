import * as orderServices from "../services/orderServices";
import { Request, Response, NextFunction } from "express";
import { requireAuth } from "../utils/helpers";

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const order = await orderServices.createOrder(userID);
    res.status(201).json({ message: "Order saved successfully.", data: order });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const orders = await orderServices.getOrders(userID);
    res.status(200).json({ data: orders });
  } catch (error) {
    next(error);
  }
};
