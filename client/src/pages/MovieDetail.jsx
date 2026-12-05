import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import Poster from "../components/Poster.jsx";

const STATUSES = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];

const emptyEntry = { status: "PLANNED", rating: "", notes: "" };

export default function MovieDetail() {
  const { id } = useParams();
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [entry, setEntry] = useState(emptyEntry);
  const [edit, setEdit] = useState({
    title: "",
    overview: "",
    releaseYear: "",
    genres: "",
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api(`/movies/${id}`);
      const found = res.data.movie;
      setMovie(found);
      setEdit({
        title: found.title,
        overview: found.overview,
        releaseYear: String(found.releaseYear),
        genres: (found.genres ?? []).join(", "),
      });
    } catch (err) {
      if (err.status === 401) clearSession();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const addToWatchlist = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = { movieId: movie.id, status: entry.status };
      if (entry.rating !== "") body.rating = Number(entry.rating);
      if (entry.notes.trim()) body.notes = entry.notes.trim();

      await api("/watchlist", { method: "POST", body });
      setEntry(emptyEntry);
      setNotice("Added to your watchlist.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveMovie = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = {
        title: edit.title,
        overview: edit.overview,
        releaseYear: Number(edit.releaseYear),
        genres: edit.genres
          .split(",")
          .map((genre) => genre.trim())
          .filter(Boolean),
      };

      const res = await api(`/movies/${movie.id}`, { method: "PUT", body });
      setMovie(res.data.movie);
      setNotice("Movie updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removeMovie = async () => {
    if (!window.confirm(`Delete "${movie.title}" from the catalog?`)) return;
    setBusy(true);
    setError("");
    try {
      await api(`/movies/${movie.id}`, { method: "DELETE" });
      navigate("/movies", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (loading) return <p className="muted">Loading movie…</p>;

  if (!movie) {
    return (
      <section className="page">
        <p className="error">{error || "Movie not found"}</p>
        <Link to="/movies">← Back to movies</Link>
      </section>
    );
  }

  const isCreator = movie.createdBy === user?.id;

  return (
    <section className="page">
      <Link to="/movies" className="back-link">
        ← Back to movies
      </Link>

      <div className="detail">
        <Poster movie={movie} />

        <div className="detail-body">
          <h1>{movie.title}</h1>
          <p className="muted">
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
          <p>{movie.overview}</p>

          {error && <p className="error">{error}</p>}
          {notice && <p className="notice">{notice}</p>}

          <form className="panel" onSubmit={addToWatchlist}>
            <h2>Add to watchlist</h2>
            <div className="row">
              <label>
                Status
                <select
                  value={entry.status}
                  onChange={(event) =>
                    setEntry({ ...entry, status: event.target.value })
                  }
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Rating (1–10)
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={entry.rating}
                  onChange={(event) =>
                    setEntry({ ...entry, rating: event.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Notes
              <textarea
                rows={2}
                value={entry.notes}
                onChange={(event) =>
                  setEntry({ ...entry, notes: event.target.value })
                }
              />
            </label>
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : "Add to watchlist"}
            </button>
          </form>

          {isCreator && (
            <form className="panel" onSubmit={saveMovie}>
              <h2>Edit this movie</h2>
              <label>
                Title
                <input
                  value={edit.title}
                  onChange={(event) =>
                    setEdit({ ...edit, title: event.target.value })
                  }
                  required
                />
              </label>
              <label>
                Overview
                <textarea
                  rows={3}
                  value={edit.overview}
                  onChange={(event) =>
                    setEdit({ ...edit, overview: event.target.value })
                  }
                  required
                />
              </label>
              <div className="row">
                <label>
                  Release year
                  <input
                    type="number"
                    min={1888}
                    value={edit.releaseYear}
                    onChange={(event) =>
                      setEdit({ ...edit, releaseYear: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Genres (comma separated)
                  <input
                    value={edit.genres}
                    onChange={(event) =>
                      setEdit({ ...edit, genres: event.target.value })
                    }
                  />
                </label>
              </div>
              <div className="card-actions">
                <button className="primary" disabled={busy}>
                  {busy ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={removeMovie}
                  disabled={busy}
                >
                  Delete movie
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
