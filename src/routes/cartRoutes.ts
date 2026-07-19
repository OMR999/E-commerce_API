import express from "express";

import * as cartController from "../controllers/cartController";
import isAuth from "../middlewares/auth";

const router = express.Router();

router.post("/cart/:id", isAuth, cartController.addToCart);
router.get("/cart", isAuth, cartController.getCart);
router.delete("/cart/:id", isAuth, cartController.removeFromCart);

export default router;
