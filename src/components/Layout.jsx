import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, GraduationCap,
  BookOpen, School, Menu, X, ChevronRight
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Siswa' },
  { to: '/teachers', icon: GraduationCap, label: 'Guru' },
  { to: '/classes', icon: School, label: 'Kelas' },
  { to: '/subjects', icon: BookOpen, label: 'Mata Pelajaran' },
]

const pageTitles = {
  '/': 'Dashboard',
  '/students': 'Manajemen Siswa',
  '/teachers': 'Manajemen Guru',
  '/classes': 'Manajemen Kelas',
  '/subjects': 'Mata Pelajaran',
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Overlay mobile */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 40, backdropFilter: 'blur(2px)'
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 240, background: 'var(--navy-2)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0,
        zIndex: 50,
        transform: open ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(.4,0,.2,1)',
        '@media(min-width:768px)': { transform: 'translateX(0)' }
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--amber)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <School size={20} color="#0f1923" />
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
              Admin
            </div>
            <div style={{ color: 'var(--amber)', fontSize: 11, fontWeight: 500, letterSpacing: '0.08em' }}>
              SEKOLAH
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: 'var(--text-2)', padding: 4, display: 'block'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav style={{ padding: '12px 10px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.1em', padding: '8px 10px 6px' }}>
            MENU
          </div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8,
                textDecoration: 'none', marginBottom: 2,
                color: isActive ? 'var(--amber)' : 'var(--text-2)',
                background: isActive ? 'var(--amber-dim)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s',
                fontSize: 14,
              })}
            >
              <Icon size={17} />
              {label}
              {location.pathname === to && (
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.6 }} />
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--border)',
          fontSize: 11, color: 'var(--text-3)'
        }}>
          © 2025 Admin Sekolah
        </div>
      </aside>

      {/* Main */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        marginLeft: 0, minWidth: 0
      }}>
        {/* Topbar */}
        <header style={{
          height: 56, background: 'var(--navy-2)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center',
          padding: '0 20px', gap: 16,
          position: 'sticky', top: 0, zIndex: 30
        }}>
          <button
            onClick={() => setOpen(true)}
            style={{
              background: 'none', border: 'none',
              color: 'var(--text-2)', padding: 6, borderRadius: 6,
              display: 'flex', alignItems: 'center'
            }}
          >
            <Menu size={20} />
          </button>
          <h2 style={{
            fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 600
          }}>
            {pageTitles[location.pathname] || 'Admin Sekolah'}
          </h2>
          <div style={{
            marginLeft: 'auto',
            width: 32, height: 32, borderRadius: '50%',
            background: 'var(--amber)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            color: 'var(--navy)', fontWeight: 700, fontSize: 13
          }}>
            A
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '24px 20px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
