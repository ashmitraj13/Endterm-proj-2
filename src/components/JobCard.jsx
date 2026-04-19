import { Link } from 'react-router-dom';
import { MdEdit, MdDelete, MdBookmarkBorder, MdBookmark, MdLocationOn, MdAttachMoney, MdBusiness } from 'react-icons/md';
import { useApplications } from '../hooks/useApplications';

export default function JobCard({ job }) {
  const { deleteApplication, toggleBookmark } = useApplications();
  
  // Format salary
  const formattedSalary = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(job.salary);

  // Status class mapping
  const statusClass = job.status.toLowerCase().replace(' ', '-');

  // Handle image error gracefully by removing it
  const handleImageError = (e) => {
    e.target.style.display = 'none';
  };

  return (
    <div className="glass-panel job-card animate-fade-in">
      <div className="job-header">
        <div className="company-info">
          {/* Using Clearbit logo API based on brand name (attempting to format as a domain) */}
          <img 
            src={`https://logo.clearbit.com/${job.company.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}.com`} 
            alt={job.company}
            className="company-logo"
            onError={handleImageError}
          />
          <div>
            <h3 className="role-title text-gradient">{job.role}</h3>
            <span className="company-name">{job.company}</span>
          </div>
        </div>
        <span className={`status-badge ${statusClass}`}>
          {job.status}
        </span>
      </div>
      
      <div className="job-details">
        <div className="detail-item">
          <MdLocationOn className="text-muted" />
          <span>{job.location}</span>
        </div>
        <div className="detail-item">
          <MdAttachMoney className="text-muted" />
          <span>{formattedSalary}</span>
        </div>
        <div className="detail-item">
          <MdBusiness className="text-muted" />
          <span>{job.platform}</span>
        </div>
      </div>
      
      <div className="job-footer">
        <span className="text-muted" style={{ fontSize: '0.8rem' }}>
          Applied: {new Date(job.appliedDate).toLocaleDateString()}
        </span>
        <div className="job-actions">
          <button 
            className="icon-btn" 
            onClick={() => toggleBookmark(job.id)}
            title={job.bookmarked ? "Remove Bookmark" : "Bookmark Job"}
          >
            {job.bookmarked ? (
              <MdBookmark className="bookmark-active" size={20} />
            ) : (
              <MdBookmarkBorder size={20} />
            )}
          </button>
          
          <Link to={`/applications/${job.id}`} className="icon-btn" title="Edit">
            <MdEdit size={20} />
          </Link>
          
          <button 
            className="icon-btn text-danger" 
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this application?')) {
                deleteApplication(job.id);
              }
            }}
            title="Delete"
          >
            <MdDelete size={20} color="var(--danger)" />
          </button>
        </div>
      </div>
    </div>
  );
}
