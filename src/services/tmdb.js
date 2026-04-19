// TMDB API service
// The Movie Database API — https://www.themoviedb.org/documentation/api
// Free API key from: https://www.themoviedb.org/settings/api

const API_KEY = '2dca580c2a14b55200e784d157207b4d';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE = 'https://image.tmdb.org/t/p';

// Image size helpers
export const posterSize = (size = 'w500') => `${IMAGE_BASE}/${size}`;
export const backdropSize = (size = 'w1280') => `${IMAGE_BASE}/${size}`;

// Genre map for quick lookup (TMDB IDs)
export const GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

// Get genres list
export const GENRES = Object.entries(GENRE_MAP).map(([id, name]) => ({
  id: Number(id),
  name,
}));

/**
 * Fetch trending movies
 * @param {string} timeWindow - 'day' or 'week'
 * @param {number} page
 */
export async function fetchTrending(timeWindow = 'week', page = 1) {
  const res = await fetch(
    `${BASE_URL}/trending/movie/${timeWindow}?api_key=${API_KEY}&page=${page}`
  );
  if (!res.ok) throw new Error('Failed to fetch trending movies');
  return res.json();
}

/**
 * Search movies by query
 * @param {string} query
 * @param {number} page
 */
export async function searchMovies(query, page = 1) {
  const res = await fetch(
    `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
  );
  if (!res.ok) throw new Error('Failed to search movies');
  return res.json();
}

/**
 * Get movie details by ID
 * @param {number} movieId
 */
export async function fetchMovieDetails(movieId) {
  const res = await fetch(
    `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&append_to_response=videos,credits,similar`
  );
  if (!res.ok) throw new Error('Failed to fetch movie details');
  return res.json();
}

/**
 * Discover movies by genre
 * @param {number} genreId
 * @param {number} page
 */
export async function discoverByGenre(genreId, page = 1) {
  const res = await fetch(
    `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`
  );
  if (!res.ok) throw new Error('Failed to discover movies');
  return res.json();
}

/**
 * Get genre name from ID
 * @param {number} id
 */
export function getGenreName(id) {
  return GENRE_MAP[id] || 'Unknown';
}

/**
 * Get poster URL
 * @param {string} path
 * @param {string} size
 */
export function getPosterUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

/**
 * Get backdrop URL
 * @param {string} path
 * @param {string} size
 */
export function getBackdropUrl(path, size = 'w1280') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}
