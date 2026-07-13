import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  MessageSquare, 
  PieChart, 
  LogOut, 
  Menu, 
  X 
} from 'lucide-react';
import '../styles/admin.css';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Interviews', path: '/admin/interviews', icon: Calendar },
    { name: 'Questions', path: '/admin/questions', icon: MessageSquare },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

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
        <Link to="/" className="sidebar-header" style={{ textDecoration: 'none', color: 'inherit' }}>
          <img src="/NSG-LogoFace.png" alt="Logo" style={{ width: '32px' }} />
          <span>Nurses Group</span>
        </Link>

        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <link.icon className="icon" size={18} />
              <span>{link.name}</span>
            </Link>
          ))}
          
          <div className="nav-spacer" />
          <div className="nav-label">HR Tools</div>
          <Link 
            to="/admin/analytics" 
            className={`nav-link ${location.pathname === '/admin/analytics' ? 'active' : ''}`}
          >
            <PieChart className="icon" size={18} />
            <span>Analytics</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-badge">Admin</div>
          <button onClick={handleLogout} className="logout-btn">
            <LogOut className="icon" size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;
