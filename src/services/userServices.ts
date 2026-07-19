import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";

import User from "../models/user";
import AppError from "../utils/AppError";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

const transporter = nodemailer.createTransport({
  host: "live.smtp.mailtrap.io",
  port: 587,
  auth: {
    user: process.env.NODEMAILER_USER,
    pass: process.env.NODEMAILER_PASS,
  },
});

export const addUser = async (
  email: string,
  password: string,
  userName: string,
  role: string,
) => {
  let result = await User.findOne({ email });
  if (result) {
    throw new AppError("user already exist", 409);
  }
  const user = new User({ email, password, userName, role });
  result = await user.save();
  return result.toObject();
};

const generateTokens = function (
  userID: string,
  role: string,
): { accessToken: string; refreshToken: string } {
  const accessToken = jwt.sign(
    {
      userID,
      role,
    },
    process.env.JWT_KEY as string,
    { expiresIn: "15m" },
  );
  const refreshToken = jwt.sign(
    {
      userID,
      role,
    },
    process.env.JWT_KEY as string,
    { expiresIn: "7d" },
  );
  return { accessToken, refreshToken };
};

export const loginService = async (
  email: string,
  password: string,
): Promise<{ userID: string; accessToken: string; refreshToken: string }> => {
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
};

export const refreshToken = async (
  token: string,
): Promise<{ userID: string; accessToken: string; refreshToken: string }> => {
  if (!token) {
    throw new AppError("No refresh token.", 401);
  }
  jwt.verify(token, process.env.JWT_KEY as string);

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ "refreshToken.token": hashedToken });

  if (!user || !user.refreshToken || user.refreshToken.expiresAt < new Date()) {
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
};

export const logout = async (userID: string) => {
  const user = await User.findById(userID);
  if (!user) throw new AppError("User not found.", 404);
  await user.updateOne({ $set: { refreshToken: null } });
  return "Logout success";
};

export const forgotPassword = async (
  email: string,
): Promise<SMTPTransport.SentMessageInfo> => {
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

export const resetPasswordService = async (
  resetToken: string,
  newPassword: string,
): Promise<{ message: string; userID: string }> => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  const user = await User.findOne({ "resetPassToken.token": hashedToken });
  if (
    !user ||
    !user.resetPassToken ||
    user.resetPassToken.expiresAt < new Date()
  ) {
    throw new AppError("Invalid or expired reset token", 403);
  }
  user.resetPassToken = null;
  user.refreshToken = null;
  user.password = newPassword;
  await user.save();
  return { message: "Password changed successfully", userID: user.id };
};
