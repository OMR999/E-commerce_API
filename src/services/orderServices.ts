import User from "../models/user";
import Order, { OrderDocument } from "../models/order";
import AppError from "../utils/AppError";
import { ProductDocument } from "../models/product";

export const createOrder = async (userID: string): Promise<OrderDocument> => {
  const user = await User.findById(userID).populate<{
    cart: Array<{
      item: ProductDocument;
      quantity: number;
    }>;
  }>("cart.item");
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
};

export const getOrders = async (userID: string): Promise<OrderDocument[]> => {
  const orders = await Order.find({ user: userID })
    .sort({ createdAt: -1 })
    .populate("user", "userName email");
  if (orders.length === 0) {
    throw new AppError("No orders found for that user", 404);
  }
  return orders;
};
