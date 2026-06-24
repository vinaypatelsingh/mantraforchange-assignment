import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  Building2,
  MapPin,
  FileText,
  BookOpen,
  Sparkles,
  Upload,
  TrendingUp,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/risk', label: 'Risk Analysis', icon: AlertTriangle },
  { to: '/districts', label: 'Districts', icon: Building2 },
  { to: '/blocks', label: 'Blocks', icon: MapPin },
  { to: '/review', label: 'Program Review', icon: FileText },
  { to: '/grants', label: 'Grants', icon: BookOpen },
  { to: '/reports', label: 'AI Reports', icon: Sparkles },
  { to: '/import', label: 'Import CSV', icon: Upload },
];

export function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0b1120' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          background: '#0f172a',
          borderRight: '1px solid #1e293b',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 50,
          overflowY: 'auto',
        }}
      >
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <TrendingUp size={18} color="white" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.2 }}>
                Mantra4Change
              </p>
              <p style={{ margin: 0, fontSize: 11, color: '#64748b', lineHeight: 1.2 }}>
                PBL Intelligence
              </p>
            </div>
          </div>
        </div>

        {/* Nav section label */}
        <p
          style={{
            margin: '8px 20px 6px',
            fontSize: 10,
            fontWeight: 600,
            color: '#475569',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Navigation
        </p>

        {/* Nav links */}
        <nav style={{ padding: '0 10px', flex: 1 }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              style={{ marginBottom: 2 }}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #1e293b' }}>
          <p style={{ margin: 0, fontSize: 11, color: '#475569' }}>
            PBL Program Intelligence v1.0
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: '#334155' }}>
            Mantra4Change © 2025
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main
        style={{
          flex: 1,
          marginLeft: 240,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
