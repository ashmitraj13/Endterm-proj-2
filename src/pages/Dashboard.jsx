import { Link } from 'react-router-dom';
import { MdWorkOutline, MdCheckCircle, MdSchedule, MdCancel, MdArrowForward } from 'react-icons/md';
import { useApplications } from '../hooks/useApplications';
import JobCard from '../components/JobCard';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { applications, loading } = useApplications();
  
  if (loading) return <div className="text-center mt-5 text-muted">Loading your metrics...</div>;
  
  const stats = {
    total: applications.length,
    interviewing: applications.filter(a => a.status === 'Interviewing').length,
    offers: applications.filter(a => a.status === 'Offer').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };
  
  const recentJobs = applications.slice(0, 3);
  const bookmarkedJobs = applications.filter(a => a.bookmarked).slice(0, 3);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      className="page-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="page-header">
        <div>
          <h1 className="heading-xl">Welcome Back! 👋</h1>
          <p className="text-secondary">Here's an overview of your job search progress.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          Add New Application
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-grid">
        <motion.div variants={itemVariants} className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Total Applications</h3>
            <span className="value">{stats.total}</span>
          </div>
          <div className="stat-icon" style={{ background: 'var(--status-applied)', color: 'var(--status-applied-text)' }}>
            <MdWorkOutline />
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Interviews Scheduled</h3>
            <span className="value">{stats.interviewing}</span>
          </div>
          <div className="stat-icon" style={{ background: 'var(--status-interviewing)', color: 'var(--status-interviewing-text)' }}>
            <MdSchedule />
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Offers Received</h3>
            <span className="value">{stats.offers}</span>
          </div>
          <div className="stat-icon" style={{ background: 'var(--status-offer)', color: 'var(--status-offer-text)' }}>
            <MdCheckCircle />
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="glass-panel stat-card">
          <div className="stat-info">
            <h3>Rejections</h3>
            <span className="value">{stats.rejected}</span>
          </div>
          <div className="stat-icon" style={{ background: 'var(--status-rejected)', color: 'var(--status-rejected-text)' }}>
            <MdCancel />
          </div>
        </motion.div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '2rem', marginTop: '2rem' }}>
        {/* Recent Applications */}
        <motion.div variants={itemVariants}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Recent Activity</h2>
            <Link to="/applications" className="text-accent" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View all <MdArrowForward />
            </Link>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentJobs.length > 0 ? (
              recentJobs.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="glass-panel text-center text-muted" style={{ padding: '2rem' }}>
                No recent applications found. Get applying!
              </div>
            )}
          </div>
        </motion.div>

        {/* Bookmarked Jobs */}
        <motion.div variants={itemVariants}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Bookmarked Jobs</h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {bookmarkedJobs.length > 0 ? (
              bookmarkedJobs.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="glass-panel text-center text-muted" style={{ padding: '2rem' }}>
                You haven't bookmarked any applications yet.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
