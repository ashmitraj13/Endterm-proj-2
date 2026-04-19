// Firestore service — Watchlist CRUD operations
// Supports both Firestore and localStorage demo mode
import { DEMO_MODE } from './firebase';

const DEMO_WATCHLIST_KEY = 'cinevault-demo-watchlist';

// ─── Demo Mode Helpers (localStorage) ───
function getDemoWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_WATCHLIST_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveDemoWatchlist(items) {
  localStorage.setItem(DEMO_WATCHLIST_KEY, JSON.stringify(items));
}

function generateId() {
  return 'demo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
}

/**
 * Add a movie to user's watchlist
 */
export async function addToWatchlist(userId, movie) {
  if (DEMO_MODE) {
    const items = getDemoWatchlist();
    const newItem = {
      id: generateId(),
      userId,
      tmdbId: movie.tmdbId,
      title: movie.title,
      posterPath: movie.posterPath || null,
      releaseDate: movie.releaseDate || '',
      tmdbRating: movie.rating || 0,
      genreIds: movie.genreIds || [],
      overview: movie.overview || '',
      status: 'to-watch',
      userRating: 0,
      review: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    items.unshift(newItem);
    saveDemoWatchlist(items);
    return newItem.id;
  }

  // Real Firestore
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const docRef = await addDoc(collection(db, 'watchlist'), {
    userId,
    tmdbId: movie.tmdbId,
    title: movie.title,
    posterPath: movie.posterPath || null,
    releaseDate: movie.releaseDate || '',
    tmdbRating: movie.rating || 0,
    genreIds: movie.genreIds || [],
    overview: movie.overview || '',
    status: 'to-watch',
    userRating: 0,
    review: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Get all watchlist items for a user
 */
export async function getWatchlist(userId) {
  if (DEMO_MODE) {
    const items = getDemoWatchlist();
    return items.filter((item) => item.userId === userId);
  }

  const { collection, getDocs, query, where } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const q = query(
    collection(db, 'watchlist'),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  // Sort client-side to avoid needing a Firestore composite index
  return data.sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
}

/**
 * Update watchlist item (mark watched, add rating/review)
 */
export async function updateWatchlistItem(docId, updates) {
  if (DEMO_MODE) {
    const items = getDemoWatchlist();
    const index = items.findIndex((i) => i.id === docId);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
      saveDemoWatchlist(items);
    }
    return;
  }

  const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const docRef = doc(db, 'watchlist', docId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a watchlist item
 */
export async function deleteWatchlistItem(docId) {
  if (DEMO_MODE) {
    const items = getDemoWatchlist();
    const filtered = items.filter((i) => i.id !== docId);
    saveDemoWatchlist(filtered);
    return;
  }

  const { doc, deleteDoc } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const docRef = doc(db, 'watchlist', docId);
  await deleteDoc(docRef);
}

/**
 * Check if a movie is already in user's watchlist
 */
export async function isInWatchlist(userId, tmdbId) {
  if (DEMO_MODE) {
    const items = getDemoWatchlist();
    return items.some((i) => i.userId === userId && i.tmdbId === tmdbId);
  }

  const { collection, getDocs, query, where } = await import('firebase/firestore');
  const { db } = await import('./firebase');
  const q = query(
    collection(db, 'watchlist'),
    where('userId', '==', userId),
    where('tmdbId', '==', tmdbId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}
