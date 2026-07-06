const request = require("supertest");
const app = require("../app");
const db = require("./setup");
const fs = require("fs");
const path = require("path");

process.env.JWT_KEY = "test_secret_key";
process.env.HOST = "http://localhost:3000";

let token;
let userID;

beforeAll(async () => {
  await db.connect();
  // Register and login to get a token
  await request(app).post("/user/register").send({
    email: "test_prod@example.com",
    password: "password123",
    userName: "testuser_prod",
    role: "user",
  });
  const res = await request(app).post("/user/login").send({
    email: "test_prod@example.com",
    password: "password123",
  });
  token = res.body.token;
  userID = res.body.userID;
});

afterAll(async () => {
  await db.close();
  // Clean up test image
  if (fs.existsSync("test.png")) {
    fs.unlinkSync("test.png");
  }
  // Optional: Clean up images/ folder if it exists and has test files
  const testImagesDir = path.join(__dirname, "..", "images");
  if (fs.existsSync(testImagesDir)) {
    const files = fs.readdirSync(testImagesDir);
    for (const file of files) {
      if (file !== ".gitkeep") {
        // Keep .gitkeep if it exists
        fs.unlinkSync(path.join(testImagesDir, file));
      }
    }
  }
});

beforeEach(async () => {
  // Clear only products, keep the user for tests
  const mongoose = require("mongoose");
  await mongoose.connection.collection("products").deleteMany({});
});

describe("Product Endpoints", () => {
  describe("POST /products", () => {
    it("should create a product successfully", async () => {
      const productData = JSON.stringify({
        title: "Test Product",
        price: 99.99,
        description: "A great test product",
      });

      const res = await request(app)
        .post("/products")
        .set("Authorization", `Bearer ${token}`)
        .attach("image", "test.png")
        .field("data", productData);

      expect(res.statusCode).toBe(201);
      expect(res.body.message).toBe("product created successfully");
      expect(res.body.product).toHaveProperty("title", "Test Product");
      expect(res.body.product).toHaveProperty("price", 99.99);
      expect(res.body.product).toHaveProperty("imageUrl");
    });

    it("should fail if not authenticated", async () => {
      const res = await request(app).post("/products").send({});
      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /products", () => {
    beforeEach(async () => {
      // Create some products
      const Product = require("../models/product");
      await Product.create([
        {
          title: "Prod 1",
          price: 10,
          description: "D1",
          creator: new (require("mongoose")).Types.ObjectId(userID),
        },
        {
          title: "Prod 2",
          price: 20,
          description: "D2",
          creator: new (require("mongoose")).Types.ObjectId(userID),
        },
        {
          title: "Prod 3",
          price: 30,
          description: "D3",
          creator: new (require("mongoose")).Types.ObjectId(userID),
        },
      ]);
    });

    it("should return a list of products with pagination", async () => {
      const res = await request(app)
        .get("/products?perPage=2&page=1")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.products).toHaveLength(2);
      expect(res.body.totalItems).toBe(3);
      expect(res.body.currentPage).toBe(1);
    });

    it("should filter products by price", async () => {
      const res = await request(app)
        .get("/products?minPrice=15")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.products).toHaveLength(2); // Prod 2 and 3
    });

    it("should search products by title", async () => {
      const res = await request(app)
        .get("/products?search=Prod 1")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.products).toHaveLength(1);
      expect(res.body.products[0].title).toBe("Prod 1");
    });
  });

  describe("GET /products/:id", () => {
    it("should return a single product", async () => {
      const Product = require("../models/product");
      const prod = await Product.create({
        title: "Single",
        price: 5,
        description: "S1",
        creator: new (require("mongoose")).Types.ObjectId(userID),
      });

      const res = await request(app)
        .get(`/products/${prod._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.product.title).toBe("Single");
    });

    it("should return 404 for non-existent product", async () => {
      const nonExistentId = new (require("mongoose")).Types.ObjectId();
      const res = await request(app)
        .get(`/products/${nonExistentId}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe("PUT /products/:id", () => {
    it("should update a product successfully", async () => {
      const Product = require("../models/product");
      const prod = await Product.create({
        title: "Old Title",
        price: 5,
        description: "Old Desc",
        creator: new (require("mongoose")).Types.ObjectId(userID),
      });

      const res = await request(app)
        .put(`/products/${prod._id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "New Title",
          price: 15,
          description: "New Desc",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.product.title).toBe("New Title");
      expect(res.body.product.price).toBe(15);
    });
  });

  describe("DELETE /products/:id", () => {
    it("should delete a product successfully", async () => {
      const Product = require("../models/product");
      const prod = await Product.create({
        title: "Delete Me",
        price: 5,
        description: "D1",
        creator: new (require("mongoose")).Types.ObjectId(userID),
      });

      const res = await request(app)
        .delete(`/products/${prod._id}`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toContain("deleted successfully");

      const check = await Product.findById(prod._id);
      expect(check).toBeNull();
    });

    it("should not allow non-owner to delete product", async () => {
      // Create another user
      await request(app).post("/user/register").send({
        email: "other@example.com",
        password: "password123",
        userName: "otheruser",
      });
      const loginRes = await request(app).post("/user/login").send({
        email: "other@example.com",
        password: "password123",
      });
      const otherToken = loginRes.body.token;

      // Product owned by first user
      const Product = require("../models/product");
      const prod = await Product.create({
        title: "My Product",
        price: 5,
        description: "D1",
        creator: new (require("mongoose")).Types.ObjectId(userID),
      });

      const res = await request(app)
        .delete(`/products/${prod._id}`)
        .set("Authorization", `Bearer ${otherToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});
