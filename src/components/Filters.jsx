export default function Filters({ filters, setFilters }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="filter-group">
      <select 
        name="status" 
        className="form-control" 
        style={{ width: 'auto', padding: '0.5rem' }}
        value={filters.status}
        onChange={handleChange}
      >
        <option value="">All Statuses</option>
        <option value="Applied">Applied</option>
        <option value="Interviewing">Interviewing</option>
        <option value="Offer">Offer</option>
        <option value="Rejected">Rejected</option>
      </select>
      
      <select 
        name="location" 
        className="form-control" 
        style={{ width: 'auto', padding: '0.5rem' }}
        value={filters.location}
        onChange={handleChange}
      >
        <option value="">All Locations</option>
        <option value="Remote">Remote</option>
        <option value="On-site">On-site</option>
        <option value="Hybrid">Hybrid</option>
      </select>

      <select 
        name="sortBy" 
        className="form-control" 
        style={{ width: 'auto', padding: '0.5rem' }}
        value={filters.sortBy}
        onChange={handleChange}
      >
        <option value="date-desc">Newest First</option>
        <option value="date-asc">Oldest First</option>
        <option value="salary-desc">Highest Salary</option>
        <option value="company-asc">Company (A-Z)</option>
      </select>
    </div>
  );
}
