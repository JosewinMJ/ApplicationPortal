import React, { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { Search, Download, Clock, Calendar, MessageSquare, Users } from 'lucide-react';

export default function Applicants({ applicants }: any) {
  const [search, setSearch] = useState('');

  const filtered = applicants.filter((a: any) => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <Head title="Manage Applicants" />
      <header className="top-header">
        <div className="header-main">
          <h1 className="page-title">Applicants</h1>
          <p className="subtitle">View and manage all job applications.</p>
        </div>
        <div className="header-actions">
          <div className="search-bar">
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <section className="table-container">
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a: any) => (
                <tr key={a.id}>
                  <td><strong>{a.id}</strong></td>
                  <td>
                      <div style={{ fontWeight: '700' }}>{a.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{a.email}</div>
                  </td>
                  <td>{a.role}</td>
                  <td>
                    <span className={`status-badge ${a.status?.toLowerCase().replace(/\s+/g, '-') || 'pending'}`}>
                      {a.status || 'Pending'}
                    </span>
                  </td>
                  <td>{new Date(a.applied_date).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-primary-sm">View Details</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    No applicants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
