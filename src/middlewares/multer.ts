import multer from "multer";
import path from "path";
import AppError from "../utils/AppError";
import { Request } from "express";

const storage = multer.diskStorage({
  // destination: the folder where uploaded files will be saved
  destination: function (_req, _file, cb) {
    cb(null, "images/"); // make sure this folder exists!
  },

  filename: function (_req, file, cb) {
    const uniqueSuffix = Date.now();
    // const ext = path.extname(file.originalname); // preserve original extension
    cb(null, uniqueSuffix + file.originalname);
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  // Accept only image MIME types
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimeValid = allowedTypes.test(file.mimetype);
  const extValid = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );

  if (mimeValid && extValid) {
    cb(null, true); // ✅ Accept file
  } else {
    cb(new AppError("Only image files are allowed!", 400)); // ❌ Reject file
  }
};

export default multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max per file
  },
});
