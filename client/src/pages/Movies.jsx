import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import Poster from "../components/Poster.jsx";

const emptyForm = {
  title: "",
  overview: "",
  releaseYear: "",
  genres: "",
  runtime: "",
  posterUrl: "",
};

export default function Movies() {
  const { user, clearSession } = useAuth();

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [addingId, setAddingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api("/movies");
      setMovies(res.data.movies);
    } catch (err) {
      if (err.status === 401) clearSession();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // load is recreated on every render; it only depends on the token in storage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return movies;

    return movies.filter(
      (movie) =>
        movie.title.toLowerCase().includes(query) ||
        String(movie.releaseYear).includes(query) ||
        (movie.genres ?? []).some((genre) =>
          genre.toLowerCase().includes(query),
        ),
    );
  }, [movies, search]);

  const addToWatchlist = async (movieId) => {
    setAddingId(movieId);
    setError("");
    setNotice("");
    try {
      await api("/watchlist", { method: "POST", body: { movieId } });
      setNotice("Added to your watchlist — open My watchlist to rate it.");
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingId(null);
    }
  };

  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const createMovie = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = {
        title: form.title,
        overview: form.overview,
        releaseYear: Number(form.releaseYear),
        genres: form.genres
          .split(",")
          .map((genre) => genre.trim())
          .filter(Boolean),
      };
      if (form.runtime.trim()) body.runtime = Number(form.runtime);
      if (form.posterUrl.trim()) body.posterUrl = form.posterUrl.trim();

      await api("/movies", { method: "POST", body });
      setForm(emptyForm);
      setShowForm(false);
      setNotice("Movie added to the catalog.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Movies</h1>
          <p className="muted">
            {movies.length} title{movies.length === 1 ? "" : "s"} in the catalog
          </p>
        </div>
        <button
          className="primary"
          onClick={() => setShowForm((open) => !open)}
        >
          {showForm ? "Close form" : "Add movie"}
        </button>
      </div>

      <input
        className="search"
        type="search"
        placeholder="Search by title, year or genre"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      {showForm && (
        <form className="panel" onSubmit={createMovie}>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={change}
              maxLength={200}
              required
            />
          </label>
          <label>
            Overview
            <textarea
              name="overview"
              value={form.overview}
              onChange={change}
              rows={3}
              required
            />
          </label>
          <div className="row">
            <label>
              Release year
              <input
                name="releaseYear"
                type="number"
                min={1888}
                value={form.releaseYear}
                onChange={change}
                required
              />
            </label>
            <label>
              Runtime (minutes)
              <input
                name="runtime"
                type="number"
                min={1}
                value={form.runtime}
                onChange={change}
              />
            </label>
          </div>
          <label>
            Genres (comma separated)
            <input
              name="genres"
              value={form.genres}
              onChange={change}
              placeholder="Sci-Fi, Thriller"
            />
          </label>
          <label>
            Poster URL
            <input
              name="posterUrl"
              type="url"
              value={form.posterUrl}
              onChange={change}
              placeholder="https://…"
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save movie"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading movies…</p>
      ) : visible.length === 0 ? (
        <p className="muted">
          {movies.length === 0
            ? "No movies yet — add the first one."
            : "No movies match that search."}
        </p>
      ) : (
        <div className="movie-grid">
          {visible.map((movie) => (
            <article className="movie-card" key={movie.id}>
              <Link to={`/movies/${movie.id}`} className="movie-link">
                <Poster movie={movie} />
                <h3>{movie.title}</h3>
                <p className="muted small">
                  {movie.releaseYear}
                  {movie.runtime ? ` · ${movie.runtime} min` : ""}
                </p>
                {(movie.genres ?? []).length > 0 && (
                  <p className="chips">
                    {movie.genres.map((genre) => (
                      <span className="chip" key={genre}>
                        {genre}
                      </span>
                    ))}
                  </p>
                )}
              </Link>

              <div className="card-actions">
                <button
                  className="primary small"
                  onClick={() => addToWatchlist(movie.id)}
                  disabled={addingId === movie.id}
                >
                  {addingId === movie.id ? "Adding…" : "Add to watchlist"}
                </button>
                {movie.createdBy === user?.id && (
                  <span className="badge">yours</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
