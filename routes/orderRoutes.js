const express = require("express");

const orderControllers = require("../controllers/orderController");
const isAuth = require("../middlewares/auth");
const createRoleAuth = require("../middlewares/roleAuth");

const router = express.Router();

router.post("/orders", isAuth, orderControllers.createOrder);
router.get("/orders", isAuth, orderControllers.getOrders);
// router.get(
//   "/all-orders",
//   isAuth,
//   createRoleAuth("admin"),
//   orderControllers.getAllOrders,
// );

module.exports = router;
