import * as cartServices from "../services/cartServices";
import { Request, Response, NextFunction } from "express";
import { requireAuth } from "../utils/helpers";

export const addToCart = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const productID = req.params.id as string;
    const cart = await cartServices.addToCart(userID, productID, req.language);
    res.status(201).json({ message: req.t("common:cartItemAdded"), cart });
  } catch (err) {
    next(err);
  }
};

export const getCart = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const cart = await cartServices.getCart(userID, req.language);
    res.status(200).json({ message: req.t("common:cartFetched"), cart });
  } catch (err) {
    next(err);
  }
};

export const removeFromCart = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const productID = req.params.id as string;
    const cart = await cartServices.removeFromCart(
      userID,
      productID,
      req.language,
    );
    res.status(200).json({ message: req.t("common:cartItemRemoved"), cart });
  } catch (err) {
    next(err);
  }
};
