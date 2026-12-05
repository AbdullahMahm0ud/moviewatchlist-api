import express from "express";
import cors from "cors";
import { config } from "dotenv";
import { connectDB, disconnectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

import movieRoutes from "./routes/MovieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";

config();

// Fail fast if a deploy is missing configuration instead of 500-ing on first request
const REQUIRED_ENV = ["DATABASE_URL", "JWT_SECRET"];
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missingEnv.length) {
  console.error(`Missing required environment variables: ${missingEnv.join(", ")}`);
  process.exit(1);
}

connectDB();

const app = express();

// The frontend is hosted separately (e.g. GitHub Pages), so it needs CORS.
// CORS_ORIGIN is a comma-separated allowlist; the defaults cover local dev.
const allowedOrigins = (process.env.CORS_ORIGIN ??
  "http://localhost:5173,http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Chrome's Private Network Access preflight runs before an HTTPS page (GitHub
// Pages) may call http://localhost, so answer it while the API runs on this PC.
app.use((req, res, next) => {
  if (req.headers["access-control-request-private-network"] === "true") {
    res.setHeader("Access-Control-Allow-Private-Network", "true");
  }
  next();
});

// GitHub Pages origins (https://<user>.github.io) are allowed so the hosted
// frontend can call the API hosted on this PC; set CORS_ORIGIN to pin one.
const isGithubPagesOrigin = (origin) =>
  /^https:\/\/[a-z0-9-]+\.github\.io$/.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed =
        !origin ||
        allowedOrigins.includes(origin) ||
        isGithubPagesOrigin(origin);

      // no error: a rejected origin just gets no CORS header, so the browser
      // blocks it instead of the API answering with a 500
      callback(null, allowed);
    },
    credentials: true,
  }),
);

// Body Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);
app.use("/watchlist", watchlistRoutes);

app.get("/hello", (req, res) => {
  res.json({ message: "Hi!" });
});

// must come after all routes
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5001;
const server = app.listen(PORT, () => {
  console.log(`You are connected to the server!\nRunning on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhanded Rejection: ", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception: ", err);
  await disconnectDB();
  process.exit(1);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
