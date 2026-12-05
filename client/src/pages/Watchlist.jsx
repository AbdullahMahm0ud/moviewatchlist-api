import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import Poster from "../components/Poster.jsx";

const STATUSES = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];
const FILTERS = ["ALL", ...STATUSES];

const draftFor = (item) => ({
  status: item.status,
  rating: item.rating ?? "",
  notes: item.notes ?? "",
});

export default function Watchlist() {
  const { clearSession } = useAuth();

  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api("/watchlist");
      setItems(res.data.watchlist);
      setDrafts(
        Object.fromEntries(
          res.data.watchlist.map((item) => [item.id, draftFor(item)]),
        ),
      );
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
  }, []);

  const visible = useMemo(
    () =>
      filter === "ALL"
        ? items
        : items.filter((item) => item.status === filter),
    [items, filter],
  );

  const changeDraft = (id, patch) =>
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));

  const save = async (id) => {
    const draft = drafts[id];
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      const body = {
        status: draft.status,
        rating: draft.rating === "" ? null : Number(draft.rating),
        notes: draft.notes.trim() === "" ? null : draft.notes.trim(),
      };

      const res = await api(`/watchlist/${id}`, { method: "PUT", body });
      const updated = res.data.watchlistItem;
      // keep the movie object that the list fetched, merge the new columns
      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      setNotice(`Saved "${updated.movie?.title ?? "item"}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item) => {
    const title = item.movie?.title ?? "this movie";
    if (!window.confirm(`Remove "${title}" from your watchlist?`)) return;

    setBusyId(item.id);
    setError("");
    setNotice("");
    try {
      await api(`/watchlist/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      setNotice(`Removed "${title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>My watchlist</h1>
          <p className="muted">
            {items.length} item{items.length === 1 ? "" : "s"} saved
          </p>
        </div>
      </div>

      <div className="filters">
        {FILTERS.map((option) => (
          <button
            key={option}
            className={filter === option ? "chip chip-active" : "chip"}
            onClick={() => setFilter(option)}
          >
            {option === "ALL" ? "All" : option}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      {loading ? (
        <p className="muted">Loading watchlist…</p>
      ) : visible.length === 0 ? (
        <p className="muted">
          {items.length === 0
            ? "Your watchlist is empty — add a movie from the catalog."
            : "Nothing with that status yet."}
        </p>
      ) : (
        <div className="watchlist">
          {visible.map((item) => (
            <article className="watchlist-item" key={item.id}>
              <Link
                to={`/movies/${item.movie?.id ?? item.movieId}`}
                className="watchlist-poster"
              >
                <Poster movie={item.movie ?? {}} />
              </Link>

              <div className="watchlist-body">
                <h3>{item.movie?.title ?? "Movie"}</h3>
                <p className="muted small">{item.movie?.releaseYear ?? ""}</p>

                <div className="row">
                  <label>
                    Status
                    <select
                      value={drafts[item.id]?.status ?? item.status}
                      onChange={(event) =>
                        changeDraft(item.id, { status: event.target.value })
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
                      value={drafts[item.id]?.rating ?? ""}
                      onChange={(event) =>
                        changeDraft(item.id, { rating: event.target.value })
                      }
                    />
                  </label>
                </div>

                <label>
                  Notes
                  <textarea
                    rows={2}
                    value={drafts[item.id]?.notes ?? ""}
                    onChange={(event) =>
                      changeDraft(item.id, { notes: event.target.value })
                    }
                  />
                </label>

                <div className="card-actions">
                  <button
                    className="primary small"
                    onClick={() => save(item.id)}
                    disabled={busyId === item.id}
                  >
                    {busyId === item.id ? "Saving…" : "Save"}
                  </button>
                  <button
                    className="ghost small"
                    onClick={() => remove(item)}
                    disabled={busyId === item.id}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
