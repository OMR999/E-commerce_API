import path from "path";

import mongoose from "mongoose";
import Product from "../models/product";
import clearImage from "../utils/clearImage";
import AppError from "../utils/AppError";
import { ParsedProductQuery } from "../types";

export interface ProductInput {
  title: string;
  price: number;
  description: string;
  category?: string;
  imageFile?: Express.Multer.File;
}

export interface AuthContext {
  userID: string;
  role: string;
}

export const saveProduct = (
  { title, price, description, imageFile, category }: ProductInput,
  creatorID: string,
) => {
  const imageUrl = imageFile
    ? process.env.HOST + "/images/" + imageFile.filename
    : null;
  const creator = new mongoose.Types.ObjectId(creatorID);
  const product = new Product({
    title,
    price,
    description,
    imageUrl,
    creator,
    category,
  });
  return product.save();
};

export const parseFindParams = (
  reqQuery: Record<string, any>,
): ParsedProductQuery => {
  const perPage = parseInt(reqQuery.perPage) || 2;
  const page = parseInt(reqQuery.page) || 1;
  const minPrice = parseInt(reqQuery.minPrice) || 0;
  const maxPrice = parseInt(reqQuery.maxPrice);
  const category = reqQuery.category;
  const search = reqQuery.search;
  const sort = reqQuery.sort;
  return {
    filter: { minPrice, maxPrice, category, search, sort },
    page,
    perPage,
  };
};

export const queryProducts = async ({
  filter,
  page,
  perPage,
  isMy,
  userID,
}: ParsedProductQuery) => {
  let sortBy;
  let query: Record<string, any> = {
    price: { $gte: filter.minPrice },
  };
  if (isMy) {
    query.creator = new mongoose.Types.ObjectId(userID);
  }
  if (filter.maxPrice) {
    query.price.$lte = filter.maxPrice;
  }
  if (filter.search) {
    query.$or = [
      { title: { $regex: filter.search, $options: "i" } },
      { description: { $regex: filter.search, $options: "i" } },
    ];
  }
  if (filter.category) {
    query.category = filter.category;
  }

  switch (filter.sort) {
    case "price_asc":
      sortBy = { price: 1 } as const;
      break;
    case "price_desc":
      sortBy = { price: -1 } as const;

      break;
    case "newest":
      sortBy = { createdAt: -1 } as const;
      break;
    default:
      sortBy = {};
  }

  const totalItems = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sortBy)
    .skip((page - 1) * perPage)
    .limit(perPage)
    .populate("creator", "userName");
  return { products, totalItems };
};

export const getProductById = (productID: string) => {
  return Product.findById(productID).populate("creator", "userName");
};

export const updateProduct = async (
  { title, price, description, imageFile, category }: Partial<ProductInput>,
  { userID, role }: AuthContext,
  productID?: string,
) => {
  const product = await Product.findById(productID);
  if (!product) {
    throw new AppError("product not found", 404);
  }
  if (product.creator.toString() !== userID && role !== "admin") {
    throw new AppError("Access Denied22.", 403);
  }
  if (title) product.title = title;
  if (price) product.price = price;
  if (description) product.description = description;
  if (category) product.category = category;
  if (imageFile) {
    if (product.imageUrl) {
      let fileName = path.basename(product.imageUrl);
      clearImage(fileName);
    }
    product.imageUrl = process.env.HOST + "/images/" + imageFile.filename;
  }
  await product.save();
  const populatedProduct = await Product.findById(productID).populate(
    "creator",
    "userName",
  );
  return populatedProduct;
};

export const deleteProduct = async (
  productID: string,
  { userID, role }: AuthContext,
) => {
  const product = await Product.findById(productID);
  if (!product) {
    throw new AppError("product not found", 404);
  }
  if (product.creator.toString() !== userID && role !== "admin") {
    throw new AppError("Access Denied 22.", 403);
  }
  await product.updateOne({ isDeleted: true });
  return;
};
