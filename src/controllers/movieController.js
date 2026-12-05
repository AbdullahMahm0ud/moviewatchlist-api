import { db } from "../config/db.js";

const UPDATABLE_FIELDS = [
  "title",
  "overview",
  "releaseYear",
  "genres",
  "runtime",
  "posterUrl",
];

const getMovies = async (req, res) => {
  const movies = await db.orm.public.Movie.orderBy((m) =>
    m.createdAt.desc(),
  ).all();

  res.status(200).json({
    status: "Success",
    count: movies.length,
    data: { movies },
  });
};

const getMovieById = async (req, res) => {
  const movie = await db.orm.public.Movie.where({ id: req.params.id }).first();

  if (!movie) {
    return res.status(404).json({ error: "Movie not found" });
  }

  res.status(200).json({ status: "Success", data: { movie } });
};

const createMovie = async (req, res) => {
  const { title, overview, releaseYear, genres, runtime, posterUrl } = req.body;

  const movie = await db.orm.public.Movie.create({
    title,
    overview,
    releaseYear,
    genres: genres ?? [],
    runtime: runtime ?? null,
    posterUrl: posterUrl ?? null,
    createdBy: req.user.id,
  });

  res.status(201).json({ status: "Success", data: { movie } });
};

const updateMovie = async (req, res) => {
  const { id } = req.params;

  const existing = await db.orm.public.Movie.where({ id }).first();

  if (!existing) {
    return res.status(404).json({ error: "Movie not found" });
  }

  // only the creator may edit a movie
  if (existing.createdBy !== req.user.id) {
    return res
      .status(403)
      .json({ error: "You can only update movies you created" });
  }

  const changes = {};
  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) changes[field] = req.body[field];
  }

  const movie = await db.orm.public.Movie.where({ id }).update(changes);

  res.status(200).json({ status: "Success", data: { movie } });
};

const deleteMovie = async (req, res) => {
  const { id } = req.params;

  const existing = await db.orm.public.Movie.where({ id }).first();

  if (!existing) {
    return res.status(404).json({ error: "Movie not found" });
  }

  if (existing.createdBy !== req.user.id) {
    return res
      .status(403)
      .json({ error: "You can only delete movies you created" });
  }

  await db.orm.public.Movie.where({ id }).delete();

  res.status(200).json({
    status: "Success",
    message: "Movie deleted",
  });
};

export { getMovies, getMovieById, createMovie, updateMovie, deleteMovie };
