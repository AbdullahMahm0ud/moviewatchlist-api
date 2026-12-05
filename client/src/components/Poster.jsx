export default function Poster({ movie }) {
  if (movie?.posterUrl) {
    return (
      <img
        className="poster"
        src={movie.posterUrl}
        alt={`${movie.title ?? "Movie"} poster`}
        loading="lazy"
      />
    );
  }

  return (
    <div className="poster poster-fallback" aria-hidden="true">
      {(movie?.title ?? "??").slice(0, 2).toUpperCase()}
    </div>
  );
}
