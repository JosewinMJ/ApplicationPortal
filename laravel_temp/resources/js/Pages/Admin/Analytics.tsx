import React from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { 
  Line, 
  Bar, 
  Doughnut 
} from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Users, Briefcase, Activity, Target } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics({ analytics }: any) {
  return (
    <AdminLayout>
      <Head title="Executive HR Analytics" />
      <header className="top-header">
        <div className="header-main">
          <h1 className="page-title">Executive HR Analytics</h1>
          <p className="subtitle">Strategic recruitment insights and candidate metrics</p>
        </div>
      </header>

      {/* KPI Row */}
      <div className="stats-grid">
        <StatCard title="Total Applications" value={analytics.applications_by_status.reduce((acc: any, curr: any) => acc + curr.total, 0)} type="total" icon={<Users />} />
        <StatCard title="Velocity" value="—" type="interview" icon={<Activity />} />
        <StatCard title="Top Location" value={analytics.applications_by_location[0]?.workplace || '—'} type="pending" icon={<Target />} />
        <StatCard title="Lead Position" value={analytics.applications_by_role[0]?.role || '—'} type="warning" icon={<Briefcase />} />
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        <ChartBox title="Geographic Origins">
          <Bar 
            data={{
              labels: analytics.applications_by_location.map((x: any) => x.workplace),
              datasets: [{ label: 'Candidates', data: analytics.applications_by_location.map((x: any) => x.total), backgroundColor: '#10b981', borderRadius: 8 }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
          />
        </ChartBox>

        <ChartBox title="Workplace Distribution">
          <Doughnut 
            data={{
              labels: analytics.applications_by_location.map((x: any) => x.workplace),
              datasets: [{ data: analytics.applications_by_location.map((x: any) => x.total), backgroundColor: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'], borderWidth: 0 }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, cutout: '70%' }}
          />
        </ChartBox>

        <ChartBox title="Position Analysis">
          <Bar 
            data={{
              labels: analytics.applications_by_role.map((x: any) => x.role),
              datasets: [{ label: 'Apps', data: analytics.applications_by_role.map((x: any) => x.total), backgroundColor: '#f59e0b', borderRadius: 8, indexAxis: 'y' }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
          />
        </ChartBox>
      </div>
    </AdminLayout>
  );
}

const StatCard = ({ title, value, type, icon }: any) => (
  <div className={`stat-card ${type}`}>
    <div className="stat-title">{title}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-sub">{type === 'total' ? 'Total Database' : 'Performance Insight'}</div>
    <div className="stat-icon" style={{ opacity: 0.1, position: 'absolute', right: '20px', bottom: '20px' }}>
      {React.cloneElement(icon, { size: 48 })}
    </div>
  </div>
);

const ChartBox = ({ title, children }: any) => (
  <div className="chart-container">
    <h3>{title}</h3>
    <div style={{ height: '280px' }}>
      {children}
    </div>
  </div>
);
