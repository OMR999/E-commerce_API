const prodServices = require("../services/productServices");
const AppError = require("../utils/AppError");

exports.createProduct = async (req, res, next) => {
  const { title, price, description, category } = req.body.data;
  const userID = req.userID;
  const imageFile = req.file;
  try {
    const result = await prodServices.saveProduct(
      title,
      price,
      description,
      userID,
      imageFile,
      category,
    );
    res.status(201).json({
      product: result.toObject(),
      message: "product created successfully",
    });
  } catch (err) {
    next(err);
  }
};

exports.getProducts = async (req, res, next) => {
  const reqQuery = req.query;
  const { query, sortBy, perPage, currentPage } =
    prodServices.parseFindParams(reqQuery);
  try {
    const { products, totalItems } = await prodServices.queryProducts(
      query,
      sortBy,
      currentPage,
      perPage,
    );
    res.status(200).json({
      products: products,
      currentPage: currentPage,
      perPage: perPage,
      totalItems: totalItems,
    });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  const productID = req.params.id;
  try {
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

exports.updateProduct = async (req, res, next) => {
  const userID = req.userID;
  const role = req.role;
  const productID = req.params.id;
  const { title, price, description, category } = req.body;
  const imageFile = req.file;

  try {
    const updatedProduct = await prodServices.updateProduct(
      title,
      price,
      description,
      userID,
      productID,
      imageFile,
      role,
      category,
    );
    res.status(200).json({ product: updatedProduct });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  const userID = req.userID;
  const role = req.role;
  const productID = req.params.id;
  try {
    await prodServices.deleteProduct(productID, userID, role);
    res
      .status(200)
      .json({ message: `product(id:${productID}) deleted successfully.` });
  } catch (err) {
    next(err);
  }
};

exports.getMyProducts = async (req, res, next) => {
  const userID = req.userID;
  const reqQuery = req.query;
  const { query, sortBy, currentPage, perPage } = prodServices.parseFindParams(
    reqQuery,
    true,
    userID,
  );
  try {
    const { products, totalItems } = await prodServices.queryProducts(
      query,
      sortBy,
      currentPage,
      perPage,
    );
    res.status(200).json({
      products,
      currentPage,
      perPage,
      totalItems,
    });
  } catch (err) {
    next(err);
  }
};
