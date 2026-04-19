import { useMemo } from 'react';
import { useApplications } from '../hooks/useApplications';
import { StatusPieChart, MonthlyBarChart } from '../components/Charts';
import { motion } from 'framer-motion';

export default function Analytics() {
  const { applications, loading } = useApplications();

  // Data aggregations
  const pieData = useMemo(() => {
    const counts = { Applied: 0, Interviewing: 0, Offer: 0, Rejected: 0 };
    applications.forEach(app => {
      if (counts[app.status] !== undefined) counts[app.status]++;
    });
    
    return [
      { name: 'Applied', value: counts.Applied },
      { name: 'Interviewing', value: counts.Interviewing },
      { name: 'Offer', value: counts.Offer },
      { name: 'Rejected', value: counts.Rejected }
    ].filter(d => d.value > 0);
  }, [applications]);

  const barData = useMemo(() => {
    const monthsData = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    applications.forEach(app => {
      const date = new Date(app.appliedDate);
      const monthKey = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      
      if (!monthsData[monthKey]) {
        monthsData[monthKey] = { name: monthKey, applications: 0, sortKey: date.getFullYear() * 100 + date.getMonth() };
      }
      monthsData[monthKey].applications++;
    });
    
    return Object.values(monthsData)
      .sort((a, b) => a.sortKey - b.sortKey)
      .map(d => ({ name: d.name, applications: d.applications }));
  }, [applications]);

  if (loading) return <div className="text-center mt-5 text-muted">Loading analytics...</div>;

  return (
    <motion.div 
      className="page-container animate-fade-in"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="page-header">
        <div>
          <h1 className="heading-xl">Job Search Analytics</h1>
          <p className="text-secondary">Visualize and track your application metrics.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Applications by Stage</h3>
          <div className="chart-container">
            <StatusPieChart data={pieData} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Applications over Time</h3>
          <div className="chart-container">
            <MonthlyBarChart data={barData} />
          </div>
        </div>

      </div>

      <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Insights</h3>
        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
          <li style={{ marginBottom: '0.5rem' }}>You have submitted a total of <strong className="text-primary">{applications.length}</strong> applications.</li>
          <li style={{ marginBottom: '0.5rem' }}>Your current interviewing rate is <strong className="text-warning">
            {applications.length ? ((pieData.find(d => d.name === 'Interviewing')?.value || 0) / applications.length * 100).toFixed(1) : 0}%
          </strong>.</li>
          <li>You have received <strong className="text-success">{pieData.find(d => d.name === 'Offer')?.value || 0}</strong> job offers so far.</li>
        </ul>
      </div>
    </motion.div>
  );
}
