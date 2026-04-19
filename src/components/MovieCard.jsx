// MovieCard — Displays a movie poster with info and actions
// Demonstrates props, conditional rendering, event handling
import { useNavigate } from 'react-router-dom';
import { getPosterUrl, getGenreName } from '../services/tmdb';

function MovieCard({ movie, onAddToWatchlist, isInWatchlist = false }) {
  const navigate = useNavigate();

  const posterUrl = getPosterUrl(movie.poster_path, 'w342');
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : '—';

  // Navigate to movie detail page
  const handleCardClick = () => {
    navigate(`/movie/${movie.id}`);
  };

  // Add to watchlist (stop propagation to prevent navigation)
  const handleAddClick = (e) => {
    e.stopPropagation();
    if (onAddToWatchlist && !isInWatchlist) {
      onAddToWatchlist(movie);
    }
  };

  return (
    <div className="movie-card" onClick={handleCardClick} role="button" tabIndex={0}>
      {/* Poster */}
      {posterUrl ? (
        <img
          className="movie-card-poster"
          src={posterUrl}
          alt={movie.title}
          loading="lazy"
        />
      ) : (
        <div className="movie-card-poster-placeholder">🎬</div>
      )}

      {/* Body */}
      <div className="movie-card-body">
        <h3 className="movie-card-title">{movie.title}</h3>

        <div className="movie-card-meta">
          <span className="movie-card-rating">⭐ {rating}</span>
          <span>•</span>
          <span>{year}</span>
        </div>

        {/* Genre tags (first 2) */}
        {movie.genre_ids && movie.genre_ids.length > 0 && (
          <div className="movie-card-meta">
            {movie.genre_ids.slice(0, 2).map((gid) => (
              <span key={gid} style={{ fontSize: '0.75rem' }}>
                {getGenreName(gid)}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="movie-card-actions">
          {isInWatchlist ? (
            <button className="movie-card-btn movie-card-btn-added" disabled>
              ✓ In Watchlist
            </button>
          ) : (
            <button
              className="movie-card-btn movie-card-btn-add"
              onClick={handleAddClick}
            >
              + Watchlist
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default MovieCard;
