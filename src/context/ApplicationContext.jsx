import { createContext, useEffect, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { fetchMockJobs } from '../services/api';
import { toast } from 'react-toastify';

export const ApplicationContext = createContext();

export function ApplicationProvider({ children }) {
  const [applications, setApplications] = useLocalStorage('job-tracker-apps', []);
  const [loading, setLoading] = useState(true);

  // Initialize with dummy data if empty
  useEffect(() => {
    const initializeData = async () => {
      if (applications.length === 0) {
        setLoading(true);
        const mockJobs = await fetchMockJobs();
        if (mockJobs.length > 0) {
          setApplications(mockJobs);
          toast.success("Loaded mock job applications");
        }
      }
      setLoading(false);
    };

    initializeData();
  }, [applications.length, setApplications]);

  const addApplication = (newApp) => {
    const appWithId = {
      ...newApp,
      id: `app-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      bookmarked: false
    };
    setApplications(prev => [appWithId, ...prev]);
    toast.success("Application added successfully!");
  };

  const updateApplication = (id, updatedFields) => {
    setApplications(prev => prev.map(app => 
      app.id === id ? { ...app, ...updatedFields } : app
    ));
  };

  const deleteApplication = (id) => {
    setApplications(prev => prev.filter(app => app.id !== id));
    toast.info("Application deleted");
  };

  const toggleBookmark = (id) => {
    setApplications(prev => prev.map(app => 
      app.id === id ? { ...app, bookmarked: !app.bookmarked } : app
    ));
  };

  const overrideAllApplications = (apps) => {
    setApplications(apps);
  }

  const value = {
    applications,
    loading,
    addApplication,
    updateApplication,
    deleteApplication,
    toggleBookmark,
    overrideAllApplications
  };

  return (
    <ApplicationContext.Provider value={value}>
      {children}
    </ApplicationContext.Provider>
  );
}
