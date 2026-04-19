// MovieDetail — Full movie info page
// Demonstrates: useEffect, useRef, conditional rendering, component composition
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMovieDetails, getPosterUrl, getBackdropUrl, getGenreName } from '../services/tmdb';
import { addToWatchlist, isInWatchlist } from '../services/firestore';
import { useAuth } from '../context/AuthContext';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [adding, setAdding] = useState(false);

  // useRef for scroll-to-top
  const topRef = useRef(null);

  // Scroll to top when movie ID changes
  useEffect(() => {
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [id]);

  // Fetch movie details
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    async function loadMovie() {
      try {
        const data = await fetchMovieDetails(id);
        if (!cancelled) {
          setMovie(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMovie();
    return () => { cancelled = true; };
  }, [id]);

  // Check if movie is in watchlist
  useEffect(() => {
    if (user && id) {
      isInWatchlist(user.uid, Number(id))
        .then(setInWatchlist)
        .catch(console.error);
    }
  }, [user, id]);

  // Add to watchlist
  const handleAdd = useCallback(async () => {
    if (!user || !movie || inWatchlist) return;
    setAdding(true);
    try {
      await addToWatchlist(user.uid, {
        tmdbId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        releaseDate: movie.release_date,
        rating: movie.vote_average,
        genreIds: movie.genres ? movie.genres.map((g) => g.id) : [],
        overview: movie.overview,
      });
      setInWatchlist(true);
    } catch (err) {
      console.error('Failed to add:', err);
      alert('Failed to add. Check Firebase config.');
    } finally {
      setAdding(false);
    }
  }, [user, movie, inWatchlist]);

  // Find trailer
  const trailer = movie?.videos?.results?.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube'
  );

  // Similar movies
  const similarMovies = movie?.similar?.results?.slice(0, 8) || [];

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner text="Loading movie details..." />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="page-container">
        <EmptyState
          icon="😕"
          title="Movie not found"
          description={error || 'We couldn\'t find this movie.'}
          action={
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              Back to Home
            </button>
          }
        />
      </div>
    );
  }

  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  const posterUrl = getPosterUrl(movie.poster_path);
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

  return (
    <div className="page-container movie-detail" ref={topRef}>
      {/* Back button */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Backdrop */}
      {backdropUrl && (
        <div className="movie-detail-backdrop">
          <img src={backdropUrl} alt={movie.title} />
          <div className="movie-detail-backdrop-overlay"></div>
        </div>
      )}

      {/* Content */}
      <div className="movie-detail-content">
        {/* Poster */}
        <div className="movie-detail-poster">
          {posterUrl ? (
            <img src={posterUrl} alt={movie.title} />
          ) : (
            <div style={{
              width: '100%', aspectRatio: '2/3', background: 'var(--bg-elevated)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem'
            }}>
              🎬
            </div>
          )}
        </div>

        {/* Info */}
        <div className="movie-detail-info">
          <h1 className="movie-detail-title">{movie.title}</h1>

          {movie.tagline && (
            <p className="movie-detail-tagline">"{movie.tagline}"</p>
          )}

          <div className="movie-detail-stats">
            <div className="movie-detail-stat">
              <span className="stat-icon">⭐</span>
              <strong>{rating}</strong> / 10
            </div>
            <div className="movie-detail-stat">
              <span className="stat-icon">📅</span>
              {year}
            </div>
            <div className="movie-detail-stat">
              <span className="stat-icon">⏱️</span>
              {runtime}
            </div>
            {movie.vote_count && (
              <div className="movie-detail-stat">
                <span className="stat-icon">👥</span>
                {movie.vote_count.toLocaleString()} votes
              </div>
            )}
          </div>

          {/* Genres */}
          {movie.genres && movie.genres.length > 0 && (
            <div className="genre-tags" style={{ marginBottom: '20px' }}>
              {movie.genres.map((g) => (
                <span key={g.id} className="genre-tag active" style={{ cursor: 'default' }}>
                  {g.name}
                </span>
              ))}
            </div>
          )}

          {/* Overview */}
          <div className="movie-detail-overview">
            <h3>Overview</h3>
            <p>{movie.overview || 'No overview available.'}</p>
          </div>

          {/* Actions */}
          <div className="movie-detail-actions">
            {inWatchlist ? (
              <button className="btn btn-secondary" disabled>
                ✓ In Your Watchlist
              </button>
            ) : (
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAdd}
                disabled={adding}
              >
                {adding ? 'Adding...' : '+ Add to Watchlist'}
              </button>
            )}

            {trailer && (
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-lg"
              >
                ▶ Watch Trailer
              </a>
            )}
          </div>

          {/* Cast */}
          {movie.credits?.cast && movie.credits.cast.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ marginBottom: '8px', fontSize: '1.1rem', fontWeight: 700 }}>Top Cast</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {movie.credits.cast.slice(0, 8).map((c) => c.name).join(', ')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Similar Movies */}
      {similarMovies.length > 0 && (
        <div className="dashboard-section" style={{ marginTop: '48px' }}>
          <div className="section-header">
            <h2 className="section-title">Similar Movies</h2>
          </div>
          <div className="similar-movies-scroll">
            {similarMovies.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieDetail;
