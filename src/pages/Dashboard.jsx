// Dashboard — Main discovery page
// Demonstrates: useState, useEffect, useMemo, useCallback, useDebounce, lifting state up
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchTrending, searchMovies, GENRES } from '../services/tmdb';
import { addToWatchlist, getWatchlist } from '../services/firestore';
import { useDebounce } from '../hooks/useDebounce';
import SearchBar from '../components/SearchBar';
import GenreTag from '../components/GenreTag';
import MovieGrid from '../components/MovieGrid';
import EmptyState from '../components/EmptyState';

function Dashboard() {
  const { user } = useAuth();

  // State management
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [sortBy, setSortBy] = useState('popularity');
  const [watchlistTmdbIds, setWatchlistTmdbIds] = useState([]);

  // Debounced search query (500ms delay)
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch user's watchlist IDs to show "In Watchlist" status
  useEffect(() => {
    if (user) {
      getWatchlist(user.uid)
        .then((items) => {
          setWatchlistTmdbIds(items.map((item) => item.tmdbId));
        })
        .catch(console.error);
    }
  }, [user]);

  // Fetch movies — trending or search results
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      try {
        let data;
        if (debouncedSearch.trim()) {
          data = await searchMovies(debouncedSearch);
        } else {
          data = await fetchTrending('week');
        }
        if (!cancelled) {
          setMovies(data.results || []);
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
    };

    fetchData();
    return () => { cancelled = true; };
  }, [debouncedSearch]);

  // useMemo — Filter movies by selected genre
  const filteredMovies = useMemo(() => {
    let result = [...movies];

    // Filter by genre
    if (selectedGenre) {
      result = result.filter(
        (m) => m.genre_ids && m.genre_ids.includes(selectedGenre)
      );
    }

    // Sort
    if (sortBy === 'rating') {
      result.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sortBy === 'release') {
      result.sort((a, b) => {
        const dateA = new Date(a.release_date || 0);
        const dateB = new Date(b.release_date || 0);
        return dateB - dateA;
      });
    }
    // 'popularity' is the default order from API

    return result;
  }, [movies, selectedGenre, sortBy]);

  // useCallback — Handler for genre filter click
  const handleGenreClick = useCallback((genreId) => {
    setSelectedGenre((prev) => (prev === genreId ? null : genreId));
  }, []);

  // useCallback — Handler for adding movie to watchlist
  const handleAddToWatchlist = useCallback(async (movie) => {
    if (!user) return;

    try {
      await addToWatchlist(user.uid, {
        tmdbId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        releaseDate: movie.release_date,
        rating: movie.vote_average,
        genreIds: movie.genre_ids,
        overview: movie.overview,
      });
      // Update local state to reflect the change
      setWatchlistTmdbIds((prev) => [...prev, movie.id]);
    } catch (err) {
      console.error('Failed to add to watchlist:', err);
      alert('Failed to add movie. Make sure Firebase is configured.');
    }
  }, [user]);

  // Determine page title
  const pageTitle = debouncedSearch.trim()
    ? `Search: "${debouncedSearch}"`
    : '🔥 Trending This Week';

  return (
    <div className="page-container">
      {/* Header */}
      <div className="dashboard-header animate-fade-in">
        <h1 className="dashboard-welcome">
          Discover Movies
        </h1>
        <p className="dashboard-subtitle">
          Explore trending films, search for favorites, and build your watchlist
        </p>
      </div>

      {/* Controls — Search, Genre Filter, Sort */}
      <div className="dashboard-controls animate-fade-in">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search movies by title..."
        />

        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          id="sort-select"
        >
          <option value="popularity">Sort: Popularity</option>
          <option value="rating">Sort: Rating</option>
          <option value="release">Sort: Newest</option>
        </select>
      </div>

      {/* Genre Filters */}
      <div className="genre-tags" style={{ marginBottom: '24px' }}>
        {GENRES.slice(0, 12).map((genre) => (
          <GenreTag
            key={genre.id}
            genre={genre}
            isActive={selectedGenre === genre.id}
            onClick={handleGenreClick}
          />
        ))}
      </div>

      {/* Movies Section */}
      <div className="dashboard-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">{pageTitle}</h2>
            {!loading && (
              <p className="section-subtitle">
                {filteredMovies.length} movie{filteredMovies.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <EmptyState
            icon="⚠️"
            title="Something went wrong"
            description={error}
            action={
              <button className="btn btn-primary" onClick={() => window.location.reload()}>
                Try Again
              </button>
            }
          />
        )}

        {/* Movie Grid */}
        {!error && (
          <MovieGrid
            movies={filteredMovies}
            loading={loading}
            onAddToWatchlist={handleAddToWatchlist}
            watchlistIds={watchlistTmdbIds}
          />
        )}

        {/* Empty search results */}
        {!error && !loading && filteredMovies.length === 0 && (
          <EmptyState
            icon="🔍"
            title="No movies found"
            description={
              selectedGenre
                ? 'Try removing the genre filter or searching with different keywords.'
                : 'Try searching with different keywords.'
            }
          />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
