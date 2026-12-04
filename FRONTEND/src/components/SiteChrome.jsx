import { Link } from 'react-router-dom'

function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
    </svg>
  )
}

function ContactIcon({ type }) {
  const paths = {
    email: <><path d="M3 5.5h18v13H3z" /><path d="m3 6 9 7 9-7" /></>,
    phone: <path d="M7.2 3.5 10 6.8 8.2 9a15.4 15.4 0 0 0 6.8 6.8l2.2-1.8 3.3 2.8-1.5 3.1c-.4.8-1.3 1.2-2.2 1C9.7 19.3 4.7 14.3 3.1 7.2c-.2-.9.2-1.8 1-2.2l3.1-1.5Z" />,
    instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none" /></>,
    facebook: <path d="M13.7 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.8v8h3.4Z" />,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{paths[type]}</svg>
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
  const socials = [
    { label: 'Instagram', href: 'https://www.instagram.com/legends.hub.7/', cta: 'Visit', icon: 'instagram' },
    { label: 'Facebook', href: 'https://www.facebook.com/legends.hub.7/', cta: 'Visit', icon: 'facebook' },
  ]
  return (
    <footer className="ftr">
      <div className="ftr-inner">
        <div className="ftr-identity">
          <div className="ftr-credentials">
            <strong>Palluh, Abdallah J.</strong>
            <span>Head Mechanic &amp; Student</span>
          </div>
        </div>
        <div className="ftr-contact">
          <span className="ftr-kicker">Talk to the mechanic</span>
          <div className="ftr-contact-links">
            <a className="ftr-email" href="mailto:abdallahpalluh@gmail.com"><span className="ftr-email-icon"><ContactIcon type="email" /></span><span><small>Gmail</small><strong>abdallahpalluh@gmail.com</strong></span><span className="ftr-arrow" aria-hidden="true">↗</span></a>
            <a className="ftr-email" href="tel:+639530450592"><span className="ftr-email-icon"><ContactIcon type="phone" /></span><span><small>Phone</small><strong>+63 953 045 0592</strong></span><span className="ftr-arrow" aria-hidden="true">↗</span></a>
            {socials.map(s => (
              <a className="ftr-email" key={s.label} href={s.href} target="_blank" rel="noreferrer"><span className="ftr-email-icon"><ContactIcon type={s.icon} /></span><span><small>{s.label}</small><strong>{s.cta} profile</strong></span><span className="ftr-arrow" aria-hidden="true">↗</span></a>
            ))}
          </div>
        </div>
      </div>
      <div className="ftr-bottom"><span>Professional bicycle repairs with honest, careful service.</span><span>By appointment</span></div>
    </footer>
  )
}

/* ── Service list ─────────────────────────────────────────── */
