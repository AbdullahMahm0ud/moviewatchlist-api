import express from "express";
import {
  getWatchlist,
  addToWatchlist,
  updateWatchlistItem,
  removeFromWatchlist,
} from "../controllers/watchlistController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequest, validateParams } from "../middleware/validateRequest.js";
import {
  addToWatchlistSchema,
  updateWatchlistSchema,
  watchlistIdSchema,
} from "../validators/watchlistValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getWatchlist);

router.post("/", validateRequest(addToWatchlistSchema), addToWatchlist);

router.put(
  "/:id",
  validateParams(watchlistIdSchema),
  validateRequest(updateWatchlistSchema),
  updateWatchlistItem,
);

router.delete("/:id", validateParams(watchlistIdSchema), removeFromWatchlist);

export default router;
