// SearchBar — Controlled input component with search icon
import { useRef, useEffect } from 'react';

function SearchBar({ value, onChange, placeholder = 'Search movies...' }) {
  const inputRef = useRef(null);

  // Focus on mount using useRef
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="search-bar-wrapper">
      <span className="search-icon">🔍</span>
      <input
        ref={inputRef}
        type="text"
        className="search-bar"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        id="search-bar-input"
        autoComplete="off"
      />
    </div>
  );
}

export default SearchBar;
