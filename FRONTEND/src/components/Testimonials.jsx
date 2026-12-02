import { TESTIMONIALS } from '../data/mechanic'
import { useEffect } from 'react'
import { gsap } from 'gsap'

export default function Testimonials() {
  // Star rating hover glow effect
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const stars = document.querySelectorAll('.testi-stars span')
    if (!stars.length) return

    stars.forEach(star => {
      star.addEventListener('mouseenter', () => {
        gsap.to(star, { 
          filter: 'brightness(1.5) drop-shadow(0 0 10px rgba(255,215,0,0.8))',
          duration: 0.3 
        })
      })

      star.addEventListener('mouseleave', () => {
        gsap.to(star, { 
          filter: 'brightness(1)',
          duration: 0.3 
        })
      })
    })

    return () => {
      stars.forEach(star => {
        star.removeEventListener('mouseenter', () => {})
        star.removeEventListener('mouseleave', () => {})
      })
    }
  }, [])

  // Testimonial card entrance and hover
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const cards = document.querySelectorAll('.testi-card')
    if (!cards.length) return

    // Staggered entrance
    gsap.from(cards, {
      y: 30,
      opacity: 0,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.15,
    })

    // Hover lift effect
    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, { y: -10, duration: 0.3, ease: 'power2.out' })
      })
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out' })
      })
    })

    return () => {
      cards.forEach(card => {
        card.removeEventListener('mouseenter', () => {})
        card.removeEventListener('mouseleave', () => {})
      })
    }
  }, [])

  return (
    <section className="testi-section">
      <div className="testi-col">
        <div className="testi-hd">
          <div>
            <span className="eyebrow">What riders say</span>
            <h2 className="section-h2">Customers who <mark>came back.</mark></h2>
          </div>
          <div className="rating-block">
            <span className="rating-num">4.9</span>
            <span className="rating-stars">★★★★★</span>
            <p className="rating-label">from 60+ verified reviews</p>
          </div>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map(t => (
            <article className="testi-card" key={t.id}>
              <div className="testi-stars" aria-label={`${t.rating} stars`}>{'★'.repeat(t.rating)}</div>
              <blockquote className="testi-quote">{t.text}</blockquote>
              <footer className="testi-footer">
                <div className="testi-av" aria-hidden="true">{t.name[0]}</div>
                <div>
                  <strong className="testi-name">{t.name}</strong>
                  <span className="testi-ride">{t.ride}</span>
                  <span className="testi-svc">{t.service}</span>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Home ─────────────────────────────────────────────────── */
