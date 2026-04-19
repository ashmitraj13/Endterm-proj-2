// Watchlist Page — User's saved movies with CRUD operations
// Demonstrates: useState, useEffect, useMemo, conditional rendering, CRUD
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getWatchlist, updateWatchlistItem, deleteWatchlistItem } from '../services/firestore';
import { getPosterUrl, getGenreName } from '../services/tmdb';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StarRating from '../components/StarRating';
import { Link } from 'react-router-dom';

function Watchlist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'to-watch', 'watched'
  const [reviewModal, setReviewModal] = useState(null); // item being reviewed
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(0);

  // Fetch watchlist on mount
  useEffect(() => {
    if (user) {
      fetchItems();
    }
  }, [user]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getWatchlist(user.uid);
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch watchlist:', err);
    } finally {
      setLoading(false);
    }
  };

  // useMemo — Filter items by tab
  const filteredItems = useMemo(() => {
    if (activeTab === 'all') return items;
    return items.filter((item) => item.status === activeTab);
  }, [items, activeTab]);

  // useMemo — Count watched and to-watch
  const counts = useMemo(() => {
    const watched = items.filter((i) => i.status === 'watched').length;
    const toWatch = items.filter((i) => i.status === 'to-watch').length;
    return { all: items.length, watched, toWatch };
  }, [items]);

  // Mark as watched
  const handleMarkWatched = useCallback(async (item) => {
    try {
      await updateWatchlistItem(item.id, { status: 'watched' });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: 'watched' } : i))
      );
    } catch (err) {
      console.error('Failed to update:', err);
    }
  }, []);

  // Delete item
  const handleDelete = useCallback(async (itemId) => {
    if (!window.confirm('Remove this movie from your watchlist?')) return;
    try {
      await deleteWatchlistItem(itemId);
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  }, []);

  // Open review modal
  const openReviewModal = (item) => {
    setReviewModal(item);
    setReviewText(item.review || '');
    setReviewRating(item.userRating || 0);
  };

  // Save review
  const saveReview = async () => {
    if (!reviewModal) return;
    try {
      await updateWatchlistItem(reviewModal.id, {
        review: reviewText,
        userRating: reviewRating,
        status: 'watched',
      });
      setItems((prev) =>
        prev.map((i) =>
          i.id === reviewModal.id
            ? { ...i, review: reviewText, userRating: reviewRating, status: 'watched' }
            : i
        )
      );
      setReviewModal(null);
    } catch (err) {
      console.error('Failed to save review:', err);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner text="Loading your watchlist..." />
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="dashboard-header animate-fade-in">
        <h1 className="dashboard-welcome">My Watchlist</h1>
        <p className="dashboard-subtitle">
          Track your movies, rate them, and write reviews
        </p>
      </div>

      {/* Tabs */}
      <div className="watchlist-tabs animate-fade-in">
        <button
          className={`watchlist-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All <span className="tab-count">{counts.all}</span>
        </button>
        <button
          className={`watchlist-tab ${activeTab === 'to-watch' ? 'active' : ''}`}
          onClick={() => setActiveTab('to-watch')}
        >
          To Watch <span className="tab-count">{counts.toWatch}</span>
        </button>
        <button
          className={`watchlist-tab ${activeTab === 'watched' ? 'active' : ''}`}
          onClick={() => setActiveTab('watched')}
        >
          Watched <span className="tab-count">{counts.watched}</span>
        </button>
      </div>

      {/* Watchlist Items */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={activeTab === 'watched' ? '🎉' : '📋'}
          title={
            activeTab === 'all'
              ? 'Your watchlist is empty'
              : activeTab === 'to-watch'
              ? 'Nothing to watch yet'
              : 'No watched movies yet'
          }
          description="Discover movies and add them to your watchlist to get started!"
          action={
            <Link to="/" className="btn btn-primary">
              Discover Movies
            </Link>
          }
        />
      ) : (
        <div className="watchlist-list">
          {filteredItems.map((item) => (
            <div key={item.id} className="watchlist-item">
              {/* Poster */}
              {item.posterPath ? (
                <img
                  className="watchlist-item-poster"
                  src={getPosterUrl(item.posterPath, 'w185')}
                  alt={item.title}
                  loading="lazy"
                />
              ) : (
                <div className="watchlist-item-poster" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--bg-elevated)', fontSize: '2rem'
                }}>
                  🎬
                </div>
              )}

              {/* Info */}
              <div className="watchlist-item-info">
                <Link to={`/movie/${item.tmdbId}`}>
                  <h3 className="watchlist-item-title">{item.title}</h3>
                </Link>

                <div className="watchlist-item-meta">
                  {item.releaseDate && (
                    <span>{new Date(item.releaseDate).getFullYear()}</span>
                  )}
                  {item.tmdbRating > 0 && (
                    <span>⭐ {item.tmdbRating.toFixed(1)}</span>
                  )}
                  {item.genreIds && item.genreIds.slice(0, 2).map((gid) => (
                    <span key={gid}>{getGenreName(gid)}</span>
                  ))}
                </div>

                <div className={`watchlist-item-status ${item.status === 'watched' ? 'status-watched' : 'status-to-watch'}`}>
                  {item.status === 'watched' ? '✓ Watched' : '👁 To Watch'}
                </div>

                {/* User rating */}
                {item.userRating > 0 && (
                  <StarRating rating={item.userRating} readOnly size="sm" />
                )}

                {/* Review snippet */}
                {item.review && (
                  <div className="watchlist-item-review">"{item.review}"</div>
                )}
              </div>

              {/* Actions */}
              <div className="watchlist-item-actions">
                {item.status === 'to-watch' && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleMarkWatched(item)}
                  >
                    ✓ Watched
                  </button>
                )}
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => openReviewModal(item)}
                >
                  {item.review ? '✏️ Edit' : '⭐ Rate'}
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(item.id)}
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="modal-overlay" onClick={() => setReviewModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">
              Rate & Review — {reviewModal.title}
            </h3>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label">Your Rating</label>
              <StarRating rating={reviewRating} onRate={setReviewRating} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="review-text">Review (optional)</label>
              <textarea
                id="review-text"
                className="review-textarea"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="What did you think about this movie?"
              />
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setReviewModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={saveReview}
              >
                Save Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Watchlist;
