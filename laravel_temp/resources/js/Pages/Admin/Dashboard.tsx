import React, { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head, usePage } from '@inertiajs/react';
import { 
  Search, 
  Download, 
  Users, 
  Calendar, 
  MessageSquare, 
  Clock,
  CheckCircle 
} from 'lucide-react';

export default function AdminDashboard({ stats }: any) {
  const [search, setSearch] = useState('');

  return (
    <AdminLayout>
      <Head title="Admin Dashboard" />
      <header className="top-header">
        <div className="header-main">
          <h1 className="page-title">Admin Command Center</h1>
          <p className="subtitle">Manage your candidates and recruitment pipeline.</p>
        </div>
        <div className="header-actions">
          <div className="search-bar">
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search applicants..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-primary">
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="stats-grid">
        <StatCard title="Total Apps" value={stats.total_applications} type="total" icon={<Users />} />
        <StatCard title="Pending Apps" value={stats.pending_applications} type="pending" icon={<Clock />} />
        <StatCard title="Interviews Today" value={0} type="interview" icon={<Calendar />} />
        <StatCard title="Pending Questions" value={0} type="warning" icon={<MessageSquare />} />
      </section>

      <div style={{ marginTop: '40px', padding: '40px', background: '#fff', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <h2 style={{ color: '#1e293b' }}>Candidate Pipeline</h2>
          <p style={{ color: '#64748b' }}>Select a category from the sidebar to manage specific areas.</p>
      </div>
    </AdminLayout>
  );
}

const StatCard = ({ title, value, type, icon }: any) => (
  <div className={`stat-card ${type}`}>
    <div className="stat-title">{title}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-sub">{type === 'pending' ? 'Action required' : 'Latest stats'}</div>
    <div className="stat-icon" style={{ opacity: 0.1, position: 'absolute', right: '20px', bottom: '20px' }}>
      {React.cloneElement(icon, { size: 48 })}
    </div>
  </div>
);
