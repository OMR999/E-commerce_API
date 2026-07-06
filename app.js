const path = require("path");

const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const morgan = require("morgan");
const swaggerUi = require("swagger-ui-express");
const i18nMiddle = require("i18next-http-middleware");

const swaggerSpec = require("./config/swagger");
// console.log("swaggerSpec:", JSON.stringify(swaggerSpec, null, 2));
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const clearImage = require("./utils/clearImage");
const logger = require("./utils/logger");
const i18next = require("./config/i18n");

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

app.use(i18nMiddle.handle(i18next));
app.use(helmet());
app.use(morgan("dev"));
app.use(cors({ allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(cookieParser());
app.use(express.json());
app.use(limiter);

app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/user", userRoutes);
app.use(productRoutes);
app.use(cartRoutes);
app.use(orderRoutes);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (req.file) clearImage(req.file.filename);
  logger.error(error);
  const status = error.statusCode || 500;
  const message = error.message;
  const data = error.data;
  if (error.isOperational) {
    res.status(status).json({ message: message, data: data });
  } else {
    res.status(status).json({ message: message });
  }
});

module.exports = app;
