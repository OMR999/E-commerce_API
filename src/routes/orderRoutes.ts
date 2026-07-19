import express from "express";

import * as orderControllers from "../controllers/orderController";
import isAuth from "../middlewares/auth";

const router = express.Router();

router.post("/orders", isAuth, orderControllers.createOrder);
router.get("/orders", isAuth, orderControllers.getOrders);
// router.get(
//   "/all-orders",
//   isAuth,
//   createRoleAuth("admin"),
//   orderControllers.getAllOrders,
// );

export default router;
