// Analytics Page — Viewing statistics and insights
// Demonstrates: useMemo for computed stats, conditional rendering
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getWatchlist } from '../services/firestore';
import { getGenreName } from '../services/tmdb';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Link } from 'react-router-dom';

function Analytics() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch watchlist data
  useEffect(() => {
    if (user) {
      getWatchlist(user.uid)
        .then(setItems)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  // useMemo — Compute analytics from watchlist data
  const stats = useMemo(() => {
    const total = items.length;
    const watched = items.filter((i) => i.status === 'watched').length;
    const toWatch = items.filter((i) => i.status === 'to-watch').length;

    // Average user rating
    const ratedItems = items.filter((i) => i.userRating > 0);
    const avgRating =
      ratedItems.length > 0
        ? (ratedItems.reduce((sum, i) => sum + i.userRating, 0) / ratedItems.length).toFixed(1)
        : '—';

    // Genre distribution
    const genreCounts = {};
    items.forEach((item) => {
      if (item.genreIds) {
        item.genreIds.forEach((gid) => {
          const name = getGenreName(gid);
          genreCounts[name] = (genreCounts[name] || 0) + 1;
        });
      }
    });

    // Sort genres by count
    const genreDistribution = Object.entries(genreCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Max count for percentage calculation
    const maxGenreCount = genreDistribution.length > 0
      ? Math.max(...genreDistribution.map((g) => g.count))
      : 1;

    // Completion rate
    const completionRate = total > 0 ? Math.round((watched / total) * 100) : 0;

    // Average TMDB rating of watched movies
    const watchedWithRating = items.filter(
      (i) => i.status === 'watched' && i.tmdbRating > 0
    );
    const avgTmdbRating =
      watchedWithRating.length > 0
        ? (watchedWithRating.reduce((sum, i) => sum + i.tmdbRating, 0) / watchedWithRating.length).toFixed(1)
        : '—';

    return {
      total,
      watched,
      toWatch,
      avgRating,
      avgTmdbRating,
      genreDistribution,
      maxGenreCount,
      completionRate,
      totalReviews: ratedItems.length,
    };
  }, [items]);

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner text="Crunching your movie data..." />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-container">
        <div className="dashboard-header animate-fade-in">
          <h1 className="dashboard-welcome">Analytics</h1>
          <p className="dashboard-subtitle">Your movie watching insights</p>
        </div>
        <EmptyState
          icon="📊"
          title="No data yet"
          description="Add movies to your watchlist and mark them as watched to see your analytics!"
          action={
            <Link to="/" className="btn btn-primary">
              Discover Movies
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="dashboard-header animate-fade-in">
        <h1 className="dashboard-welcome">Analytics</h1>
        <p className="dashboard-subtitle">
          Your personal movie watching insights & stats
        </p>
      </div>

      {/* Stats Cards */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-icon gold">🎬</div>
          <div className="analytics-card-value">{stats.total}</div>
          <div className="analytics-card-label">Total Movies</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-icon green">✅</div>
          <div className="analytics-card-value">{stats.watched}</div>
          <div className="analytics-card-label">Movies Watched</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-icon blue">👁</div>
          <div className="analytics-card-value">{stats.toWatch}</div>
          <div className="analytics-card-label">To Watch</div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-icon purple">⭐</div>
          <div className="analytics-card-value">{stats.avgRating}</div>
          <div className="analytics-card-label">Avg. Your Rating</div>
        </div>
      </div>

      {/* Completion Rate */}
      <div className="analytics-section animate-fade-in">
        <h3 className="analytics-section-title">Completion Rate</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="genre-bar-track" style={{ flex: 1 }}>
            <div
              className="genre-bar-fill"
              style={{ width: `${stats.completionRate}%` }}
            >
              {stats.completionRate}%
            </div>
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', minWidth: '100px' }}>
            {stats.watched} of {stats.total} watched
          </span>
        </div>
      </div>

      {/* Genre Distribution */}
      {stats.genreDistribution.length > 0 && (
        <div className="analytics-section animate-fade-in">
          <h3 className="analytics-section-title">Genre Distribution</h3>
          <div className="genre-bar-chart">
            {stats.genreDistribution.map((genre) => (
              <div key={genre.name} className="genre-bar-row">
                <span className="genre-bar-label">{genre.name}</span>
                <div className="genre-bar-track">
                  <div
                    className="genre-bar-fill"
                    style={{
                      width: `${(genre.count / stats.maxGenreCount) * 100}%`,
                    }}
                  >
                    {genre.count}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Stats */}
      <div className="analytics-section animate-fade-in">
        <h3 className="analytics-section-title">More Insights</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: '12px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>
              {stats.avgTmdbRating}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Avg. TMDB Rating (watched)
            </div>
          </div>
          <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: '12px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>
              {stats.totalReviews}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Movies Rated
            </div>
          </div>
          <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: '12px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>
              {stats.genreDistribution.length > 0 ? stats.genreDistribution[0].name : '—'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Top Genre
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
