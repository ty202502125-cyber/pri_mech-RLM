import { Link } from 'react-router-dom'

function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
    </svg>
  )
}

/* ── Header ───────────────────────────────────────────────── */
export function Header({ user, onLogout }) {
  return (
    <header className="hdr">
      <div className="hdr-inner">
        <Link className="brand" to="/">
          <span className="brand-icon"><WrenchIcon /></span>
          <span>
            <span className="brand-name">Spokes</span>
            <small className="brand-sub">Independent Bicycle Service</small>
          </span>
        </Link>
        <nav className="hdr-nav">
          <Link to="/services">Services</Link>
          <a href="/#mechanic">Mechanic</a>
          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/account'}>
                {user.role === 'admin' ? 'Workshop' : 'My bookings'}
              </Link>
              <button className="hdr-nav-btn" onClick={onLogout}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

/* ── Footer ───────────────────────────────────────────────── */
export function Footer() {
  return (
    <footer className="ftr">
      <div className="ftr-inner">
        <Link className="brand ftr-brand" to="/">
          <span className="brand-icon"><WrenchIcon /></span>
          <span>
            <span className="brand-name">Spokes</span>
            <small className="brand-sub">Zamboanga City</small>
          </span>
        </Link>
        <div className="ftr-right">
          <span>Service by appointment only</span>
          <span>Thoughtful repairs. More miles together.</span>
        </div>
      </div>
    </footer>
  )
}

/* ── Service list ─────────────────────────────────────────── */
