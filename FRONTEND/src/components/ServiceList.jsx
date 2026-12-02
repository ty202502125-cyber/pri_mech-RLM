import { useEffect, useState } from 'react'
import api from '../services/api'
import { money } from '../utils/formatters'
import { gsap } from 'gsap'

export default function ServiceList() {
  const [services, setServices] = useState([])
  const [error, setError]       = useState('')
  useEffect(() => {
    api.get('/services')
      .then(({ data }) => setServices(data.services))
      .catch(() => setError('Could not load services. Check that the API and database are running.'))
  }, [])

  // Hover ripple effect on service cards
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const cards = document.querySelectorAll('.svc-card')
    if (!cards.length) return

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -8,
          duration: 0.3,
          ease: 'power2.out',
        })
      })

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          y: 0,
          duration: 0.3,
          ease: 'power2.out',
        })
      })
    })

    return () => {
      cards.forEach(card => {
        card.removeEventListener('mouseenter', () => {})
        card.removeEventListener('mouseleave', () => {})
      })
    }
  }, [])

  // Staggered entrance animation
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    gsap.from('.svc-card', {
      y: 40,
      opacity: 0,
      scale: 0.95,
      duration: 0.5,
      ease: 'power3.out',
      stagger: 0.1,
    })
  }, [])

  return (
    <div className="svc-grid">
      {services.map(s => (
        <article className="svc-card" key={s.id}>
          <span className="svc-name">{s.name}</span>
          <p className="svc-desc">{s.description}</p>
          <div className="svc-foot">
            <span className="svc-price">From {money(s.starting_price)}</span>
            <span className="svc-dur">{s.estimated_minutes} min</span>
          </div>
        </article>
      ))}
      {error && <p className="inline-err">{error}</p>}
      {!error && !services.length && <p className="muted">Loading services…</p>}
    </div>
  )
}

/* ── Mechanic data ────────────────────────────────────────── */
