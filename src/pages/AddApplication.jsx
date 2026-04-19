import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useApplications } from '../hooks/useApplications';
import { motion } from 'framer-motion';

// Validation Schema
const schema = yup.object().shape({
  company: yup.string().required('Company name is required'),
  role: yup.string().required('Job role is required'),
  location: yup.string().default('Remote'),
  salary: yup.number().typeError('Must be a valid number').positive('Must be positive').integer(),
  platform: yup.string().default('LinkedIn'),
  status: yup.string().default('Applied'),
  appliedDate: yup.date().required('Applied date is required').default(() => new Date()),
  interviewDate: yup.date().nullable().transform((curr, orig) => orig === '' ? null : curr),
  notes: yup.string()
});

export default function AddApplication() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { applications, addApplication, updateApplication } = useApplications();
  
  // If ID exists, we are editing
  const existingApp = id ? applications.find(app => app.id === id) : null;

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: existingApp ? {
      ...existingApp,
      appliedDate: existingApp.appliedDate ? new Date(existingApp.appliedDate).toISOString().split('T')[0] : '',
      interviewDate: existingApp.interviewDate ? new Date(existingApp.interviewDate).toISOString().split('T')[0] : ''
    } : {
      status: 'Applied',
      platform: 'LinkedIn',
      location: 'Remote',
      appliedDate: new Date().toISOString().split('T')[0]
    }
  });

  const onSubmit = (data) => {
    // Format dates back to simple strings natively (yyyy-mm-dd)
    const formattedData = {
      ...data,
      appliedDate: new Date(data.appliedDate).toISOString().split('T')[0],
      interviewDate: data.interviewDate ? new Date(data.interviewDate).toISOString().split('T')[0] : null
    };

    if (existingApp) {
      updateApplication(existingApp.id, formattedData);
    } else {
      addApplication(formattedData);
    }
    
    navigate('/applications');
  };

  return (
    <motion.div 
      className="page-container animate-fade-in"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="page-header">
        <div>
          <h1 className="heading-xl">{existingApp ? 'Edit Application' : 'Add New Application'}</h1>
          <p className="text-secondary">Keep your job search organized and updated.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px' }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem 2rem' }}>
            
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input {...register("company")} className="form-control" placeholder="e.g. Google" />
              {errors.company && <p className="error-text">{errors.company.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Job Role *</label>
              <input {...register("role")} className="form-control" placeholder="e.g. Frontend Developer" />
              {errors.role && <p className="error-text">{errors.role.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Location Type</label>
              <select {...register("location")} className="form-control">
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Salary (Annual USD)</label>
              <input {...register("salary")} type="number" className="form-control" placeholder="e.g. 120000" />
              {errors.salary && <p className="error-text">{errors.salary.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Application Platform</label>
              <select {...register("platform")} className="form-control">
                <option value="LinkedIn">LinkedIn</option>
                <option value="Company Website">Company Website</option>
                <option value="Referral">Referral</option>
                <option value="Indeed">Indeed</option>
                <option value="Wellfound">Wellfound</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Current Status</label>
              <select {...register("status")} className="form-control">
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date Applied *</label>
              <input {...register("appliedDate")} type="date" className="form-control" />
              {errors.appliedDate && <p className="error-text">{errors.appliedDate.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Interview Date (Optional)</label>
              <input {...register("interviewDate")} type="date" className="form-control" />
              {errors.interviewDate && <p className="error-text">{errors.interviewDate.message}</p>}
            </div>

          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Notes</label>
            <textarea 
              {...register("notes")} 
              className="form-control" 
              rows={4} 
              placeholder="Any details to remember (e.g. Recruiter name, interview rounds, tech stack...)"
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              {existingApp ? 'Update Application' : 'Save Application'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)} style={{ flex: 1 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
