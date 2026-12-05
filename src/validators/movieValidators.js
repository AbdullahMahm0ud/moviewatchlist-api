import { z } from "zod";

const CURRENT_YEAR = new Date().getFullYear();

const movieFields = {
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
  overview: z.string().trim().min(1, "Overview is required"),
  releaseYear: z.coerce
    .number()
    .int("releaseYear must be an integer")
    .min(1888, "releaseYear must be 1888 or later")
    .max(CURRENT_YEAR + 5, `releaseYear must be ${CURRENT_YEAR + 5} or earlier`),
  // no .default() here: a default would make an empty PUT body look like a
  // valid update ({ genres: [] }). The create controller applies [] instead.
  genres: z.array(z.string().trim().min(1)),
  runtime: z.coerce.number().int().positive("runtime must be a positive number").optional(),
  posterUrl: z.string().url("posterUrl must be a valid URL").optional(),
};

// the default belongs to create only: on update it would make an empty body
// look like a valid change
const createMovieSchema = z.object({
  ...movieFields,
  genres: movieFields.genres.default([]),
});

const updateMovieSchema = z
  .object(movieFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const movieIdSchema = z.object({
  id: z.string().uuid("Movie id must be a valid UUID"),
});

export { createMovieSchema, updateMovieSchema, movieIdSchema };
