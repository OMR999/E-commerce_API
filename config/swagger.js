const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "E-commerce API Documentation",
      version: "1.0.0",
      description: "An E-commerce REST API documented with Swagger",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "refreshToken",
        },
      },
      schemas: {
        Cart: {
          type: "array",
          items: {
            type: "object",
            properties: {
              item: {
                $ref: "#/components/schemas/Product",
              },
              quantity: {
                type: "number",
              },
            },
          },
        },
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "The auto-generated id of the user",
            },
            email: {
              type: "string",
              description: "The user's email",
            },
            userName: {
              type: "string",
              description: "The user's name",
            },
            role: {
              type: "string",
              description: "The user's role (user/admin)",
            },
          },
          example: {
            id: "60d21b4667d0d8992e610c85",
            email: "johndoe@example.com",
            userName: "johndoe",
            role: "user",
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
            },
            accessToken: {
              type: "string",
            },
            userID: {
              type: "string",
            },
          },
        },
        Product: {
          type: "object",
          description: "A schema of a product model",
          properties: {
            id: {
              type: "string",
              description: "the id given for any products created",
            },
            title: {
              type: "string",
              description: "the title of the product",
            },
            price: {
              type: "number",
            },
            description: {
              type: "string",
            },
            category: {
              type: "string",
            },
            isDeleted: {
              type: "boolean",
            },
            creator: {
              type: "string",
              format: "ObjectId",
              description: "ID of the user who created the product",
            },
          },
        },
      },
    },
  },
  // Path to the API docs (where your route files are)
  apis: ["./swagger.yaml"],
};

module.exports = swaggerJsdoc(options);
