import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Custom colors matching our dark theme variables
const COLORS = {
  Applied: '#3b82f6', // Info
  Interviewing: '#f59e0b', // Warning
  Offer: '#10b981', // Success
  Rejected: '#ef4444' // Danger
};

export function StatusPieChart({ data }) {
  if (!data || data.length === 0) return <div className="text-muted text-center mt-4">No data available</div>;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
          nameKey="name"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#6366f1'} />
          ))}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
          itemStyle={{ color: '#fff' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyBarChart({ data }) {
  if (!data || data.length === 0) return <div className="text-muted text-center mt-4">No data available</div>;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
        <XAxis dataKey="name" stroke="var(--text-muted)" />
        <YAxis stroke="var(--text-muted)" allowDecimals={false} />
        <Tooltip 
          contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
          cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
        />
        <Bar dataKey="applications" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
