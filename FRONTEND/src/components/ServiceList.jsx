import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { money } from '../utils/formatters'
import { useServices } from '../hooks/useServices'
import CircularGallery from './CircularGallery'

const CAROUSEL_IMAGES = [
  'photo-1506744038136-46273834b3fb',
  'photo-1524504388940-b1c1722653e1',
  'photo-1486406146926-c627a92ad1ab',
  'photo-1502680390469-be75c86b636f',
  'photo-1487958449943-2429e8be8625',
  'photo-1509631179647-0177331693ae',
  'photo-1519681393784-d120267933ba',
  'photo-1485968579580-b6d095142e6e',
  'photo-1493246507139-91e8fad9978e',
  'photo-1511818966892-d7d671e672a2',
]

function useRevealOnce() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.svc-grid .reveal'))
    if (!nodes.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(node => node.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])
}

function WrenchMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  )
}

function ServiceGrid({ services }) {
  useRevealOnce()
  return (
    <div className="svc-grid">
      {services.map((s, i) => {
        /* Only real uploaded/service photos render; services without one get a
           themed index tile (stock CAROUSEL_IMAGES are landscapes unrelated to
           the service and read as placeholder filler in the grid). */
        const imgSrc = serviceImageUrl(s.image_url)
        const index = String(i + 1).padStart(2, '0')
        return (
          <article className="svc-card reveal" key={s.id} style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
            <div className="svc-card-media">
              {imgSrc ? (
                <img src={imgSrc} alt={s.name} loading="lazy" />
              ) : (
                <div className="svc-card-fallback" aria-hidden="true">
                  <div className="svc-card-fallback-inner">
                    <span className="svc-card-fallback-index">{index}</span>
                    <WrenchMark />
                  </div>
                </div>
              )}
            </div>
            <div className="svc-top">
              <span className="svc-kicker">{s.requires_inspection ? 'Inspection first' : 'Workshop service'}</span>
              <span className="svc-index">{index}</span>
            </div>
            <h3 className="svc-name">{s.name}</h3>
            <p className="svc-desc">{s.description || 'A careful workshop service with clear recommendations for your bicycle.'}</p>
            <div className="svc-foot">
              <span className="svc-price"><small>From</small>{money(s.starting_price)}</span>
              <span className="svc-dur">{s.estimated_minutes} min</span>
            </div>
            <Link className="btn btn-outline btn-sm svc-book-btn" to={`/book?service=${s.id}`}>
              Book this service
              <span className="svc-book-arrow" aria-hidden="true">â†’</span>
            </Link>
          </article>
        )
      })}
    </div>
  )
}

function serviceImageUrl(value) {
  if (!value || /^https?:\/\//i.test(value) || !value.startsWith('/uploads/')) return value
  const apiOrigin = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/api\/?$/, '')
  return `${apiOrigin}${value}`
}

function ServiceCarousel({ services, dark }) {
  const items = services.map((s, i) => ({
    image: serviceImageUrl(s.image_url) || `https://images.unsplash.com/${CAROUSEL_IMAGES[i % CAROUSEL_IMAGES.length]}?w=900&q=80&auto=format&fit=crop`,
    alt: s.name,
    text: s.name,
    description: s.description || 'A careful workshop service with clear recommendations for your bicycle.',
    price: money(s.starting_price),
    duration: `${s.estimated_minutes} min`,
    inspection: s.requires_inspection
  }))

  return (
    <div className="svc-carousel">
      <CircularGallery
        items={items}
        bend={3}
        textColor={dark ? '#ffffff' : '#17181d'}
        borderRadius={0.05}
        font='700 30px "Sora", sans-serif'
        scrollEase={0.05}
        itemSize={1}
        itemAspect={0.78}
        gap={0.26}
        wave={1}
        fadeEdges={0.12}
        shadow={0.25}
        scrollSpeed={2}
        autoScroll={0}
        snap
        grayscale={false}
        showTitles
        openOnClick
        intro
      />
    </div>
  )
}

export default function ServiceList({ variant = 'grid', dark }) {
  const { services, error, loading } = useServices()

  if (error) return <p className="inline-err">{error}</p>
  if (loading) return <p className="muted">Loading servicesÃ¢â‚¬Â¦</p>
  if (!services.length) return <p className="muted">No services listed yet.</p>

  return variant === 'carousel'
    ? <ServiceCarousel services={services} dark={dark} />
    : <ServiceGrid services={services} />
}




