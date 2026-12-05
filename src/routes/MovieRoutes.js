import express from "express";
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../controllers/movieController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequest, validateParams } from "../middleware/validateRequest.js";
import {
  createMovieSchema,
  updateMovieSchema,
  movieIdSchema,
} from "../validators/movieValidators.js";

const router = express.Router();

// public reads
router.get("/", getMovies);
router.get("/:id", validateParams(movieIdSchema), getMovieById);

// writes need a token
router.post("/", authMiddleware, validateRequest(createMovieSchema), createMovie);
router.put(
  "/:id",
  authMiddleware,
  validateParams(movieIdSchema),
  validateRequest(updateMovieSchema),
  updateMovie,
);
router.delete("/:id", authMiddleware, validateParams(movieIdSchema), deleteMovie);

export default router;
