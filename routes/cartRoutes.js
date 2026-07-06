const express = require("express");

const cartController = require("../controllers/cartController");
const isAuth = require("../middlewares/auth");

const router = express.Router();

router.post("/cart/:id", isAuth, cartController.addToCart);
router.get("/cart", isAuth, cartController.getCart);
router.delete("/cart/:id", isAuth, cartController.removeFromCart);

module.exports = router;
