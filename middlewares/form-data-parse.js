const AppError = require("../utils/AppError");

module.exports = (req, res, next) => {
  try {
    if (!req.body.data) {
      throw new AppError("No data given", 400);
    }
    try {
      req.body.data = JSON.parse(req.body.data);
    } catch (err) {
      throw new AppError("Invalid JSON", 400);
    }
    next();
  } catch (err) {
    if (!(err instanceof AppError)) {
      err.statusCode = 400;
    }
    next(err);
  }
};
