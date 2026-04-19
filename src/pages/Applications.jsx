import { useState, useMemo } from 'react';
import { useApplications } from '../hooks/useApplications';
import { useDebounce } from '../hooks/useDebounce';
import JobCard from '../components/JobCard';
import Filters from '../components/Filters';
import SearchBar from '../components/SearchBar';
import { motion } from 'framer-motion';

export default function Applications() {
  const { applications, loading } = useApplications();
  
  // States
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    location: '',
    sortBy: 'date-desc'
  });
  
  // Custom hook usage for debounced search
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Tabs
  const TABS = ['All', 'Applied', 'Interviewing', 'Offer', 'Rejected'];

  // Filtering and Sorting Logic
  const filteredApplications = useMemo(() => {
    return applications
      .filter(app => {
        // Tab Filter
        if (activeTab !== 'All' && app.status !== activeTab) return false;
        
        // Status Dropdown Filter
        if (filters.status && app.status !== filters.status) return false;
        
        // Location Filter
        if (filters.location && app.location !== filters.location) return false;
        
        // Search Filter
        if (debouncedSearch) {
          const lowerSearch = debouncedSearch.toLowerCase();
          return (
            app.company.toLowerCase().includes(lowerSearch) || 
            app.role.toLowerCase().includes(lowerSearch)
          );
        }
        
        return true;
      })
      .sort((a, b) => {
        // Sorting logic
        switch (filters.sortBy) {
          case 'date-desc':
            return new Date(b.appliedDate) - new Date(a.appliedDate);
          case 'date-asc':
            return new Date(a.appliedDate) - new Date(b.appliedDate);
          case 'salary-desc':
            return b.salary - a.salary;
          case 'company-asc':
            return a.company.localeCompare(b.company);
          default:
            return 0;
        }
      });
  }, [applications, activeTab, filters, debouncedSearch]);

  if (loading) return <div className="text-center mt-5 text-muted">Loading applications...</div>;

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="heading-xl">My Applications</h1>
          <p className="text-secondary">Track and manage your entire job pipeline.</p>
        </div>
      </div>
      
      {/* Search and Filters */}
      <div className="glass-panel filters-bar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <Filters filters={filters} setFilters={setFilters} />
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        {TABS.map(tab => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(tab);
              // reset status filter if changing tab to avoid conflicts
              if (tab !== 'All') {
                setFilters(prev => ({ ...prev, status: '' }));
              }
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filteredApplications.length > 0 ? (
        <motion.div 
          className="jobs-grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {filteredApplications.map(app => (
            <JobCard key={app.id} job={app} />
          ))}
        </motion.div>
      ) : (
        <div className="glass-panel text-center" style={{ padding: '4rem 2rem' }}>
          <h3 className="text-primary mb-2">No applications found</h3>
          <p className="text-muted">
            Try adjusting your filters or search query.
          </p>
        </div>
      )}
    </div>
  );
}
