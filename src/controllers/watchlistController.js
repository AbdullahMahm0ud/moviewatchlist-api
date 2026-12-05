import { db } from "../config/db.js";

const WATCHLIST_STATUSES = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];

const getWatchlist = async (req, res) => {
  const userId = req.user.id;

  const watchlist = await db.orm.public.WatchlistItem.where({ userId })
    .include("movie", (movie) =>
      movie.select("id", "title", "releaseYear", "posterUrl"),
    )
    .orderBy((item) => item.createdAt.desc())
    .all();

  res.status(200).json({
    status: "Success",
    count: watchlist.length,
    data: { watchlist },
  });
};

const addToWatchlist = async (req, res) => {
  const userId = req.user.id;

  const { movieId, status, rating, notes } = req.body;

  if (!movieId) {
    return res.status(400).json({ error: "movieId is required" });
  }

  if (status && !WATCHLIST_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status must be one of: ${WATCHLIST_STATUSES.join(", ")}`,
    });
  }

  try {
    //Verify movie exists
    const movie = await db.orm.public.Movie.where({ id: movieId }).first();

    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    //Check if it is already in the watchlist
    const existingInWatchlist = await db.orm.public.WatchlistItem.where({
      userId,
      movieId,
    }).first();

    if (existingInWatchlist) {
      return res
        .status(400)
        .json({ error: "Movie is already in the watchlist" });
    }

    const watchlistItem = await db.orm.public.WatchlistItem.create({
      userId,
      movieId,
      status: status || "PLANNED",
      rating: rating ?? null,
      notes: notes ?? null,
    });

    res.status(201).json({
      status: "Success",
      data: {
        watchlistItem,
      },
    });
  } catch (error) {
    console.error("Add to watchlist error:", error.message);
    res.status(500).json({ error: "Could not add movie to the watchlist" });
  }
};

const updateWatchlistItem = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { status, rating, notes } = req.body;

  if (status !== undefined && !WATCHLIST_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status must be one of: ${WATCHLIST_STATUSES.join(", ")}`,
    });
  }

  if (rating !== undefined && rating !== null && !Number.isInteger(rating)) {
    return res.status(400).json({ error: "rating must be an integer" });
  }

  const changes = {};
  if (status !== undefined) changes.status = status;
  if (rating !== undefined) changes.rating = rating;
  if (notes !== undefined) changes.notes = notes;

  if (Object.keys(changes).length === 0) {
    return res
      .status(400)
      .json({ error: "Provide at least one of: status, rating, notes" });
  }

  try {
    //where includes userId so a user can only update their own items
    const existing = await db.orm.public.WatchlistItem.where({ id, userId }).first();

    if (!existing) {
      return res.status(404).json({ error: "Watchlist item not found" });
    }

    const watchlistItem = await db.orm.public.WatchlistItem.where({
      id,
      userId,
    }).update(changes);

    res.status(200).json({
      status: "Success",
      data: {
        watchlistItem,
      },
    });
  } catch (error) {
    console.error("Update watchlist error:", error.message);
    res.status(500).json({ error: "Could not update the watchlist item" });
  }
};

const removeFromWatchlist = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    const existing = await db.orm.public.WatchlistItem.where({ id, userId }).first();

    if (!existing) {
      return res.status(404).json({ error: "Watchlist item not found" });
    }

    await db.orm.public.WatchlistItem.where({ id, userId }).delete();

    res.status(200).json({
      status: "Success",
      message: "Movie removed from the watchlist",
    });
  } catch (error) {
    console.error("Remove from watchlist error:", error.message);
    res.status(500).json({ error: "Could not remove the movie from the watchlist" });
  }
};

export {
  getWatchlist,
  addToWatchlist,
  updateWatchlistItem,
  removeFromWatchlist,
};
