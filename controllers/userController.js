const userServices = require("../services/userServices");
const AppError = require("../utils/AppError");

exports.registerUser = async (req, res, next) => {
  const { email, password, userName, role } = req.body;
  try {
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

exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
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

exports.refreshToken = async (req, res, next) => {
  const token = req.cookies.refreshToken;
  try {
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

exports.logout = async (req, res, next) => {
  const userID = req.userID;
  try {
    const message = await userServices.logout(userID);
    res.clearCookie("refreshToken");
    res.json({ message });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  const email = req.body.email;
  try {
    const info = await userServices.ForgotPassword(email);
    res
      .status(200)
      .json({ message: "Reset password email has been sent", info });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  const token = req.params.token;
  const newPassword = req.body.password;
  try {
    const result = await userServices.resetPasswordService(token, newPassword);

    res.status(200).json({
      message: result.message,
      userID: result.userID,
    });
  } catch (err) {
    next(err);
  }
};
