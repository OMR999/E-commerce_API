const express = require("express");
const { body } = require("express-validator");

const productController = require("../controllers/productController");
const validationMiddle = require("../middlewares/validation_result");
const isAuth = require("../middlewares/auth");
const upload = require("../middlewares/multer");
const JSON_parse = require("../middlewares/form-data-parse");
const createRoleAuth = require("../middlewares/roleAuth");

const router = express.Router();

/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - data
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: The product image file
 *               data:
 *                 type: object
 *                 description: Product details in JSON format
 *                 required:
 *                   - title
 *                   - description
 *                   - price
 *                   - category
 *                 properties:
 *                   title:
 *                     type: string
 *                   price:
 *                     type: number
 *                   description:
 *                     type: string
 *                   category:
 *                     type: string
 *     responses:
 *       201:
 *         description: Product created successfully
 *       401:
 *         description: Unauthorized
 *       422:
 *         description: Validation failed
 */

router.post(
  "/products",
  isAuth,
  upload.single("image"),
  JSON_parse,
  [
    body("data.title").notEmpty().withMessage("must be not empty"),
    body("data.price").isNumeric().withMessage("must be number"),
    body("data.description").notEmpty().withMessage("must be not empty"),
    body("data.category").notEmpty(),
  ],
  validationMiddle,
  productController.createProduct,
);

/**
 * @swagger
 * /products:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     summary: get all the products filtrated and sorted
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *           default: 0
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: perPage
 *         schema:
 *           type: number
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [price_asc, price_desc, newest]
 *           default: newest
 *     responses:
 *       200:
 *         description: Products fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                  type: array
 *                  items:
 *                    $ref: '#components/schemas/Product'
 */
router.get("/products", isAuth, productController.getProducts);

router.get("/products/:id", isAuth, productController.getProduct);

router.get("/products/me", isAuth, productController.getMyProducts);

router.put(
  "/products/:id",
  [
    body("title").notEmpty().withMessage("must be not empty"),
    body("price").isNumeric().withMessage("must be number"),
    body("description").notEmpty().withMessage("must be not empty"),
    body("category").notEmpty(),
  ],
  validationMiddle,
  isAuth,
  productController.updateProduct,
);

router.delete("/products/:id", isAuth, productController.deleteProduct);

module.exports = router;
