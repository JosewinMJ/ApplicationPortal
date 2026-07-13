import React, { useState } from 'react';
import { Link, usePage, Head } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  Calendar, 
  MessageSquare, 
  PieChart, 
  LogOut, 
  Menu, 
  X,
  Activity,
  Users
} from 'lucide-react';
import '../../css/pages/admin.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { url } = usePage();
  const { app_url }: any = usePage().props;

  const asset = (path: string) => {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    return app_url ? `${app_url}/${cleanPath}` : `/${cleanPath}`;
  };

  const navLinks = [
    { name: 'Dashboard',  route: 'admin.dashboard',  icon: LayoutDashboard },
    { name: 'Applicants', route: 'admin.applicants', icon: Users },
    { name: 'Interviews', route: 'admin.interviews', icon: Calendar },
    { name: 'Questions',  route: 'admin.questions',  icon: MessageSquare },
  ];

  return (
    <div className="admin-layout shell">
      <Head>
        <title>Admin Portal</title>
        <link rel="icon" type="image/png" href={asset('/NSG-LogoFace.png')} />
      </Head>
      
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
        <Link href={route('home')} className="sidebar-header" style={{ textDecoration: 'none', color: 'inherit' }}>
          <img src={asset('/NSG-Logo.png')} alt="Nurses Group" style={{ width: '150px' }} />
        </Link>

        <nav className="sidebar-nav">
          <div className="nav-label">Management</div>
          {navLinks.map((link) => (
            <Link 
              key={link.route}
              href={route(link.route)} 
              className={`nav-link ${url.startsWith('/admin/' + link.route.split('.')[1]) || (url === '/admin' && link.route === 'admin.dashboard') ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <link.icon className="icon" size={18} />
              <span>{link.name}</span>
            </Link>
          ))}
          
          <div className="nav-spacer" style={{ flexGrow: 1 }} />
          <div className="nav-label">Insights</div>
          <Link 
            href={route('admin.analytics')} 
            className={`nav-link ${url === '/admin/analytics' ? 'active' : ''}`}
          >
            <PieChart className="icon" size={18} />
            <span>Analytics</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">AD</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '13px' }}>HR Admin</div>
              <div style={{ fontSize: '11px', opacity: 0.7 }}>Command Center</div>
            </div>
          </div>
          <Link href={route('logout')} method="post" as="button" className="logout-btn">
            <LogOut className="icon" size={16} />
            <span>Sign Out</span>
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

