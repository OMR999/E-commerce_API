const AppError = require("../utils/AppError");

module.exports = function (...roles) {
  const func = (req, res, next) => {
    let baseRoles = roles;
    let role = req.role;
    if (!baseRoles.includes(role)) {
      throw new AppError("Access denied", 403);
    }
    next();
  };
  return func;
};
