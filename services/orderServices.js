const User = require("../models/user");
const Order = require("../models/order");
const AppError = require("../utils/AppError");
const i18next = require("../config/i18n");

exports.createOrder = async (userID) => {
  try {
    const user = await User.findById(userID).populate("cart.item");
    if (!user) {
      throw new AppError("No user found with that id.", 404);
    }
    if (user.cart.length === 0) {
      throw new AppError("Cart is Empty.", 400);
    }
    const items = user.cart.map((i) => ({
      id: i.item.id,
      title: i.item.title,
      price: i.item.price,
      quantity: i.quantity,
    }));
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = new Order({ user: userID, items, totalPrice });
    const savedOrder = await order.save();
    user.cart = [];
    await user.save();
    return savedOrder;
  } catch (error) {
    throw error;
  }
};

exports.getOrders = async (userID) => {
  try {
    const orders = await Order.find({ user: userID })
      .sort({ createdAt: -1 })
      .populate("user", "userName email");
    console.log(orders);
    if (!orders) {
      throw new AppError("No orders found for that user", 404);
    }
    return orders;
  } catch (error) {
    throw error;
  }
};
