import * as prodServices from "../services/productServices";
import AppError from "../utils/AppError";
import { Request, Response, NextFunction } from "express";
import { requireAuth } from "../utils/helpers";

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const { title, price, description, category } = req.body.data;
    const userID = req.userID;
    const imageFile = req.file;
    const result = await prodServices.saveProduct(
      { title, price, description, imageFile, category },
      userID,
    );
    res.status(201).json({
      product: result.toObject(),
      message: "product created successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const reqQuery = req.query;
    const { filter, page, perPage, isMy, userID } =
      prodServices.parseFindParams(reqQuery);
    const { products, totalItems } = await prodServices.queryProducts({
      filter,
      page,
      perPage,
      isMy,
      userID,
    });
    res.status(200).json({
      products: products,
      currentPage: page,
      perPage: perPage,
      totalItems: totalItems,
    });
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const productID = req.params.id as string;
    const product = await prodServices.getProductById(productID);
    if (!product) {
      throw new AppError("product not found", 404);
    }
    res.status(200).json({
      product: product,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const role = req.role;
    const productID = req.params.id as string;
    const { title, price, description, category } = req.body;
    const imageFile = req.file;
    const updatedProduct = await prodServices.updateProduct(
      { title, price, description, imageFile, category },
      { userID, role },
      productID,
    );
    res.status(200).json({ product: updatedProduct });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const role = req.role;
    const productID = req.params.id as string;
    await prodServices.deleteProduct(productID, { userID, role });
    res
      .status(200)
      .json({ message: `product(id:${productID}) deleted successfully.` });
  } catch (err) {
    next(err);
  }
};

export const getMyProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userID = req.userID;
    const reqQuery = req.query;
    const { filter, page, perPage } = prodServices.parseFindParams(reqQuery);
    const { products, totalItems } = await prodServices.queryProducts({
      filter,
      page,
      perPage,
      isMy: true,
      userID,
    });
    res.status(200).json({
      products,
      page,
      perPage,
      totalItems,
    });
  } catch (err) {
    next(err);
  }
};
