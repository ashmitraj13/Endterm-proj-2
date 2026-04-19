// MovieGrid — Grid layout of MovieCards with skeleton loading
// Demonstrates lists & keys, conditional rendering, component composition
import MovieCard from './MovieCard';

function MovieGrid({ movies, loading, onAddToWatchlist, watchlistIds = [] }) {
  // Show skeleton cards while loading
  if (loading) {
    return (
      <div className="movie-grid">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={`skeleton-${i}`} className="skeleton-card skeleton">
            <div className="skeleton-poster skeleton"></div>
            <div className="skeleton-text skeleton"></div>
            <div className="skeleton-text-sm skeleton"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return null;
  }

  return (
    <div className="movie-grid stagger-children">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onAddToWatchlist={onAddToWatchlist}
          isInWatchlist={watchlistIds.includes(movie.id)}
        />
      ))}
    </div>
  );
}

export default MovieGrid;
