import * as userServices from "../services/userServices";
import { Request, Response, NextFunction } from "express";
import { requireAuth } from "../utils/helpers";

export const registerUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password, userName, role } = req.body;
    const userData = await userServices.addUser(
      email,
      password,
      userName,
      role,
    );
    res
      .status(201)
      .json({ message: "User saved successfully", user: userData });
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const { userID, accessToken, refreshToken } =
      await userServices.loginService(email, password);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "login success",
      accessToken,
      userID,
    });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.cookies.refreshToken;
    const { userID, accessToken, refreshToken } =
      await userServices.refreshToken(token);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "token refreshed",
      accessToken,
      userID,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    requireAuth(req);
    const userID = req.userID;
    const message = await userServices.logout(userID);
    res.clearCookie("refreshToken");
    res.json({ message });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email } = req.body;
    const info = await userServices.forgotPassword(email);
    res
      .status(200)
      .json({ message: "Reset password email has been sent", info });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.params.token as string;
    const { password: newPassword } = req.body;
    const result = await userServices.resetPasswordService(token, newPassword);

    res.status(200).json({
      message: result.message,
      userID: result.userID,
    });
  } catch (err) {
    next(err);
  }
};
