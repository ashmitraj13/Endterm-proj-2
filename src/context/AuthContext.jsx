// AuthContext — Global authentication state using Context API
// Supports both Firebase Auth and localStorage demo mode
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEMO_MODE } from '../services/firebase';

const AuthContext = createContext(null);

// ─── Demo Auth Helpers (localStorage) ───
const DEMO_USERS_KEY = 'cinevault-demo-users';
const DEMO_SESSION_KEY = 'cinevault-demo-session';

function getDemoUsers() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveDemoUsers(users) {
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
}

function getDemoSession() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_SESSION_KEY));
  } catch {
    return null;
  }
}

function saveDemoSession(user) {
  if (user) {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(DEMO_SESSION_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Listen for auth state on mount
  useEffect(() => {
    if (DEMO_MODE) {
      // Demo mode — check localStorage session
      const session = getDemoSession();
      if (session) {
        setUser(session);
      }
      setLoading(false);
    } else {
      // Real Firebase auth
      import('firebase/auth').then(({ onAuthStateChanged }) => {
        import('../services/firebase').then(({ auth }) => {
          const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
          });
          return () => unsubscribe();
        });
      });
    }
  }, []);

  // Signup
  const signup = useCallback(async (email, password) => {
    setError(null);
    try {
      if (DEMO_MODE) {
        // Demo signup — store in localStorage
        const users = getDemoUsers();
        if (users[email]) {
          throw { code: 'auth/email-already-in-use' };
        }
        if (password.length < 6) {
          throw { code: 'auth/weak-password' };
        }
        users[email] = { password, createdAt: new Date().toISOString() };
        saveDemoUsers(users);

        const demoUser = { uid: btoa(email), email };
        setUser(demoUser);
        saveDemoSession(demoUser);
        return demoUser;
      } else {
        const { createUserWithEmailAndPassword } = await import('firebase/auth');
        const { auth } = await import('../services/firebase');
        const result = await createUserWithEmailAndPassword(auth, email, password);
        return result.user;
      }
    } catch (err) {
      const message = getAuthErrorMessage(err.code || '');
      setError(message);
      throw new Error(message);
    }
  }, []);

  // Login
  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      if (DEMO_MODE) {
        // Demo login — check localStorage
        const users = getDemoUsers();
        if (!users[email]) {
          throw { code: 'auth/user-not-found' };
        }
        if (users[email].password !== password) {
          throw { code: 'auth/wrong-password' };
        }
        const demoUser = { uid: btoa(email), email };
        setUser(demoUser);
        saveDemoSession(demoUser);
        return demoUser;
      } else {
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const { auth } = await import('../services/firebase');
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result.user;
      }
    } catch (err) {
      const message = getAuthErrorMessage(err.code || '');
      setError(message);
      throw new Error(message);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    setError(null);
    try {
      if (DEMO_MODE) {
        setUser(null);
        saveDemoSession(null);
      } else {
        const { signOut } = await import('firebase/auth');
        const { auth } = await import('../services/firebase');
        await signOut(auth);
      }
    } catch (err) {
      setError('Failed to log out');
      throw err;
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    user,
    loading,
    error,
    signup,
    login,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to consume auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper to convert Firebase error codes to user-friendly messages
function getAuthErrorMessage(code) {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try logging in.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid credentials. Please check your email and password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    default:
      return 'An authentication error occurred. Please try again.';
  }
}

export default AuthContext;
