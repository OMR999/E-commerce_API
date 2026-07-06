const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

module.exports = (req, res, next) => {
  let token = req.get("Authorization");
  if (!token || !token.startsWith("Bearer ")) {
    throw new AppError("Not authenticated", 401);
  }
  token = token.split(" ")[1];
  let tokenData;
  try {
    tokenData = jwt.verify(token, process.env.JWT_KEY);
    req.userID = tokenData.userID;
    req.role = tokenData.role;
    next();
  } catch (err) {
    next(err);
  }
};
