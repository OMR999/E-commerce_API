const path = require("path");

const mongoose = require("mongoose");

const Product = require("../models/product");
const clearImage = require("../utils/clearImage");
const AppError = require("../utils/AppError");
const i18next = require("../config/i18n");

exports.saveProduct = (
  title,
  price,
  description,
  creatorID,
  imageFile,
  category,
) => {
  let imageUrl;
  console.log(imageFile);
  if (!imageFile) {
    imageUrl = null;
  } else {
    imageUrl = process.env.HOST + "/images/" + imageFile.filename;
  }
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

exports.parseFindParams = (reqQuery, isMy, userID) => {
  const perPage = parseInt(reqQuery.perPage) || 2;
  const currentPage = parseInt(reqQuery.page) || 1;
  const minPrice = parseInt(reqQuery.minPrice) || 0;
  const category = reqQuery.category;
  const search = reqQuery.search;
  const sort = reqQuery.sort;
  let sortBy;
  let query = {
    price: { $gte: minPrice },
  };
  if (isMy) {
    query.creator = mongoose.Types.ObjectId(userID);
  }
  if (reqQuery.maxPrice) {
    query.price.$lte = parseInt(reqQuery.maxPrice);
  }
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }
  if (category) {
    query.category = category;
  }
  switch (sort) {
    case "price_asc":
      sortBy = { price: 1 };
      break;
    case "price_desc":
      sortBy = { price: -1 };

      break;
    case "newest":
      sortBy = { createdAt: -1 };
      break;
    default:
      sortBy = {};
  }
  return { query, sortBy, currentPage, perPage };
};

exports.queryProducts = async (query, sortBy, currentPage, perPage) => {
  try {
    const totalItems = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortBy)
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .populate("creator", "userName");
    return { products, totalItems };
  } catch (err) {
    throw err;
  }
};

exports.getProductById = (productID) => {
  return Product.findById(productID).populate("creator", "userName");
};

exports.updateProduct = async (
  title,
  price,
  description,
  userID,
  productID,
  imageFile,
  role,
  category,
) => {
  try {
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
  } catch (err) {
    throw err;
  }
};

exports.deleteProduct = async (productID, userID, role) => {
  try {
    const product = await Product.findById(productID);
    if (!product) {
      throw new AppError("product not found", 404);
    }
    if (product.creator.toString() !== userID && role !== "admin") {
      throw new AppError("Access Denied 22.", 403);
    }
    await product.updateOne({ isDeleted: true });
    return;
  } catch (err) {
    throw err;
  }
};
