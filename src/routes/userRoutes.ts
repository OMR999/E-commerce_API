import express from "express";
import { body } from "express-validator";

import validationMiddle from "../middlewares/validationResult";
import isAuth from "../middlewares/auth";
import * as userController from "../controllers/userController";

const router = express.Router();

router.post(
  "/register",
  [
    body("email").isEmail().notEmpty().withMessage("use valid email format"),
    body("userName")
      .isLength({ min: 5 })
      .withMessage("length must be 5 or more"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("length must be 8 or more"),
  ],
  validationMiddle,
  userController.registerUser,
);

router.post(
  "/login",
  [body("email").isEmail().notEmpty().withMessage("use valid email format")],
  validationMiddle,
  userController.login,
);

router.post("/refresh-token", userController.refreshToken);

router.post("/logout", isAuth, userController.logout);

router.post(
  "/forgot-password",
  [body("email").isEmail().notEmpty().withMessage("use valid email format")],
  validationMiddle,
  userController.forgotPassword,
);

router.patch(
  "/reset-password/:token",
  [
    body("password")
      .isLength({ min: 8 })
      .withMessage("length must be 8 or more"),
  ],
  validationMiddle,
  userController.resetPassword,
);

export default router;
