import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  Calendar, 
  MessageSquare, 
  PieChart, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';
import '../../css/pages/admin.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { url } = usePage();

  const navLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Interviews', path: '/admin/interviews', icon: Calendar },
    { name: 'Questions', path: '/admin/questions', icon: MessageSquare },
  ];

  return (
    <div className="admin-layout">
      {/* Mobile Hamburger */}
      <button 
        className="admin-hamburger" 
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay active" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link href="/" className="sidebar-header" style={{ textDecoration: 'none', color: 'inherit' }}>
          <img src="/NSG-LogoFace.png" alt="Logo" style={{ width: '32px' }} />
          <span>Nurses Group</span>
        </Link>

        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <Link 
              key={link.path}
              href={link.path} 
              className={`nav-link ${url === link.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <link.icon className="icon" size={18} />
              <span>{link.name}</span>
            </Link>
          ))}
          
          <div className="nav-spacer" />
          <div className="nav-label">HR Tools</div>
          <Link 
            href="/admin/analytics" 
            className={`nav-link ${url === '/admin/analytics' ? 'active' : ''}`}
          >
            <PieChart className="icon" size={18} />
            <span>Analytics</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-badge">Admin</div>
          <Link href={route('logout')} method="post" as="button" className="logout-btn" style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LogOut className="icon" size={18} />
            <span>Logout</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

function route(name: string) {
    if (name === 'logout') return '/logout';
    return `/${name.replace('.', '/')}`;
}
