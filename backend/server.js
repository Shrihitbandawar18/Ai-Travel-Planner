import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import rateLimit from "express-rate-limit";
import compression from "compression";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorHandler.js";

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ============================================================
// SECURITY MIDDLEWARE
// ============================================================

app.use(helmet());

app.use(mongoSanitize());

app.use(xss());

app.use(compression());

// ============================================================
// CORS
// ============================================================

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",

    credentials: true,
  })
);

// ============================================================
// BODY PARSING
// ============================================================

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(cookieParser());

// ============================================================
// LOGGING
// ============================================================

if (
  process.env.NODE_ENV !== "production"
) {
  app.use(morgan("dev"));
}

// ============================================================
// RATE LIMITING
// ============================================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,

  message: {
    success: false,
    message:
      "Too many requests, please try again later.",
  },
});

// Apply general API rate limiter
app.use("/api", limiter);

// ============================================================
// AUTH RATE LIMITING
// ============================================================

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,

  message: {
    success: false,
    message:
      "Too many auth attempts, please try again later.",
  },
});

app.use(
  "/api/auth/login",
  authLimiter
);

app.use(
  "/api/auth/register",
  authLimiter
);

// ============================================================
// API ROOT
// ============================================================

app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Travel Planner API is running",
  });
});

// ============================================================
// API HEALTH CHECK
// ============================================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message:
      "AI Travel Planner API is running",
  });
});

// ============================================================
// ROUTES
// ============================================================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/trips",
  tripRoutes
);

// ============================================================
// ERROR HANDLING
// ============================================================

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// ============================================================
// START SERVER
// ============================================================

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running in ${
      process.env.NODE_ENV ||
      "development"
    } mode on port ${PORT}`
  );

  console.log(
    `API: http://localhost:${PORT}/api`
  );

  console.log(
    `Health: http://localhost:${PORT}/api/health`
  );
});