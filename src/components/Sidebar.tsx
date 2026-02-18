import { Link, useLocation } from 'react-router-dom';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/projects', label: 'Projekte', icon: '🎯' },
  { path: '/time', label: 'Zeiterfassung', icon: '⏱️' },
  { path: '/finance', label: 'Finanzen', icon: '💰' },
  { path: '/customers', label: 'Kunden', icon: '👥' },
  { path: '/maintenance', label: 'Wartung', icon: '🔧' },
  { path: '/reports', label: 'Reports', icon: '📈' },
  { path: '/settings', label: 'Einstellungen', icon: '⚙️' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">Romano ERP</h1>
        <p className="sidebar-subtitle">Business Management</p>
      </div>
      
      <nav>
        <ul className="sidebar-nav">
          {navItems.map((item) => (
            <li key={item.path} className="sidebar-nav-item">
              <Link
                to={item.path}
                className={`sidebar-nav-link ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}