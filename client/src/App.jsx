import { Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Movies from "./pages/Movies.jsx";
import MovieDetail from "./pages/MovieDetail.jsx";
import Watchlist from "./pages/Watchlist.jsx";

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/movies" className="brand">
          🎬 MovieWatchlist
        </NavLink>
        <nav>
          {user ? (
            <>
              <NavLink to="/movies">Movies</NavLink>
              <NavLink to="/watchlist">My watchlist</NavLink>
              <span className="user-email" title={user.email}>
                {user.email}
              </span>
              <button className="ghost small" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <NavLink to="/register">Create account</NavLink>
            </>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={user ? "/movies" : "/login"} replace />}
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/movies" replace /> : <Login />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/movies" replace /> : <Register />}
          />
          <Route
            path="/movies"
            element={
              <RequireAuth>
                <Movies />
              </RequireAuth>
            }
          />
          <Route
            path="/movies/:id"
            element={
              <RequireAuth>
                <MovieDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/watchlist"
            element={
              <RequireAuth>
                <Watchlist />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
