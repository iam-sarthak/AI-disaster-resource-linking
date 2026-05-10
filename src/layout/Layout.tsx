import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/matcher', label: 'Find resources' },
  { to: '/mcp', label: 'MCP & architecture' },
]

export function Layout() {
  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand" end>
            <span className="brand-mark" aria-hidden />
            <span className="brand-text">
              <span className="brand-title">Relief Matcher</span>
              <span className="brand-sub">AI disaster resource linking</span>
            </span>
          </NavLink>
          <nav className="site-nav" aria-label="Primary">
            {nav.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                end={to === '/'}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          Demo product — not connected to live emergency services. In production, wire inventories to verified MCP-backed
          sources and official APIs.
        </p>
      </footer>
    </div>
  )
}
