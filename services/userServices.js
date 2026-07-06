const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const i18next = require("../config/i18n");

const User = require("../models/user");
const AppError = require("../utils/AppError");

const transporter = nodemailer.createTransport({
  host: "live.smtp.mailtrap.io",
  port: 587,
  auth: {
    user: process.env.NODEMAILER_USER,
    pass: process.env.NODEMAILER_PASS,
  },
});
// transporter.verify((err, success) => {
//   if (err) console.error("VERIFY ERROR:", err);
//   else console.log("Connected! Ready to send.");
// });

exports.addUser = async (email, password, userName, role) => {
  try {
    let result = await User.findOne({ email });
    if (result) {
      throw new AppError("user already exist", 409);
    }
    const user = new User({ email, password, userName, role });
    result = await user.save();
    return result.toObject();
  } catch (err) {
    throw err;
  }
};

const generateTokens = function (userID, role) {
  const accessToken = jwt.sign(
    {
      userID,
      role,
    },
    process.env.JWT_KEY,
    { expiresIn: "15m" },
  );
  const refreshToken = jwt.sign(
    {
      userID,
      role,
    },
    process.env.JWT_KEY,
    { expiresIn: "7d" },
  );
  return { accessToken, refreshToken };
};
exports.loginService = async (email, password) => {
  try {
    const user = await User.findOne({ email });
    if (user === null) {
      throw new AppError("Invalid credentials", 401);
    } else {
      const isEqual = await bcrypt.compare(password, user.password);
      if (!isEqual) {
        throw new AppError("Invalid credentials", 401);
      }
      const userID = user._id.toString();
      const { accessToken, refreshToken } = generateTokens(userID, user.role);
      const hashedRefreshToken = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await user.updateOne({
        refreshToken: { token: hashedRefreshToken, expiresAt },
      });
      return { userID, accessToken, refreshToken };
    }
  } catch (err) {
    throw err;
  }
};

exports.refreshToken = async (token) => {
  if (!token) {
    throw new AppError("No refresh token.", 401);
  }

  try {
    jwt.verify(token, process.env.JWT_KEY);

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({ "refreshToken.token": hashedToken });
    if (!user || user.refreshToken.expiresAt < new Date()) {
      throw new AppError("Invalid or expired refresh token", 403);
    }
    const userID = user.id;
    const { accessToken, refreshToken } = generateTokens(userID, user.role);

    await user.updateOne({
      refreshToken: {
        token: crypto.createHash("sha256").update(refreshToken).digest("hex"),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return { userID, accessToken, refreshToken };
  } catch (error) {
    throw error;
  }
};

exports.logout = async (userID) => {
  try {
    const user = await User.findById(userID);
    if (!user) throw new AppError("User not found.", 404);
    await user.updateOne({ refreshToken: { token: null, expiresAt: null } });
    return "Logout success";
  } catch (error) {
    throw error;
  }
};

exports.ForgotPassword = async (email) => {
  const user = await User.findOne({ email });
  const resetToken = crypto.randomBytes(32).toString("hex");

  if (user) {
    const hashedResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.updateOne({
      resetPassToken: { token: hashedResetToken, expiresAt },
    });
  }
  const info = await transporter.sendMail({
    from: "hello@demomailtrap.co",
    to: email,
    subject: "Hello from Mailtrap!",
    text: resetToken,
    html: "<h1>Hello!</h1><p>This is a test email.</p>",
  });
  return info;
};

exports.resetPasswordService = async (resetToken, newPassword) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  const user = await User.findOne({ "resetPassToken.token": hashedToken });
  if (!user || user.resetPassToken.expiresAt < new Date()) {
    throw new AppError("Invalid or expired reset token", 403);
  }
  user.resetPassToken = null;
  user.refreshToken = null;
  user.password = newPassword;
  await user.save();
  return { message: "Password changed successfully", userID: user.id };
};
