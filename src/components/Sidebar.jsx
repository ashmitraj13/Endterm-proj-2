import { NavLink } from 'react-router-dom';
import { MdDashboard, MdWork, MdAddCircle, MdBarChart, MdWorkOutline } from 'react-icons/md';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <MdWork size={28} color="var(--accent-primary)" />
        <span>SmartJobTracker</span>
      </div>
      
      <nav className="nav-links">
        <NavLink 
          to="/dashboard" 
          className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <MdDashboard size={22} />
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink 
          to="/applications" 
          end
          className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <MdWorkOutline size={22} />
          <span>Applications</span>
        </NavLink>
        
        <NavLink 
          to="/applications/new" 
          className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <MdAddCircle size={22} />
          <span>Add Application</span>
        </NavLink>
        
        <NavLink 
          to="/analytics" 
          className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <MdBarChart size={22} />
          <span>Analytics</span>
        </NavLink>
      </nav>
    </aside>
  );
}
