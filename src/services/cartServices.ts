import Product from "../models/product";
import User from "../models/user";
import AppError from "../utils/AppError";
import i18next from "../config/i18n";

export interface PopulatedCartItem {
  item: { isDeleted: boolean; price: number };
  quantity: number;
}

export const addToCart = async (
  userID: string,
  productID: string,
  lng: string,
) => {
  if (!productID) {
    throw new AppError(i18next.t("errors:prodIdNotGiven", { lng }), 400);
  }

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

  const itemIndex = user.cart.findIndex((i) => i.item.toString() === productID);
  if (itemIndex === -1) {
    user.cart.push({ item: product._id, quantity: 1 });
  } else {
    user.cart[itemIndex].quantity++;
  }
  user = await user.save();
  return user.cart;
};

export const getCart = async (userID: string, lng: string) => {
  const user = await User.findById(userID).populate<{
    cart: PopulatedCartItem[];
  }>("cart.item");
  if (!user) {
    throw new AppError(i18next.t("errors:userNotFound", { lng }), 404);
  }
  const filteredCart = user.cart.filter((i) => !i.item.isDeleted);
  const totalPrice = filteredCart.reduce(
    (sum, i) => sum + i.item.price * i.quantity,
    0,
  );
  return { filteredCart, totalPrice };
};

export const removeFromCart = async (
  userID: string,
  productID: string,
  lng: string,
) => {
  if (!productID) {
    throw new AppError(i18next.t("errors:prodIdNotGiven", { lng }), 400);
  }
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
  const itemIndex = user.cart.findIndex((i) => i.item.toString() === productID);
  if (itemIndex === -1) {
    throw new AppError(i18next.t("errors:ProdNotInCart", { lng }), 404);
  } else {
    if (user.cart[itemIndex].quantity > 1) {
      user.cart[itemIndex].quantity--;
    } else if (user.cart[itemIndex].quantity === 1) {
      user.cart.splice(itemIndex, 1);
    }
  }
  user = await user.save();
  return user.cart;
};
