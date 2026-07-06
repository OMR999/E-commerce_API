const request = require("supertest");
const app = require("../app");
const db = require("./setup");
const mongoose = require("mongoose");

process.env.JWT_KEY = "test_secret_key";

beforeAll(async () => {
  await db.connect();
});

afterAll(async () => {
  await db.close();
});

beforeEach(async () => {
  await db.clear();
});

describe("Auth Endpoints", () => {
  describe("POST /user/register", () => {
    it("should register a new user successfully", async () => {
      const res = await request(app).post("/user/register").send({
        email: "test@example.com",
        password: "password123",
        userName: "testuser",
        role: "user",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.message).toBe("User saved successfully");
      expect(res.body.user).toHaveProperty("email", "test@example.com");
      expect(res.body.user).not.toHaveProperty("password");
    });

    it("should return 409 if user already exists", async () => {
      await request(app).post("/user/register").send({
        email: "test@example.com",
        password: "password123",
        userName: "testuser",
      });

      const res = await request(app).post("/user/register").send({
        email: "test@example.com",
        password: "password123",
        userName: "testuser2",
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toBe("user already exist");
    });

    it("should return 422 for invalid email", async () => {
      const res = await request(app).post("/user/register").send({
        email: "invalid-email",
        password: "password123",
        userName: "testuser",
      });

      expect(res.statusCode).toBe(422);
    });
  });

  describe("POST /user/login", () => {
    beforeEach(async () => {
      await request(app).post("/user/register").send({
        email: "test@example.com",
        password: "password123",
        userName: "testuser",
      });
    });

    it("should login successfully with correct credentials", async () => {
      const res = await request(app).post("/user/login").send({
        email: "test@example.com",
        password: "password123",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("login success");
      expect(res.body).toHaveProperty("token");
      expect(res.body).toHaveProperty("userID");
    });

    it("should return 400 for incorrect password", async () => {
      const res = await request(app).post("/user/login").send({
        email: "test@example.com",
        password: "wrongpassword",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe("Invalid credentials");
    });

    it("should return 400 for non-existent email", async () => {
      const res = await request(app).post("/user/login").send({
        email: "nonexistent@example.com",
        password: "password123",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe("Invalid credentials");
    });
  });
});
