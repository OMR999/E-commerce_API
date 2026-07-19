# E-Commerce API

A full-featured REST API for an e-commerce platform built with **Node.js**, **TypeScript**, **Express**, and **MongoDB**. Production-ready with authentication, authorization, product management, shopping cart, and orders.

## 🚀 Features

### Core Functionality

- **User Management**: Registration, login, logout, password reset
- **Product Management**: Create, read, update, delete products with image uploads
- **Shopping Cart**: Add/remove items, manage quantities
- **Order System**: Create and manage orders
- **Search & Filtering**: Full-text search, price filtering, category filtering, sorting
- **Soft Delete**: Products can be archived without losing data

### Security & Quality

- **JWT Authentication** with refresh token rotation
- **Password Hashing** using bcrypt
- **Rate Limiting** to prevent abuse (100 requests/15 min)
- **Input Validation** using express-validator
- **Security Headers** with Helmet
- **CORS Protection**
- **Error Handling** with custom AppError class
- **Logging** with Winston and Morgan

### Developer Experience

- **API Documentation** with Swagger/OpenAPI
- **Multi-language Support** with i18next (internationalization)
- **Testing** with Jest and Supertest
- **Clean Architecture** (MVC + Services pattern)
- **MongoDB Indexing** for performance optimization

## 🛠️ Tech Stack

| Component          | Technology            |
| ------------------ | --------------------- |
| **Language**       | TypeScript            |
| **Runtime**        | Node.js               |
| **Framework**      | Express.js v5         |
| **Database**       | MongoDB + Mongoose v9 |
| **Authentication** | JWT + bcrypt          |
| **Validation**     | express-validator     |
| **File Upload**    | Multer                |
| **API Docs**       | Swagger/OpenAPI       |
| **Logging**        | Winston + Morgan      |
| **Testing**        | Jest + Supertest      |
| **Environment**    | dotenv                |

## 📋 Prerequisites

- Node.js v16+
- MongoDB (local or Atlas)
- npm or yarn
- TypeScript (installed as dev dependency — `npx tsc` to compile)

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd E-commerce_API
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_KEY=your-secret-key-here-min-32-chars
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=587
MAIL_USER=your-mailtrap-user
MAIL_PASS=your-mailtrap-password
```

### 3. Run the Server

```bash
npm run dev      # Development — runs TS directly via ts-node (with hot-reload)
npm run build    # Compile TypeScript → JavaScript into dist/
npm start        # Production — runs compiled JS from dist/
```

Server runs on `http://localhost:5000`

### 4. View API Documentation

Open `http://localhost:5000/api-docs` in your browser

## 📚 API Endpoints

### Authentication (`/user`)

- `POST /user/register` - Create new user
- `POST /user/login` - Login user
- `POST /user/refresh-token` - Refresh access token
- `POST /user/logout` - Logout user
- `POST /user/forgot-password` - Request password reset
- `PATCH /user/reset-password/:token` - Reset password

### Products

- `GET /products` - List all products (with search, filter, sort)
- `GET /products/:id` - Get product details
- `GET /my-products` - Get user's products (auth required)
- `POST /products` - Create product (auth required, admin/seller)
- `PUT /products/:id` - Update product (auth required)
- `DELETE /products/:id` - Delete product (auth required)

### Shopping Cart (`/cart`)

- `POST /cart` - Add item to cart
- `GET /cart` - View cart items
- `DELETE /cart/:productId` - Remove item from cart

### Orders (`/orders`)

- `POST /orders` - Create new order
- `GET /orders` - Get user's orders

## 🧪 Testing

Run automated tests:

```bash
npm test                  # Run tests
npm run test:coverage     # Generate coverage report
```

## 📁 Project Structure

```
E-commerce_API/
├── src/                   # TypeScript source files
│   ├── app.ts             # Express app configuration
│   ├── server.ts          # Server entry point
│   ├── config/            # Configuration files
│   │   ├── swagger.ts     # Swagger/OpenAPI setup
│   │   ├── db.ts          # MongoDB connection
│   │   └── i18n.ts        # i18next configuration
│   ├── controllers/       # Request handlers
│   │   ├── userController.ts
│   │   ├── productController.ts
│   │   ├── cartController.ts
│   │   └── orderController.ts
│   ├── services/          # Business logic
│   │   ├── userServices.ts
│   │   ├── productServices.ts
│   │   ├── cartServices.ts
│   │   └── orderServices.ts
│   ├── models/            # Mongoose schemas & interfaces
│   │   ├── user.ts
│   │   ├── product.ts
│   │   └── order.ts
│   ├── routes/            # API routes
│   │   ├── userRoutes.ts
│   │   ├── productRoutes.ts
│   │   ├── cartRoutes.ts
│   │   └── orderRoutes.ts
│   ├── middlewares/       # Express middlewares
│   │   ├── auth.ts        # JWT authentication
│   │   ├── roleAuth.ts    # Role-based authorization
│   │   ├── validationResult.ts
│   │   ├── multer.ts      # File upload
│   │   └── form-data-parse.ts
│   ├── utils/             # Utility functions
│   │   ├── AppError.ts    # Custom error class
│   │   ├── clearImage.ts  # Image cleanup
│   │   ├── helpers.ts     # Type assertion helpers
│   │   └── logger.ts      # Winston logger
│   ├── types/             # Shared TypeScript types
│   │   └── index.ts
│   └── tests/             # Test files
│       ├── auth.test.ts
│       ├── product.test.ts
│       └── setup.ts
├── dist/                  # Compiled JavaScript output (generated)
├── images/                # Uploaded product images
├── locales/               # i18n translation files
├── tsconfig.json          # TypeScript configuration
├── package.json
└── .env                   # Environment variables (gitignored)
```

## 🔐 Authentication Flow

1. **Register** → Create account with email & password
2. **Login** → Get access token (15 min) + refresh token (7 days)
3. **Access Protected Routes** → Include `Authorization: Bearer <access_token>`
4. **Token Expired** → Use refresh token to get new access token
5. **Logout** → Invalidate refresh token

## 🎯 Key Highlights for Interviewers

✅ **TypeScript** - Full type safety with interfaces for models, request types, and global Express augmentation  
✅ **RESTful API Design** - Proper HTTP methods, status codes, resource naming  
✅ **Clean Architecture** - MVC pattern with separated services layer  
✅ **Security Best Practices** - JWT, bcrypt, CORS, rate limiting, input validation  
✅ **Database Optimization** - MongoDB indexing, soft deletes  
✅ **Error Handling** - Centralized error handler with custom errors  
✅ **Testing** - Jest test suites for critical endpoints  
✅ **API Documentation** - Interactive Swagger/OpenAPI docs  
✅ **Code Quality** - Consistent style, clear naming, proper async/await  
✅ **Scalability** - Services layer allows easy business logic expansion

## 🐛 Known Issues & Future Improvements

- [ ] Add email verification for new accounts
- [ ] Implement product reviews & ratings
- [ ] Add admin dashboard endpoints
- [ ] Implement payment gateway integration
- [ ] Add WebSocket support for real-time notifications
- [ ] Increase test coverage to 80%+
- [ ] Add API rate limiting per user (not just IP)
- [ ] Implement caching with Redis

## 📝 Development Notes

- All file uploads go to `/images` directory
- Images are automatically deleted on error
- Passwords are hashed before saving to database
- Refresh tokens are hashed before storage for security
- Use Swagger UI for endpoint testing: `/api-docs`

## 🤝 Contributing

This is a portfolio project for junior backend developer role applications.

## 📄 License

ISC

## 👤 Author

**Omar Naguib**

- GitHub: https://github.com/OMR999

---

**Built with ❤️ for learning and job preparation**
