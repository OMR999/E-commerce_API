import path from "path";

import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import i18nMiddle from "i18next-http-middleware";
import { Request, Response, NextFunction } from "express";

import swaggerSpec from "./config/swagger";
// console.log("swaggerSpec:", JSON.stringify(swaggerSpec, null, 2));
import userRoutes from "./routes/userRoutes";
import productRoutes from "./routes/productRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";
import clearImage from "./utils/clearImage";
import logger from "./utils/logger";
import i18next from "./config/i18n";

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

app.use((req, res, _next) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error: any, req: Request, res: Response, next: NextFunction) => {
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

export default app;
