import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { money } from '../utils/formatters'
import { useServices } from '../hooks/useServices'
import CircularCarousel from './CircularCarousel'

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

function ServiceGrid({ services }) {
  useRevealOnce()
  return (
    <div className="svc-grid">
      {services.map((s, i) => {
        const imgSrc =
          serviceImageUrl(s.image_url) ||
          `https://images.unsplash.com/${CAROUSEL_IMAGES[i % CAROUSEL_IMAGES.length]}?w=900&q=80&auto=format&fit=crop`
        return (
          <article className="svc-card reveal" key={s.id} style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
            <div className="svc-card-media">
              <img src={imgSrc} alt={s.name} loading="lazy" />
            </div>
            <span className="svc-kicker">{s.requires_inspection ? 'Inspection first' : 'Workshop service'}</span>
            <h3 className="svc-name">{s.name}</h3>
            <p className="svc-desc">{s.description || 'A careful workshop service with clear recommendations for your bicycle.'}</p>
            <div className="svc-foot">
              <span className="svc-price">From {money(s.starting_price)}</span>
              <span className="svc-dur">{s.estimated_minutes} min</span>
            </div>
            <Link className="svc-book" to={`/book?service=${s.id}`}>
              Book this service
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

function ServiceCarousel({ services }) {
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const items = services.map((s, i) => ({
    src: serviceImageUrl(s.image_url) || `https://images.unsplash.com/${CAROUSEL_IMAGES[i % CAROUSEL_IMAGES.length]}?w=900&q=80&auto=format&fit=crop`,
    alt: s.name,
    title: s.name,
    description: s.description || 'Adjustment and inspection of key bicycle systems; may require inspection.',
    subtitle: `From ${money(s.starting_price)}`,
    duration: `${s.estimated_minutes} min`,
  }))

  const cardWidth = containerWidth
    ? Math.min(580, Math.max(300, Math.round(containerWidth / 1.5)))
    : 520

  return (
    <div className="svc-carousel" ref={containerRef}>
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro="rise"
        cardWidth={cardWidth}
        aspectRatio={1}
        autoplay="step"
        interval={5}
        pauseOnHover={false}
        speed={14}
        captions
        captionPosition="bottom"
        cornerRadius={32}
        tilt={-5}
        gap={25}
        focusOnClick
      />
    </div>
  )
}

export default function ServiceList({ variant = 'grid' }) {
  const { services, error, loading } = useServices()

  if (error) return <p className="inline-err">{error}</p>
  if (loading) return <p className="muted">Loading services…</p>
  if (!services.length) return <p className="muted">No services listed yet.</p>

  return variant === 'carousel'
    ? <ServiceCarousel services={services} />
    : <ServiceGrid services={services} />
}
