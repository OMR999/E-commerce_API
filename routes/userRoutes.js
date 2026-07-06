const express = require("express");
const { body } = require("express-validator");

const validationMiddle = require("../middlewares/validation_result");
const isAuth = require("../middlewares/auth");
const userController = require("../controllers/userController");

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

module.exports = router;
