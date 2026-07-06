const orderServices = require("../services/orderServices");

exports.createOrder = async (req, res, next) => {
  const userID = req.userID;
  try {
    const order = await orderServices.createOrder(userID);
    res.status(201).json({ message: "Order saved successfully.", data: order });
  } catch (error) {
    next(error);
  }
};

exports.getOrders = async (req, res, next) => {
  const userID = req.userID;
  try {
    const orders = await orderServices.getOrders(userID);
    res.status(200).json({ data: orders });
  } catch (error) {
    next(error);
  }
};
