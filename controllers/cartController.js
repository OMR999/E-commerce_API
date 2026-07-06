const cartServices = require("../services/cartServices");

exports.addToCart = async (req, res, next) => {
  const userID = req.userID;
  const productID = req.params.id;
  try {
    const cart = await cartServices.addToCart(userID, productID, req.language);
    res.status(201).json({ message: req.t("common:cartItemAdded"), cart });
  } catch (err) {
    next(err);
  }
};

exports.getCart = async (req, res, next) => {
  const userID = req.userID;
  try {
    const cart = await cartServices.getCart(userID);
    res.status(200).json({ message: req.t("common:cartFetched"), cart });
  } catch (err) {
    next(err);
  }
};

exports.removeFromCart = async (req, res, next) => {
  const userID = req.userID;
  const productID = req.params.id;

  try {
    const cart = await cartServices.removeFromCart(userID, productID);
    res
      .status(200)
      .json({ message: req.t("common:cartItemRemoved"), cart: cart });
  } catch (err) {
    next(err);
  }
};
