# 🎬 CineVault — Smart Movie Watchlist & Discovery Platform

A production-level React application that lets users discover trending movies, build personal watchlists, rate & review films, and view analytics about their movie-watching habits.

## 🎯 Problem Statement

**Who is the user?** Movie enthusiasts, students, and casual watchers who want to organize their movie-watching life.

**What problem are you solving?** People discover movies from friends, trailers, and social media but have no centralized place to track what they want to watch, what they've seen, and rate/review them.

**Why does this problem matter?** With thousands of movies across streaming platforms, users waste time re-searching for movies they heard about. CineVault gives them a personal, organized movie companion.

## ✨ Features

### Core Features
- 🔐 **User Authentication** — Email/password signup & login via Firebase Auth
- 🔒 **Protected Routes** — Dashboard, Watchlist, Analytics only accessible when logged in
- 🔥 **Movie Discovery** — Browse trending movies from TMDB API
- 🔍 **Debounced Search** — Search movies with 500ms debounce for performance
- 🎭 **Genre Filtering** — Filter by genre with clickable tags
- 📊 **Sort Options** — Sort by popularity, rating, or release date
- 📋 **Watchlist CRUD** — Add, view, update (rate/review), and delete movies
- ⭐ **Rating & Reviews** — Rate movies 1-5 stars and write personal reviews
- 📈 **Analytics Dashboard** — View stats, genre distribution, and completion rate
- 🎬 **Movie Details** — Full info with backdrop, cast, trailer link, and similar movies
- 🌙 **Dark/Light Mode** — Theme toggle with localStorage persistence
- 📱 **Responsive Design** — Works on mobile and desktop

### Technical Highlights
- **React.lazy + Suspense** — Lazy loading for MovieDetail & Analytics pages
- **useMemo** — Optimized filtering, sorting, and analytics computation
- **useCallback** — Memoized event handlers for child components
- **useRef** — Debounce timer management & scroll-to-top
- **Context API** — Global auth state (AuthContext) & theme (ThemeContext)
- **Custom Hooks** — `useDebounce`, `useFetch`

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| React 19 (Vite) | Frontend framework |
| React Router v7 | Client-side routing |
| Firebase Auth | User authentication |
| Cloud Firestore | Database for watchlist & reviews |
| TMDB API | Real movie data |
| Vanilla CSS | Styling with CSS custom properties |

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx       # Navigation with theme toggle & user info
│   ├── MovieCard.jsx    # Movie poster card with actions
│   ├── MovieGrid.jsx    # Responsive grid of MovieCards
│   ├── StarRating.jsx   # Interactive 1-5 star rating
│   ├── GenreTag.jsx     # Filterable genre chip
│   ├── SearchBar.jsx    # Controlled search input with useRef
│   ├── ProtectedRoute.jsx # Auth guard wrapper
│   ├── LoadingSpinner.jsx # Loading indicator
│   └── EmptyState.jsx   # Empty data placeholder
├── pages/               # Route-level page components
│   ├── Login.jsx        # Login form (controlled inputs)
│   ├── Signup.jsx       # Signup form with validation
│   ├── Dashboard.jsx    # Movie discovery (trending + search)
│   ├── Watchlist.jsx    # User's saved movies with CRUD
│   ├── MovieDetail.jsx  # Full movie info (lazy loaded)
│   └── Analytics.jsx    # Stats & insights (lazy loaded)
├── context/             # React Context providers
│   ├── AuthContext.jsx  # Global auth state + Firebase listener
│   └── ThemeContext.jsx # Dark/light mode toggle
├── hooks/               # Custom hooks
│   ├── useDebounce.js   # Debounce hook with useRef
│   └── useFetch.js      # Reusable data fetching
├── services/            # External service integrations
│   ├── firebase.js      # Firebase init & config
│   ├── tmdb.js          # TMDB API functions
│   └── firestore.js     # Watchlist Firestore CRUD
├── App.jsx              # Root: Router + Contexts + Routes
├── App.css              # Component & page styles
├── index.css            # Design system & global styles
└── main.jsx             # Entry point
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ ([Download](https://nodejs.org/))
- A Firebase project ([Create one](https://console.firebase.google.com))
- TMDB API key (optional — demo key included)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd cinevault
npm install
```

### 2. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Email/Password provider
4. Enable **Cloud Firestore** → Create database (start in test mode)
5. Add a **Web app** and copy the config
6. Replace the config in `src/services/firebase.js`:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Run Locally
```bash
npm run dev
```
Open http://localhost:5173 🎉

### 4. Build for Production
```bash
npm run build
```

## ⚛️ React Concepts Used

| Concept | Where Used |
|---|---|
| Functional Components | Every component |
| Props & Composition | MovieCard, StarRating, GenreTag, MovieGrid |
| `useState` | Search input, filters, modals, form state, tab selection |
| `useEffect` | API data fetching, auth state listener, Firestore queries |
| Conditional Rendering | Auth gates, loading/error states, empty lists, tab content |
| Lists & Keys | Movie grids, watchlist items, genre chips, cast list |
| Lifting State Up | SearchBar → Dashboard → filtered MovieGrid |
| Controlled Components | Login/Signup forms, review textarea, search input |
| React Router | 6 routes with protected navigation |
| Context API | AuthContext (user state), ThemeContext (dark/light) |
| `useMemo` | Filtered/sorted movies, analytics stats, genre distribution |
| `useCallback` | Debounced search, add-to-watchlist, genre filter handlers |
| `useRef` | Debounce timer ref, scroll-to-top ref, input focus |
| `React.lazy` + `Suspense` | Lazy load Analytics & MovieDetail pages |

## 📄 License

This project was built as an end-term project for the React course.
