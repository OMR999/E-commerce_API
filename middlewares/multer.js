const multer = require("multer");
const path = require("path");
const AppError = require("../utils/AppError");

const storage = multer.diskStorage({
  // destination: the folder where uploaded files will be saved
  destination: function (req, file, cb) {
    cb(null, "images/"); // make sure this folder exists!
  },

  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now();
    // const ext = path.extname(file.originalname); // preserve original extension
    cb(null, uniqueSuffix + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only image MIME types
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimeValid = allowedTypes.test(file.mimetype);
  const extValid = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );

  if (mimeValid && extValid) {
    cb(null, true); // ✅ Accept file
  } else {
    cb(new AppError("Only image files are allowed!", 400), false); // ❌ Reject file
  }
};

module.exports = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max per file
  },
});
