const Product = require("../models/product");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const i18next = require("../config/i18n");

exports.addToCart = async (userID, productID, lng) => {
  if (!productID) {
    throw new AppError(i18next.t("errors:prodIdNotGiven", { lng }), 400);
  }
  try {
    const product = await Product.findById(productID);
    if (!product) {
      throw new AppError(i18next.t("errors:prodNotFound", { lng }), 404);
    }
    if (product.isDeleted) {
      throw new AppError(i18next.t("errors:prodDeleted", { lng }), 404);
    }
    let user = await User.findById(userID);
    if (!user) {
      throw new AppError(i18next.t("errors:userNotFound", { lng }), 404);
    }

    const itemIndex = user.cart.findIndex(
      (i) => i.item.toString() === productID,
    );
    if (itemIndex === -1) {
      user.cart.push({ item: product._id, quantity: 1 });
    } else {
      user.cart[itemIndex].quantity++;
    }
    user = await user.save();
    return user.cart;
  } catch (err) {
    throw err;
  }
};

exports.getCart = async (userID) => {
  try {
    const user = await User.findById(userID).populate("cart.item");
    if (!user) {
      throw new AppError(i18next.t("errors:userNotFound", { lng }), 404);
    }
    const filteredCart = user.cart.filter((i) => !i.item.isDeleted);
    const totalPrice = filteredCart.reduce(
      (sum, i) => sum + i.item.price * i.quantity,
      0,
    );
    return { filteredCart, totalPrice };
  } catch (err) {
    throw err;
  }
};

exports.removeFromCart = async (userID, productID) => {
  if (!productID) {
    throw new AppError(i18next.t("errors:prodIdNotGiven", { lng }), 400);
  }
  try {
    const product = await Product.findById(productID);
    if (!product) {
      throw new AppError(i18next.t("errors:prodNotFound", { lng }), 404);
    }
    let user = await User.findById(userID);
    if (!user) {
      throw new AppError(i18next.t("errors:userNotFound", { lng }), 404);
    }
    if (product.isDeleted) {
      throw new AppError(i18next.t("errors:prodDeleted", { lng }), 404);
    }
    const itemIndex = user.cart.findIndex(
      (i) => i.item.toString() === productID,
    );
    if (itemIndex === -1) {
      throw new AppError(i18next.t("errors:ProdNotInCart", { lng }), 404);
    } else {
      if (user.cart[itemIndex].quantity > 1) {
        user.cart[itemIndex].quantity--;
      } else if (user.cart[itemIndex].quantity == 1) {
        user.cart.splice(itemIndex, 1);
      }
    }
    user = await user.save();
    return user.cart;
  } catch (err) {
    throw err;
  }
};
