import { z } from "zod";

const WATCHLIST_STATUSES = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];

const status = z.enum(WATCHLIST_STATUSES, {
  error: () => ({
    message: "Status must be one of: PLANNED, WATCHING, COMPLETED or DROPPED",
  }),
});

const rating = z.coerce
  .number()
  .int("Rating must be an integer")
  .min(1, "Rating must be between 1 and 10")
  .max(10, "Rating must be between 1 and 10");

const addToWatchlistSchema = z.object({
  movieId: z.string().uuid("movieId must be a valid UUID"),
  status: status.optional(),
  rating: rating.optional(),
  notes: z.string().optional(),
});

// full PUT: same fields, everything optional, but at least one must be present.
// null is allowed on rating/notes so a client can clear those columns.
const updateWatchlistSchema = z
  .object({
    status: status.optional(),
    rating: z.union([rating, z.null()]).optional(),
    notes: z.string().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one of: status, rating, notes",
  });

const watchlistIdSchema = z.object({
  id: z.string().uuid("Watchlist id must be a valid UUID"),
});

export { addToWatchlistSchema, updateWatchlistSchema, watchlistIdSchema };
