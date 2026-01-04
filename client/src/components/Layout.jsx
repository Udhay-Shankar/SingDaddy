import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, 
  FiMessageSquare, 
  FiBookmark, 
  FiLogOut,
  FiMenu,
  FiX,
  FiGrid,
  FiLink,
  FiSettings,
  FiTrendingUp
} from 'react-icons/fi';
import InfinityModal from './InfinityModal';
import '../styles/Layout.css';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [infinityModalOpen, setInfinityModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: FiHome, label: 'Singularity' },
    { to: '/valuation', icon: FiTrendingUp, label: 'Valuation Report' },
    { to: '/things-on-plate', icon: FiMessageSquare, label: 'Things on my plate' },
    { to: '/saved-chats', icon: FiBookmark, label: 'Saved Chats' }
  ];

  return (
    <div className="layout">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <FiX /> : <FiMenu />}
        </button>
        <img src="/images/logo.svg" alt="Singularity" className="mobile-logo" />
      </div>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src="/images/logo.svg" alt="Singularity" className="sidebar-logo" />
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              end={item.to === '/'}
            >
              <item.icon className="nav-icon" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div 
            className="user-info clickable" 
            onClick={() => {
              setSidebarOpen(false);
              navigate('/profile');
            }}
            title="View Profile"
          >
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-startup">{user?.questionnaire?.productName || 'Startup'}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Right Panel - Future App Connections */}
      <aside className="right-panel">
        <div className="panel-icons">
          <button className="panel-icon-btn" title="Integrations (Coming Soon)">
            <FiGrid />
          </button>
          <button className="panel-icon-btn" title="Connections (Coming Soon)">
            <FiLink />
          </button>
          <button className="panel-icon-btn" title="Settings (Coming Soon)">
            <FiSettings />
          </button>
          <button 
            className="panel-icon-btn infinity-btn" 
            title="Infinity Stats"
            onClick={() => setInfinityModalOpen(true)}
          >
            <span className="infinity-icon-text">∞</span>
          </button>
        </div>
      </aside>

      {/* Infinity Stats Modal */}
      <InfinityModal 
        isOpen={infinityModalOpen} 
        onClose={() => setInfinityModalOpen(false)} 
      />

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default Layout;
