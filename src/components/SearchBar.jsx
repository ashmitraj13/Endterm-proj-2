import { MdSearch } from 'react-icons/md';

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-wrapper">
      <MdSearch className="search-icon" size={20} />
      <input
        type="text"
        className="form-control search-input"
        placeholder="Search by company or role..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
