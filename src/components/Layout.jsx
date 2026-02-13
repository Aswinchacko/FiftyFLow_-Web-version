import { Outlet, NavLink } from 'react-router-dom'
import { Icon } from './Icons'
import './Layout.css'

const navItems = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/transactions', icon: 'file', label: 'Transactions' },
  { path: '/add', icon: 'plus', label: 'Add' },
  { path: '/settings', icon: 'settings', label: 'Settings' },
]

export default function Layout() {
  return (
    <div className="layout">
      <main className="main-content">
        <Outlet />
      </main>
      <nav className="bottom-nav" role="navigation">
        {navItems.map(({ path, icon, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            aria-label={label}
          >
            <span className="nav-icon"><Icon name={icon} size={22} strokeWidth={2} /></span>
            <span className="nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
