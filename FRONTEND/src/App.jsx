import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import api from './services/api'
import RepairWorkspace from './components/RepairWorkspace'
import CompletionPhoto from './components/CompletionPhoto'
import ServiceList from './components/ServiceList'
import { useServices } from './hooks/useServices'
import useEmblaCarousel, { CarouselDots, CarouselCounter } from '@animate-ui/react/primitives/carousel'
import ShapeWaves from './ShapeWaves'
import FluxLines from './FluxLines'
import DepthCarousel from './components/DepthCarousel'
import Marquee from './components/Marquee'
import AccordionGallery from './components/AccordionGallery'
import GooeyNav from './components/GooeyNav'
import HoverInteraction from './components/HoverInteraction'
import GlideSelect from './components/GlideSelect'
import SpotlightCard from './components/SpotlightCard'
import BorderBeam from './components/BorderBeam'
import SwipeRow from './components/SwipeRow'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons'
import SquishSwitch from './components/SquishSwitch'
import Folder from './components/Folder'
import ProfileCard from './components/ProfileCard'
import WorkshopAnalytics, { RollingNumber, formatHours } from './components/WorkshopAnalytics'
import CardSwap from './components/CardSwap'
import FoldText from './components/FoldText'
import DotField from './components/DotField'
import Stepper, { Step } from './components/Stepper'
import mechanicPortrait from './assets/palluh.png'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

/* ── Formatters ───────────────────────────────────────────── */
const money = (v) =>
  new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(v || 0))
const dt = (v) =>
  v ? new Date(v).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Awaiting confirmation'
const fileAsDataUrl = file => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(new Error('Could not read the selected image.'))
  reader.readAsDataURL(file)
})
const mediaUrl = value => {
  if (!value || /^https?:\/\//i.test(value) || !value.startsWith('/uploads/')) return value
  const apiOrigin = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/api\/?$/, '')
  return `${apiOrigin}${value}`
}
const showcasePhotoUrl = id => `${(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')}/showcase/photos/${id}`
const jsonArray = value => {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string') return []
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : [] } catch { return [] }
}

const CITY = 'Zamboanga City'
const CURRENT_YEAR = new Date().getFullYear()
const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
const WORKSHOP_TIME_ZONE = 'Asia/Manila'
const workshopDateKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: WORKSHOP_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date)
  const values = Object.fromEntries(parts.filter(part => part.type !== 'literal').map(part => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}
const workshopTimeLabel = value => new Intl.DateTimeFormat([], {
  timeZone: WORKSHOP_TIME_ZONE, hour: 'numeric', minute: '2-digit',
}).format(new Date(value))

/* ── Animation + interaction config ───────────────────────── */
const ANIMATION_CONFIG = {
  cursorSpotlight: true,
  shuffleEnabled: true,
  shuffleIntervalMs: 4500,
}

/* ── Wrench icon ──────────────────────────────────────────── */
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

/* ── Password visibility icons ────────────────────────────── */
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.3 17.3 0 0 1-2.2 3.2M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a10.9 10.9 0 0 0 4.4-.9" />
      <path d="m3 3 18 18" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  )
}

/* ── Header ───────────────────────────────────────────────── */
function Header({ user, onLogout, dark, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  // Mobile navbar uses its two-row layout at ≤720px — calmer, faster gooey
  // motion there (fewer particles, shorter morph, no hover blob); desktop
  // keeps the full animation values below.
  const [compactNav, setCompactNav] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    const onChange = event => setCompactNav(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
    { label: 'Mechanic', to: { pathname: '/', hash: '#mechanic' } },
    user
      ? { label: user.role === 'admin' ? 'Workshop' : 'My bookings', to: user.role === 'admin' ? '/admin' : '/account' }
      : { label: 'Sign in', to: '/login' },
  ]
  const activeIndex =
    pathname === '/services' || pathname === '/book' ? 1
    : pathname === '/' && hash === '#mechanic' ? 2
    : (user && (pathname === '/account' || pathname === '/admin')) ||
        (!user && ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(pathname)) ? 3
    : 0
  return (
    <header className={`hdr ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="hdr-inner">
        <Link className="brand" to="/">
          <span className="brand-icon"><WrenchIcon /></span>
          <span>
            <span className="brand-name">Spokes</span>
          </span>
        </Link>
        <GooeyNav
          className="hdr-gooey"
          ariaLabel="Primary"
          items={navItems}
          activeIndex={activeIndex}
          initialActiveIndex={activeIndex}
          theme={dark ? 'dark' : 'light'}
          size="md"
          frame
          particleCount={compactNav ? 6 : 15}
          spread={compactNav ? 32 : 56}
          animationTime={compactNav ? 380 : 600}
          timeVariance={compactNav ? 80 : 300}
          gooeyness={compactNav ? 0.35 : 0.5}
          wobble={compactNav ? 0.25 : 0.5}
          hoverEffect={!compactNav}
        />
        <div className="hdr-actions">
          {user ? (
            <button className="hdr-nav-btn" onClick={onLogout}>Sign out</button>
          ) : (
            <Link className="btn btn-primary btn-sm" to="/register">Get started</Link>
          )}
          <span title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            <SquishSwitch
              className="theme-squish"
              checked={dark}
              onChange={() => onToggleTheme()}
              ariaLabel={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              width={compactNav ? 44 : 56}
              height={compactNav ? 24 : 30}
              radius={compactNav ? 12 : 15}
              trackColor="#23252b"
              trackOnColor="#f5f5f5"
              thumbColor="#a8aebc"
              thumbOnColor="#14161b"
            />
          </span>
        </div>
      </div>
    </header>
  )
}

/* ── Footer ───────────────────────────────────────────────── */
function Footer() {
  const socials = [
    { label: 'Instagram', href: 'https://www.instagram.com/legends.hub.7/', cta: 'Visit', icon: 'instagram' },
    { label: 'Facebook', href: 'https://www.facebook.com/legends.hub.7/', cta: 'Visit', icon: 'facebook' },
  ]
  return (
    <footer className="ftr" id="site-footer">
      <div className="ftr-inner">
        <div className="ftr-contact">
          <span className="ftr-kicker">Talk to the mechanic</span>
          <div className="ftr-contact-links">
          <a className="ftr-email" href="mailto:abdallahpalluh@gmail.com">
            <span className="ftr-email-icon ftr-email-icon--static" aria-hidden="true"><ContactIcon type="email" /></span>
            <HoverInteraction icon={<span className="ftr-email-icon"><ContactIcon type="email" /></span>}>
              <span>
                <small>Gmail</small>
                <strong>abdallahpalluh@<wbr />gmail.com</strong>
              </span>
            </HoverInteraction>
            <span className="ftr-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="ftr-email" href="tel:+639530450592">
            <span className="ftr-email-icon ftr-email-icon--static" aria-hidden="true"><ContactIcon type="phone" /></span>
            <HoverInteraction icon={<span className="ftr-email-icon"><ContactIcon type="phone" /></span>}>
              <span>
                <small>Phone</small>
                <strong>+63 953 045 0592</strong>
              </span>
            </HoverInteraction>
            <span className="ftr-arrow" aria-hidden="true">↗</span>
          </a>
          {socials.map(s => (
            <a className="ftr-email" key={s.label} href={s.href} target="_blank" rel="noreferrer">
              <span className="ftr-email-icon ftr-email-icon--static" aria-hidden="true"><ContactIcon type={s.icon} /></span>
              <HoverInteraction icon={<span className="ftr-email-icon"><ContactIcon type={s.icon} /></span>}>
                <span>
                  <small>{s.label}</small>
                  <strong>{s.cta} profile</strong>
                </span>
              </HoverInteraction>
              <span className="ftr-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
          </div>
        </div>
      </div>
      <div className="ftr-bottom">
        <span>Careful bicycle repairs, clear options, and a better ride home.</span>
        <span>© {CURRENT_YEAR} Palluh, Abdallah J. · By appointment</span>
      </div>
    </footer>
  )
}

function CursorEffects() {
  const cursorRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches) return undefined
    const cursor = cursorRef.current
    const ring = ringRef.current
    if (!cursor || !ring) return undefined

    let raf = 0, tx = -100, ty = -100, rx = -100, ry = -100, cx = -100, cy = -100
    const ringEase = reducedMotion.matches ? 0.24 : 0.14
    const dotEase = reducedMotion.matches ? 0.5 : 0.32
    document.body.classList.add('cursor-effects-enabled')
    const render = () => {
      rx += (tx - rx) * ringEase
      ry += (ty - ry) * ringEase
      cx += (tx - cx) * dotEase
      cy += (ty - cy) * dotEase
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      if (ANIMATION_CONFIG.cursorSpotlight) {
        document.body.style.setProperty('--cursor-x', `${tx}px`)
        document.body.style.setProperty('--cursor-y', `${ty}px`)
      }
      raf = window.requestAnimationFrame(render)
    }
    raf = window.requestAnimationFrame(render)

    const move = event => { tx = event.clientX; ty = event.clientY }
    const updateTarget = event => {
      const target = event.target instanceof Element
        ? event.target.closest('a, button, input, select, textarea, label, [role="button"]')
        : null
      document.body.classList.toggle('cursor-over-target', Boolean(target))
      document.body.classList.toggle('cursor-native', Boolean(target?.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]')))
    }
    const down = () => document.body.classList.add('cursor-press')
    const up = () => document.body.classList.remove('cursor-press')
    const hide = () => document.body.classList.add('cursor-hidden')
    const show = () => document.body.classList.remove('cursor-hidden')

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    window.addEventListener('pointerover', updateTarget, { passive: true })
    window.addEventListener('pointerout', updateTarget, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    document.documentElement.addEventListener('pointerenter', show)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointerover', updateTarget)
      window.removeEventListener('pointerout', updateTarget)
      document.documentElement.removeEventListener('pointerleave', hide)
      document.documentElement.removeEventListener('pointerenter', show)
      document.body.classList.remove('cursor-effects-enabled', 'cursor-over-target', 'cursor-native', 'cursor-hidden', 'cursor-press')
      document.body.style.removeProperty('--cursor-x')
      document.body.style.removeProperty('--cursor-y')
    }
  }, [])

  return <div className="cursor-effects" aria-hidden="true">
    <span ref={ringRef} className="cursor-effects-ring" />
    <span ref={cursorRef} className="cursor-effects-dot" />
  </div>
}

/* Thin scroll-progress rail — reads the page, never competes with it. */
function ScrollProgress() {
  const barRef = useRef(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`
    }
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return <div className="scroll-progress" aria-hidden="true"><span ref={barRef} /></div>
}

/* ── Service list ─────────────────────────────────────────── */
function HeroServicePreview() {
  const { services, error, loading } = useServices()
  if (error) return <p className="hero-service-empty">{error}</p>
  if (loading) return <p className="hero-service-empty">Loading services…</p>
  if (!services.length) return <p className="hero-service-empty">Explore workshop services for current options and pricing.</p>
  const popular = services.filter(service => Number(service.preference_count || 0) > 0)
  const visibleServices = (popular.length ? popular : services).slice(0, 4)
  return visibleServices.map(service => (
    <div className="hero-svc-row" key={service.id}>
      <span className="hero-svc-name">{service.name}</span>
      <span className="hero-svc-price">From {money(service.starting_price)}</span>
    </div>
  ))
}

const BIKE_CATEGORIES = ['Road bike', 'Mountain bike', 'Gravel bike', 'City / commuter bike','Fixed gear', 'Folding bike', 'Other']

/* ── Mechanic section ─────────────────────────────────────── */
function CertificateCard({ certificate }) {
  const image = mediaUrl(certificate.image_url)
  const year = certificate.year || new Date().getFullYear()
  return (
    <article className='cert-card'>
      <figure className='cert-image-wrapper'>
        <PortfolioImage className='cert-image' src={image} alt={certificate.title + ' certificate'} />
      </figure>
      <div className='cert-content'>
        <span className='cert-badge'>{certificate.body}</span>
        <h4 className='cert-name'>{certificate.title}</h4>
        <span className='cert-open'>View details</span>
      </div>
      <footer className='cert-footer'>
        <span className='cert-year'>{year}</span>
      </footer>
    </article>
  )
}

function PortfolioImage({ src, alt, className = '', loading = 'lazy', fallbackLabel = '' }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  return (
    <><button type="button" className={`portfolio-image-frame ${className} ${loaded ? 'is-loaded' : ''}`} aria-label={`View ${alt}`} onClick={() => loaded && setOpen(true)} aria-busy={!loaded && !failed}>
      {!loaded && !failed && <span className='portfolio-image-skeleton' aria-hidden='true' />}
      {failed
        ? <span className='portfolio-image-fallback'>{fallbackLabel || 'Image unavailable'}</span>
        : <img className='portfolio-image-element' src={src} alt={alt} loading={loading} fetchPriority={loading === 'eager' ? 'high' : undefined} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
    </button>{open && <ImageLightbox src={src} alt={alt} onClose={() => setOpen(false)} />}</>
  )
}

function ImageLightbox({ src, alt, onClose }) {
  useEffect(() => { const close = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close) }, [onClose])
  return createPortal(
    <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button type="button" className="image-lightbox-close" onClick={onClose} aria-label="Close image">×</button>
      <img src={src} alt={alt} onClick={e => e.stopPropagation()} />
    </div>,
    document.body
  )
}

/* Skills & specialties — deck-of-cards carousel.
   Powered by @animate-ui/react/primitives/carousel (Embla) for the scale/visible
   deck effect + dots/counter. ImageLightbox is portaled to body, so slide
   transforms are safe. Auto-advances every 3s; pauses on hover/focus or user toggle. */
function SkillsCarousel({ items, highlighted = false }) {
  const AUTO_TURN_MS = 3000
  const [paused, setPaused] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [active, setActive] = useState(0)
  const reducedRef = useRef(false)
  const count = items.length
  const preferredVisible = () => {
    if (typeof window === 'undefined') return 3
    if (window.matchMedia('(max-width: 719px)').matches) return 1
    if (window.matchMedia('(max-width: 1079px)').matches) return 2
    return 3
  }
  const [visible, setVisible] = useState(() => Math.min(preferredVisible(), count))
  const canLoop = count > visible
  const scale = 0.82

  useEffect(() => {
    const update = () => setVisible(Math.min(preferredVisible(), count))
    update()
    const small = window.matchMedia('(max-width: 719px)')
    const medium = window.matchMedia('(max-width: 1079px)')
    const onChange = () => update()
    small.addEventListener('change', onChange)
    medium.addEventListener('change', onChange)
    return () => {
      small.removeEventListener('change', onChange)
      medium.removeEventListener('change', onChange)
    }
  }, [count])

  const [carouselRef, api] = useEmblaCarousel({
    loop: canLoop,
    align: 'center',
    containScroll: false,
    scale,
    visible,
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedRef.current = mq.matches
    const onChange = event => { reducedRef.current = event.matches }
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', onChange) }
  }, [])

  useEffect(() => {
    if (!api) return
    const onSelect = () => setActive(api.selectedScrollSnap())
    onSelect()
    api.on('select', onSelect)
    api.on('reInit', onSelect)
    return () => { api.off('select', onSelect); api.off('reInit', onSelect) }
  }, [api])

  useEffect(() => {
    if (!api || count < 2) return
    const id = setInterval(() => {
      if (paused || userPaused) return
      const instant = reducedRef.current
      if (api.canScrollNext()) api.scrollNext(instant)
      else api.scrollTo(0, instant)
    }, AUTO_TURN_MS)
    return () => clearInterval(id)
  }, [api, paused, userPaused, count])

  const onKeyDown = event => {
    if (!api) return
    if (event.key === 'ArrowRight') { event.preventDefault(); api.scrollNext() }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); api.scrollPrev() }
    else if (event.key === 'Home') { event.preventDefault(); api.scrollTo(0) }
    else if (event.key === 'End') { event.preventDefault(); api.scrollTo(count - 1) }
  }

  return (
    <section className={'mech-skills specialty-showcase specialty-deck' + (highlighted ? ' is-hl-target' : '')} id='mech-specialties' tabIndex={-1}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <header className="specialty-head">
        <div className="specialty-head-text">
          <span className="mech-block-h">Skills &amp; specialties</span>
          <p>Workshop expertise and services.</p>
        </div>
        <div className="specialty-head-side">
          <span className="specialty-count" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          {count > 1 && (
            <div className="specialty-controls" role="group" aria-label="Carousel controls">
              <button type="button" className="specialty-nav specialty-auto" aria-label={userPaused ? 'Resume automatic rotation' : 'Pause automatic rotation'} aria-pressed={userPaused} title={userPaused ? 'Resume automatic rotation' : 'Pause automatic rotation'} onClick={() => setUserPaused(value => !value)}>{userPaused ? '▶' : '⏸'}</button>
              <button type="button" className="specialty-nav" aria-label="Previous specialty" onClick={() => api?.scrollPrev()}>‹</button>
              <button type="button" className="specialty-nav" aria-label="Next specialty" onClick={() => api?.scrollNext()}>›</button>
            </div>
          )}
        </div>
      </header>

      <div className="specialty-deck-shell" data-slot="carousel" role="region" aria-roledescription="carousel" aria-label="Skills and specialties" tabIndex={0} onKeyDown={onKeyDown}>
        <div className="specialty-deck-viewport" ref={carouselRef}>
          <div className="specialty-deck-track">
            {items.map((expertise, index) => (
              <div key={`${expertise.area}-${index}`} className="specialty-deck-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${count}: ${expertise.area}`}>
                <article className={'specialty-card specialty-deck-card' + (index === active ? ' is-active' : '')}>
                  {expertise.image && <div className="specialty-media"><PortfolioImage className="expertise-photo" src={mediaUrl(expertise.image)} alt={expertise.area} /></div>}
                  <div className="specialty-card-body">
                    <span className="specialty-area">{expertise.area}</span>
                    <p className="specialty-detail">{expertise.detail}</p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {count > 1 && (
          <div className="specialty-deck-meta">
            <CarouselDots className="specialty-animate-dots" />
            <CarouselCounter className="specialty-animate-counter" format={(current, total) => <>{current} / {total}</>} />
          </div>
        )}
      </div>
    </section>
  )
}

function CredentialFolder({ label, items, color = '#3d8bff' }) {
  const [preview, setPreview] = useState(null)
  const folderItems = items.map(item => ({
    image: item.image,
    title: item.title,
    description: item.body || item.year || 'Workshop credential'
  }))

  return <>
    <div className="credential-folder" aria-label={`${label} folder`}>
      <Folder
        label={label}
        items={folderItems}
        mode="book"
        variant="glass"
        layout="spread"
        color={color}
        paperColor="#ffffff"
        tabPosition="right"
        openOn="click"
        size={1.28}
        frost={0.18}
        tilt={0.5}
        speed={1}
        bounce={0.3}
        peek
        intro
        draggable
        zoomOnClick
        theme="dark"
        onItemClick={(_, index) => setPreview(items[index])}
      />
    </div>
    {preview && createPortal(<div className="cert-lightbox" role="dialog" aria-modal="true" aria-label={`${preview.title || label} preview`} onClick={() => setPreview(null)}>
      <button type="button" className="cert-lightbox__close" onClick={event => { event.stopPropagation(); setPreview(null) }} aria-label="Close preview">×</button>
      <figure className="cert-lightbox__figure" onClick={event => event.stopPropagation()}>
        {preview.image && <img src={preview.image} alt={preview.alt || preview.title || `${label} preview`} />}
        <figcaption>
          {preview.body && <span className="cert-lightbox__provider">{preview.body}</span>}
          {preview.title && <strong>{preview.title}</strong>}
          {preview.year && <span className="cert-lightbox__year">{preview.year}</span>}
        </figcaption>
      </figure>
    </div>, document.body)}
  </>
}

function MechanicSection({ dark }) {
  const [profile, setProfile] = useState(null)
  const [builds, setBuilds] = useState([])
  const [displayCerts, setDisplayCerts] = useState([])
  const [showcasePhotos, setShowcasePhotos] = useState([])
  const [showcaseCount, setShowcaseCount] = useState(0)
  const [bookingEnabled, setBookingEnabled] = useState(null)
  const [hlTarget, setHlTarget] = useState(null)
  const hlFlashTimer = useRef(null)
  // Showcase pictures enlarge ~70% on mobile only (≤720px); desktop keeps
  // the original 620×460 cards. Animation props are identical either way.
  const [compactShowcase, setCompactShowcase] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    const onChange = event => setCompactShowcase(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  // Featured builds gallery goes vertical on phones (≤520px, matching the
  // AccordionGallery CSS breakpoint); tap/focus expands a panel.
  const [compactBuilds, setCompactBuilds] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 520px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 520px)')
    const onChange = event => setCompactBuilds(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  // Stable order (no shuffling) so gallery panels don't swap under hover.
  const galleryItems = builds
    .filter(build => build.image_url)
    .map(build => ({
      image: mediaUrl(build.image_url),
      label: build.title,
      nickname: build.owner_name || '',
      socialUrl: build.social_url || undefined,
      alt: build.owner_name ? `${build.title} — ${build.owner_name}'s bike` : build.title,
    }))
  useEffect(() => () => window.clearTimeout(hlFlashTimer.current), [])
  useEffect(() => {
    api.get('/mechanic-profile').then(({ data }) => setProfile(data.profile)).catch(() => setProfile(null))
    api.get('/builds').then(({ data }) => { setBuilds(data.builds) }).catch(() => {})
    api.get('/certifications').then(({ data }) => setDisplayCerts(data.certifications)).catch(() => {})
    api.get('/showcase').then(({ data }) => { setShowcasePhotos(data.photos || []); setShowcaseCount(Number(data.completed_count || 0)) }).catch(() => {})
    const checkBookingStatus = () => api.get('/booking-status').then(({ data }) => setBookingEnabled(data.enabled)).catch(() => setBookingEnabled(null))
    checkBookingStatus()
    const timer = window.setInterval(checkBookingStatus, 30000)
    return () => window.clearInterval(timer)
  }, [])
  // Shuffle certificates on an interval (configurable). Featured builds keep
  // a stable order for the accordion gallery (no swapping under hover).
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !ANIMATION_CONFIG.shuffleEnabled) return undefined
    const shuffle = (list) => {
      const next = [...list]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      return next
    }
    const id = window.setInterval(() => {
      setDisplayCerts(prev => (prev.length > 1 ? shuffle(prev) : prev))
    }, ANIMATION_CONFIG.shuffleIntervalMs)
    return () => window.clearInterval(id)
  }, [])

  // "Bicycles serviced" jumps to the serviced-bike showcase (falling back to
  // featured builds when no showcase photos are published); "Service
  // specialties" jumps to the skills & specialties carousel. The target
  // section is ring-highlighted on hover/focus and after the jump.
  const highlightLink = (highlight) => {
    const sub = String(highlight?.sub || '').toLowerCase()
    if (sub.includes('bicycle') && sub.includes('serviced')) return { kind: 'serviced', hint: 'View serviced bicycles' }
    if (sub.includes('specialt')) return { kind: 'specialties', hint: 'View service specialties' }
    return null
  }
  const goToHighlightTarget = (link) => {
    const targetId = link.kind === 'serviced'
      ? (document.getElementById('mech-showcase') ? 'mech-showcase' : 'mech-builds')
      : 'mech-specialties'
    const target = document.getElementById(targetId)
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    setHlTarget(link.kind)
    window.clearTimeout(hlFlashTimer.current)
    hlFlashTimer.current = window.setTimeout(() => { hlFlashTimer.current = null; setHlTarget(null) }, 2400)
    target.focus?.({ preventScroll: true })
  }

  return (
    <section className='mech-section' id='mechanic'>
      <div className='mech-col'>
        <span className='eyebrow'>Workshop profile</span>
        <h2 className='section-h2'>Meet the mechanic.</h2>
        {profile ? <>
          <div className='mech-bio-grid'>
            <div className='mech-profile-card-wrap'>
              <ProfileCard
                avatarUrl={profile.image_url || mediaUrl(profile.avatar) || mechanicPortrait}
                name={profile.full_name}
                title={profile.role}
                handle={profile.handle || profile.full_name.split(' ')[0].toLowerCase()}
                status={bookingEnabled === true ? 'Accepting bookings' : bookingEnabled === false ? 'Bookings paused' : 'Checking availability'}
                statusColor={bookingEnabled === true ? '#22c55e' : bookingEnabled === false ? '#ef4444' : '#a1a1aa'}
                contactText='Contact'
                onContactClick={() => document.getElementById('site-footer')?.scrollIntoView({ behavior: 'smooth' })}
                enableTilt
                intro
                theme='dark'
              />
            </div>
            <div className='mech-info'>
              <h3 className='sr-only'>{profile.full_name} — {profile.role}</h3>
              <p className='mech-bio-text'>{profile.bio || 'Spokes provides practical bicycle service for road bikes, mountain bikes, fixed-gear builds, and everyday commuters. Every repair starts with a careful inspection, a clear explanation, and options that fit the way you ride.'}</p>
              {jsonArray(profile.highlights).length > 0 && (
                <div className='mech-highlights' aria-label='Workshop highlights'>
                  {jsonArray(profile.highlights).map((highlight, index) => {
                    const link = highlightLink(highlight)
                    const cardKey = `${highlight.sub || highlight.val}-${index}`
                    const showTarget = () => setHlTarget(link.kind)
                    // A pending post-click flash timer wins over blur/leave
                    // (clicking moves focus to the target section, which blurs this tile).
                    const hideTarget = () => { if (!hlFlashTimer.current) setHlTarget(null) }
                    const body = <>
                      <strong className='mech-hl-val'>{highlight.val}</strong>
                      <span className='mech-hl-sub'>{highlight.sub}</span>
                      {link && <span className='mech-hl-link-hint' aria-hidden='true'>{link.hint}<span className='mech-hl-link-arrow'>→</span></span>}
                    </>
                    return link ? (
                      <button type='button' className='mech-hl is-link' key={cardKey} aria-label={`${highlight.val}, ${highlight.sub}. ${link.hint}`} onClick={() => goToHighlightTarget(link)} onMouseEnter={showTarget} onMouseLeave={hideTarget} onFocus={showTarget} onBlur={hideTarget}>
                        <span className='mech-hl-body'>{body}</span>
                      </button>
                    ) : (
                      <div className='mech-hl' key={cardKey}>
                        <div className='mech-hl-body'>{body}</div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
          <div className='mech-services-carousel' id='services'>
            <div className='mech-services-heading'>
              <div><span className='mech-block-h'>Services.</span><p>Practical bicycle care for the way you ride.</p></div>
              <Link className='text-link' to='/services'>View all services</Link>
            </div>
            <ServiceList variant='carousel' dark={dark} />
          </div>
          {jsonArray(profile.expertise).length > 0 && <SkillsCarousel items={jsonArray(profile.expertise)} highlighted={hlTarget === 'specialties'} />}
        </> : <div className='mech-profile-notice'>
          <div className={'mech-avail ' + (bookingEnabled === true ? 'is-open' : bookingEnabled === false ? 'is-paused' : 'is-checking')}><span className='mech-avail-dot' aria-hidden='true' /><span><strong>{bookingEnabled === true ? 'Accepting bookings' : bookingEnabled === false ? 'Bookings paused' : 'Checking availability'}</strong><small>{bookingEnabled === true ? 'New service requests are welcome' : bookingEnabled === false ? 'Please check back soon' : 'Availability updates automatically'}</small></span></div>
          <p>Mechanic profile details are not configured yet.</p>
        </div>}
        <section className={'mech-builds' + (hlTarget === 'serviced' && !showcasePhotos.length ? ' is-hl-target' : '')} id='mech-builds' tabIndex={-1}>
          <div className='mech-builds-head'><div><h3 className='mech-block-h'>Featured bike builds</h3><p className='mech-builds-note'>A closer look at bikes prepared, tuned, and finished in the workshop.</p></div><span className='mech-build-count'>{builds.length} {builds.length === 1 ? 'build' : 'builds'}</span></div>
          {galleryItems.length > 0 ? <>
            <AccordionGallery
              items={galleryItems}
              className="featured-builds-gallery"
              defaultIndex={Math.floor(galleryItems.length / 2)}
              expandRatio={0.52}
              trigger="hover"
              accentColor={dark ? '#9ae6ff' : '#0a6a7d'}
              overlayColor="#060606"
              textColor="#ffffff"
              grayscale
              showLabels
              duration={0.6}
              ease="power3.out"
              parallax={0.5}
              tilt={8}
              stagger={0.06}
              height={compactBuilds ? 340 : 460}
              gap={12}
              radius={18}
              orientation={compactBuilds ? 'vertical' : 'horizontal'}
            />
            {builds.some(build => build.social_url) && <p className='featured-builds-socials muted'>Follow the owners:{builds.filter(build => build.social_url).map(build => <a key={build.id} className='mech-owner-link' href={build.social_url} target='_blank' rel='noreferrer'>{build.owner_name || build.title} ↗</a>)}</p>}
          </> : <p className='muted'>Featured builds will appear here when the mechanic publishes them.</p>}
        </section>
        {showcasePhotos.length > 0 && <section className={'mech-builds mech-showcase' + (hlTarget === 'serviced' ? ' is-hl-target' : '')} id='mech-showcase' tabIndex={-1}>
          <div className='mech-builds-head'><div><h3 className='mech-block-h'>Serviced bike showcase</h3><p className='mech-builds-note'>Finished bicycles photographed at handover and shared with each rider’s permission.</p></div><span className='mech-build-count'>{showcaseCount} {showcaseCount === 1 ? 'bike serviced' : 'bikes serviced'}</span></div>
          <div className="serviced-showcase-stage">
            <CardSwap
              items={showcasePhotos.map(photo => ({ title: photo.caption || photo.service_name || 'Completed service', image: showcasePhotoUrl(photo.id), alt: photo.caption || `${photo.service_name || 'Completed'} bicycle`, icon: null }))}
              width={compactShowcase ? 1054 : 620}
              height={compactShowcase ? 782 : 460}
              delay={4000}
              cardDistance={compactShowcase ? 78 : 60}
              verticalDistance={compactShowcase ? 91 : 70}
              exitDirection="right"
              depth={compactShowcase ? 117 : 90}
              skewAmount={6}
              visibleCards={4}
              cardRadius={compactShowcase ? 24 : 18}
              autoplay
              pauseOnHover
              draggable
            />
          </div>
        </section>}
        <div className='mech-creds'>
          {profile && <section className='mech-cert-panel'><div className='mech-block-h'>Certifications</div>{displayCerts.length ? <CredentialFolder label='Certificates' items={displayCerts.map(c => ({ image: mediaUrl(c.image_url), alt: `${c.title} certificate`, title: c.title, body: c.body, year: c.year || 'Current' }))} color='#3d8bff' /> : <p className='muted'>Certifications will appear here when published.</p>}</section>}
          {profile && <section className='mech-cert-panel mech-lic-panel'><div className='mech-block-h'>Licences, registrations &amp; agreements</div>{[...jsonArray(profile.licences), ...jsonArray(profile.agreements)].length ? <CredentialFolder label='Workshop records' items={[...jsonArray(profile.licences), ...jsonArray(profile.agreements)].map((licence, index) => ({ image: typeof licence === 'string' ? '' : mediaUrl(licence.image), alt: typeof licence === 'string' ? `Licence ${index + 1}` : licence.title, title: typeof licence === 'string' ? licence : licence.title, body: typeof licence === 'string' ? 'Verified workshop registration & service agreement.' : (licence.body || 'Verified workshop registration & service agreement.'), year: typeof licence === 'string' ? 'Active' : (licence.year || 'Active') }))} color='#7ee2b8' /> : <p className='muted'>No licences or agreements are listed.</p>}</section>}
        </div>
      </div>
    </section>
  )
}
function RatingStars({ rating = 0, className = 'testi-stars', label }) {
  const value = Number(rating) || 0
  return <span className={className} aria-label={label || `${value} out of 5 stars`}>{[1, 2, 3, 4, 5].map(star => <svg key={star} className={star <= value ? 'is-filled' : ''} viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.7 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.7Z" /></svg>)}</span>
}

function ReviewMarqueeCard({ review }) {
  return (
    <article className="testi-card reviews-marquee-card">
      <div className="reviews-marquee-card__head">
        <span className="testi-av reviews-marquee-card__av" aria-hidden="true">
          {review.is_anonymous ? 'A' : (review.display_name || 'R').slice(0, 1).toUpperCase()}
        </span>
        <div className="reviews-marquee-card__who">
          <strong className="testi-name">{review.display_name}</strong>
          <span className="testi-ride">{review.service_name}</span>
        </div>
      </div>
      <RatingStars className="rating-stars" rating={review.rating} label={`${review.rating} out of 5 stars`} />
      <blockquote className="testi-quote reviews-marquee-card__quote">{review.comment}</blockquote>
      <p className="reviews-marquee-card__meta">
        {!review.is_anonymous && <span className="verified-badge">Verified repair</span>}
        <span className="testi-svc">Completed {new Date(review.created_at).toLocaleDateString()}</span>
      </p>
    </article>
  )
}

/* Reviews as vertical Marquee columns in a tilted 3D stage (Magic UI
   Marquee3D-style). Reviews are dealt round-robin across the columns; with
   fewer than four reviews the remaining columns reuse the first reviews so
   no column is ever empty. Column count is responsive — 4 on desktop, 3 on
   tablet, and a single column holding ALL reviews on phones so every
   comment is reachable (previously the extra columns were display:none). */
function ReviewsMarquee({ reviews }) {
  const [columnCount, setColumnCount] = useState(() => {
    if (window.matchMedia('(max-width: 600px)').matches) return 1
    if (window.matchMedia('(max-width: 900px)').matches) return 3
    return 4
  })
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 600px)')
    const tablet = window.matchMedia('(max-width: 900px)')
    const update = () => setColumnCount(phone.matches ? 1 : tablet.matches ? 3 : 4)
    phone.addEventListener('change', update)
    tablet.addEventListener('change', update)
    return () => {
      phone.removeEventListener('change', update)
      tablet.removeEventListener('change', update)
    }
  }, [])
  const columns = Array.from({ length: columnCount }, () => [])
  reviews.forEach((review, index) => columns[index % columns.length].push(review))
  columns.forEach((column, index) => {
    if (!column.length && reviews.length) column.push(reviews[index % reviews.length])
  })
  const columnReverse = [false, true, true, false]

  return (
    <div className="reviews-marquee" role="region" aria-label="Rider reviews">
      <div className="reviews-marquee__inner">
        {columns.map((column, index) => (
          <Marquee
            key={index}
            vertical
            reverse={columnReverse[index]}
            pauseOnHover
            duration={column.length > 2 ? `${column.length * 10}s` : '20s'}
            repeat={column.length <= 2 ? 4 : 2}
            className={`reviews-marquee__col reviews-marquee__col--${index + 1}`}
          >
            {column.map(review => <ReviewMarqueeCard key={review.id} review={review} />)}
          </Marquee>
        ))}
      </div>
      <div className="reviews-marquee__fade reviews-marquee__fade--top" aria-hidden="true" />
      <div className="reviews-marquee__fade reviews-marquee__fade--bottom" aria-hidden="true" />
      <div className="reviews-marquee__fade reviews-marquee__fade--left" aria-hidden="true" />
      <div className="reviews-marquee__fade reviews-marquee__fade--right" aria-hidden="true" />
    </div>
  )
}

function Testimonials() {
  const [reviews, setReviews] = useState([])
  const [summary, setSummary] = useState({ count: 0, average: 0 })
  const [error, setError] = useState('')
  useEffect(() => {
    api.get('/reviews').then(({ data }) => { setReviews(data.reviews); setSummary(data.summary) }).catch(err => setError(err.response?.data?.error || 'Customer reviews are temporarily unavailable.'))
  }, [])

  const average = Number(summary.average || 0)

  return (
    <section className="testi-section">
      <div className="testi-col">
        <div className="testi-hd"><div>
          <span className="eyebrow">Feedback from completed repairs</span>
          <h2 className="section-h2">Rider reviews.</h2>
          <span className="testi-divider" aria-hidden="true">“</span>
        </div>
          <div className="rating-block"><span className="rating-num">{Number(summary.count) ? average.toFixed(1) : "--"}</span><RatingStars className="rating-stars" rating={Number(summary.count) ? Math.round(average) : 0} label={Number(summary.count) ? `${average.toFixed(1)} out of 5 stars` : 'No ratings yet'} /><p className="rating-label">{Number(summary.count) ? summary.count + " verified reviews" : "No customer ratings yet"}</p></div>
        </div>
        {error && <p className="reviews-empty">{error}</p>}
        {!error && !reviews.length && <p className="reviews-empty">Customer comments and ratings will appear here after completed repairs.</p>}
        {!error && reviews.length > 0 && <ReviewsMarquee reviews={reviews} />}
      </div>
    </section>
  )
}

function Home({ dark, user }) {
  const navigate = useNavigate()
  const [bookingEnabled, setBookingEnabled] = useState(null)
  const [motionOverride, setMotionOverride] = useState(() => {
    try { return localStorage.getItem('sw-background-motion') === 'enabled' } catch { return false }
  })
  const homeRef = useRef(null)
  const heroArtRef = useRef(null)
  const heroTiltRef = useRef(null)
  const systemPrefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function toggleBackgroundMotion() {
    setMotionOverride(current => {
      const next = !current
      try { localStorage.setItem('sw-background-motion', next ? 'enabled' : 'disabled') } catch {}
      return next
    })
  }

  useEffect(() => {
    let active = true
    const checkStatus = () => api.get('/booking-status')
      .then(({ data }) => { if (active) setBookingEnabled(data.enabled === true) })
      .catch(() => { if (active) setBookingEnabled(null) })
    checkStatus()
    const timer = window.setInterval(checkStatus, 30000)
    window.addEventListener('focus', checkStatus)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', checkStatus) }
  }, [])

  /* Scroll-led motion. GSAP owns movement; CSS owns material and hover. */
  useEffect(() => {
    const root = homeRef.current
    if (!root) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.to('.hero-copy', {
        y: -24,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      })

      gsap.to('.hero-card-tilt', {
        y: 28,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 },
      })

      gsap.utils.toArray('.section-hd, .testi-hd').forEach(header => {
        gsap.from(header.children, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: header, start: 'top 88%', once: true },
        })
      })

      gsap.from('.section-alt > .col > .eyebrow, .section-alt > .col > .section-h2', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.section-alt', start: 'top 86%', once: true },
      })

      gsap.from('.process-stepper', {
        y: 34,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.process-stepper', start: 'top 86%', once: true },
      })

      gsap.from('.mech-section', {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.mech-section', start: 'top 86%', once: true },
      })

      gsap.from('.cta-inner', {
        y: 28,
        scale: 0.985,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.cta-section', start: 'top 88%', once: true },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  /* Hero card tilt — pointer only, small enough to stay readable. */
  useEffect(() => {
    const art = heroArtRef.current
    const tilt = heroTiltRef.current
    if (!art || !tilt) return undefined
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    gsap.set(tilt, { transformPerspective: 1200, transformOrigin: 'center' })
    const rotateX = gsap.quickTo(tilt, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const rotateY = gsap.quickTo(tilt, 'rotationY', { duration: 0.6, ease: 'power3.out' })

    const move = event => {
      const rect = art.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      rotateX(-y * 4.5)
      rotateY(x * 4.5)
    }
    const leave = () => { rotateX(0); rotateY(0) }

    art.addEventListener('pointermove', move)
    art.addEventListener('pointerleave', leave)
    return () => {
      art.removeEventListener('pointermove', move)
      art.removeEventListener('pointerleave', leave)
      gsap.set(tilt, { rotationX: 0, rotationY: 0 })
    }
  }, [])

  /* Service cards get a quiet light that follows the pointer. */
  useEffect(() => {
    const root = homeRef.current
    if (!root) return undefined
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const grid = root.querySelector('.svc-grid')
    if (!grid) return undefined

    const move = event => {
      const card = event.target.closest?.('.svc-card')
      if (!card || !grid.contains(card)) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
      card.style.setProperty('--my', `${event.clientY - rect.top}px`)
    }
    const reset = () => {
      grid.querySelectorAll('.svc-card').forEach(card => {
        card.style.removeProperty('--mx')
        card.style.removeProperty('--my')
      })
    }

    grid.addEventListener('pointermove', move)
    grid.addEventListener('pointerleave', reset)
    return () => {
      grid.removeEventListener('pointermove', move)
      grid.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [])

  return (
    <>
      <main className="home-page" ref={homeRef}>
        {/* Hero */}
        <section className="hero">
          <div className="hero-atmosphere" aria-hidden="true">
            <span className="hero-grid" />
            <span className="hero-glow hero-glow-a" />
            <span className="hero-glow hero-glow-b" />
            <span className="hero-spark hero-spark-a" />
            <span className="hero-spark hero-spark-b" />
            <span className="hero-spark hero-spark-c" />
          </div>
          <ShapeWaves
            aria-hidden="true"
            className="shape-waves"
            backgroundColor={dark ? '#050505' : '#e9e7e2'}
            color={dark ? '#8a8f9a' : '#a3adbc'}
            hoverColor={dark ? '#ffffff' : '#0b7285'}
            motionOverride={motionOverride}
          />
          <FluxLines
            aria-hidden="true"
            colors={dark ? ['#ffffff', '#ffffff', '#ffffff'] : ['#0b7285', '#0b7285', '#0b7285']}
            glow={2}
            rimWidth={0.2}
            lineWidth={1}
            flowDirection="down"
            mouseInteraction
            clickSwirl
            speed={0.5}
            scale={1.6}
            turbulence={1}
            fluidity={0.1}
            sharpness={2.5}
            shimmer={1.5}
            mouseStrength={1}
            mouseRadius={0.35}
            intro
            lightMode={!dark}
            motionOverride={motionOverride}
          />
          <div className="hero-inner">
            <div className="hero-copy">
              <div
                className={`hero-pill hero-status ${bookingEnabled === true ? 'is-open' : bookingEnabled === false ? 'is-paused' : 'is-checking'}`}
                role="status"
                aria-live="polite"
              >
                <span className="hero-pill-dot" aria-hidden="true" />
                <strong className="hero-pill-state">
                  {bookingEnabled === true ? 'Active now' : bookingEnabled === false ? 'Bookings paused' : 'Checking status'}
                </strong>
                <span className="hero-pill-sep" aria-hidden="true" />
                <span className="hero-pill-loc">Independent bicycle workshop in {CITY}</span>
              </div>
              <h1 className="hero-h1">
                Ride more.<br />Worry less.
              </h1>
              <p className="hero-sub">
                Careful, honest bicycle service for {CITY} riders.
                Thoughtful repairs, clear estimates, and updates at every step.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary btn-lg hero-cta hero-cta-primary" to="/book">
                  <span className="hero-cta-label">Book a service</span>
                  <span className="hero-cta-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </Link>
                <Link className="btn btn-outline btn-lg hero-cta hero-cta-secondary" to="/services">
                  <span className="hero-cta-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                  </span>
                  <span className="hero-cta-label">Explore services</span>
                </Link>
              </div>
              {systemPrefersReducedMotion && <button
                className="hero-motion-toggle"
                type="button"
                aria-pressed={motionOverride}
                onClick={toggleBackgroundMotion}
              >
                {motionOverride ? 'Use reduced motion' : 'Enable background motion'}
              </button>}
            </div>

            {/* Right — card stack */}
            <div className="hero-art" ref={heroArtRef}>
              <div className="hero-card-tilt" ref={heroTiltRef}>
                <div className="hero-card">
                  <div className="hero-card-top">
                    <span className="hero-card-title">Popular services</span>
                    <span className="hero-card-badge">Workshop services</span>
                  </div>
                  <HeroServicePreview />
                </div>
              </div>
            </div>
          </div>
          <a className="hero-scroll-cue" href="#services" aria-label="Scroll to services">
            <span>Scroll</span>
            <span className="hero-scroll-track" aria-hidden="true"><span /></span>
          </a>
        </section>

        {/* Process */}
        <section className="section section-alt">
          <div className="col">
            <span className="eyebrow">A simple process</span>
            <h2 className="section-h2">From first message<br />to first ride back.</h2>
            <p className="process-intro">A clear three-step path from your first question to a bicycle that is ready for the road.</p>
            <div className="process-stepper">
              <Stepper
                initialStep={1}
                indicator="numbers"
                orientation="horizontal"
                transition="slide"
                width={720}
                radius={24}
                frame
                linear={false}
                disableStepIndicators={false}
                showFooter
                backButtonText="Back"
                nextButtonText="Next step"
                completeButtonText="Get started"
                onFinalStepCompleted={() => navigate(user ? '/book' : '/register')}
                theme={dark ? 'dark' : 'light'}
                accentColor={dark ? '#9ae6ff' : '#0a6a7d'}
              >
                {[
                  { step: 'Step one',   title: "Tell us what's up",      body: "Choose a service, describe what you've noticed, and suggest a time." },
                  { step: 'Step two',   title: 'Get a clear repair plan', body: 'The mechanic reviews your request, confirms a slot, and answers any questions.' },
                  { step: 'Step three', title: 'Ride with confidence',    body: 'Approve the work, follow progress, and collect your bicycle.' },
                ].map(c => (
                  <Step key={c.step} title={c.title}>
                    <span className="process-step-label">{c.step}</span>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </Step>
                ))}
              </Stepper>
            </div>
          </div>
        </section>

        {/* Workshop profile */}
        <MechanicSection dark={dark} />

        {/* Tagline reveal — one orchestrated moment in the argument */}
        {/* Mechanic */}
        {/* Testimonials */}
        <Testimonials />

        {/* CTA */}
        <section className="cta-section">
          <div className="cta-col">
            <div>
              <span className="eyebrow">Ready when you are</span>
              <div className="cta-h2">Let's get your bike<br />feeling right.</div>
            </div>
            <Link className="btn btn-ghost btn-lg cta-link" to="/book">
              Book a service
              <svg className="cta-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

/* ── Services page ────────────────────────────────────────── */
function PageBannerBackground({ dark }) {
  return (
    <>
      <div className="hero-atmosphere" aria-hidden="true">
        <span className="hero-grid" />
        <span className="hero-glow hero-glow-a" />
        <span className="hero-glow hero-glow-b" />
        <span className="hero-spark hero-spark-a" />
        <span className="hero-spark hero-spark-b" />
        <span className="hero-spark hero-spark-c" />
      </div>
      <ShapeWaves
        aria-hidden="true"
        className="shape-waves"
        backgroundColor={dark ? '#050505' : '#e9e7e2'}
        color={dark ? '#8a8f9a' : '#a3adbc'}
        hoverColor={dark ? '#ffffff' : '#0b7285'}
      />
      <FluxLines
        aria-hidden="true"
        colors={dark ? ['#ffffff', '#ffffff', '#ffffff'] : ['#0b7285', '#0b7285', '#0b7285']}
        glow={2}
        rimWidth={0.2}
        lineWidth={1}
        flowDirection="down"
        mouseInteraction
        clickSwirl
        speed={0.5}
        scale={1.6}
        turbulence={1}
        fluidity={0.1}
        sharpness={2.5}
        shimmer={1.5}
        mouseStrength={1}
        mouseRadius={0.35}
        intro
        lightMode={!dark}
      />
    </>
  )
}

function ServicesPage({ dark }) {
  const pageRef = useRef(null)

  /* Service cards get the same quiet pointer light as the home grid.
     Listener sits on the page root (delegation) so it survives the
     async service list mounting after first render. */
  useEffect(() => {
    const root = pageRef.current
    if (!root) return undefined
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const move = event => {
      const card = event.target.closest?.('.svc-card')
      if (!card || !root.contains(card)) {
        root.querySelectorAll('.svc-card').forEach(c => {
          c.style.removeProperty('--mx')
          c.style.removeProperty('--my')
        })
        return
      }
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
      card.style.setProperty('--my', `${event.clientY - rect.top}px`)
    }

    root.addEventListener('pointermove', move)
    return () => {
      root.removeEventListener('pointermove', move)
      root.querySelectorAll('.svc-card').forEach(c => {
        c.style.removeProperty('--mx')
        c.style.removeProperty('--my')
      })
    }
  }, [])

  return (
    <div className="services-page" ref={pageRef}>
      <div className="page-banner page-banner-animated services-banner">
        <PageBannerBackground dark={dark} />
        <div className="page-banner-col services-banner-col">
          <span className="eyebrow">The service menu</span>
          <h1 className="page-h1 services-h1"><FoldText text="What we do." fontSize="inherit" fontWeight="inherit" /></h1>
          <p className="page-lead services-lead">
            Starting prices and time estimates are guides. We confirm the right service
            and any parts needed before work begins.
          </p>
        </div>
      </div>
      <main className="page-body services-body">
        <div className="section-hd services-hd">
          <div>
            <span className="eyebrow">Services &amp; pricing</span>
            <h2 className="section-h2"><FoldText text={"Pick a service.\nWe'll confirm the rest."} splitBy="line" fontSize="inherit" fontWeight="inherit" /></h2>
          </div>
          <p className="section-lead">Not sure which service you need? Submit a request describing what you've noticed — the mechanic will help you find the right next step.</p>
        </div>
        <ServiceList />
      </main>
      <section className="cta-section services-cta">
        <div className="cta-col">
          <div>
            <span className="eyebrow">Ready when you are</span>
              <div className="cta-h2"><FoldText text={"Let's get your bike\nfeeling right."} splitBy="line" fontSize="inherit" fontWeight="inherit" /></div>
          </div>
          <Link className="btn btn-ghost btn-lg cta-link" to="/book">
            Book a service
            <svg className="cta-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  )
}

/* ── Auth page ────────────────────────────────────────────── */
function AuthPage({ mode, onSignedIn }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const isReg     = mode === 'register'
  const [error, setError] = useState('')
  const [busy, setBusy]   = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [emailHint, setEmailHint] = useState('')

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true); setNeedsVerification(false)
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') || '')
    setEmailHint(email)
    try {
      if (isReg) {
        await api.post('/auth/register', {
          fullName: f.get('fullName'), email, password: f.get('password'),
        })
        navigate('/verify-email', { replace: true, state: { email } })
        return
      }
      const { data } = await api.post('/auth/login', { email, password: f.get('password') })
      onSignedIn(data.user)
      navigate(location.state?.from || (data.user.role === 'admin' ? '/admin' : '/account'))
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Could not connect. Check that the API and database are running.')
      setNeedsVerification(Boolean(err.response?.data?.verification_required))
    } finally { setBusy(false) }
  }

  return (
    <>
      <main>
        <div className="auth-layout">
          <aside className="auth-side">
            <span className="eyebrow">{isReg ? 'New to the workshop' : 'Welcome back'}</span>
            <h2>Every repair starts with a good conversation.</h2>
            <p>{isReg
              ? 'Create an account to request a service and keep all your booking updates in one place.'
              : 'Sign in to review your bookings, see repair updates, and stay in touch with the workshop.'}</p>
            <div className="auth-side-note">
              {isReg ? <>Your account is private.<br />Only you and the mechanic see your booking details.</>
                : <>Need a new account?<br />You can create one with your email address.</>}
            </div>
          </aside>

          <div className="auth-form-side">
            <span className="eyebrow">{isReg ? 'Create account' : 'Sign in'}</span>
            <h1>{isReg ? 'Join the workshop.' : 'Sign in to continue.'}</h1>
            <p>{isReg ? 'A few details, then tell us about your bike.' : 'Access your bookings and repair updates.'}</p>
            <div className="stage"><div className="form-card" aria-busy={busy}>
              <form onSubmit={submit}>
                {isReg && (
                  <div className="field">
                    <label className="field-label" htmlFor="fullName">Your name</label>
                    <input id="fullName" name="fullName" autoComplete="name" minLength={2} maxLength={120} required />
                  </div>
                )}
                <div className="field">
                  <label className="field-label" htmlFor="email">Email address</label>
                  <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="password">Password</label>
                  <div className="password-control">
                    <input className="auth-password-input" id="password" name="password" type={showPassword ? 'text' : 'password'}
                      autoComplete={isReg ? 'new-password' : 'current-password'}
                      minLength={isReg ? 10 : undefined} maxLength={72} required />
                    <button className="password-eye auth-password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOffIcon /> : <EyeIcon />}</button>
                  </div>
                  {isReg && <span className="field-hint">Use 10 to 72 characters. You can show the password to check what you typed.</span>}
                </div>
                {error && <div className="msg msg-error" role="alert">{error}</div>}
                {needsVerification && <p className="auth-switch">Need a new link? <Link to="/verify-email" state={{ email: emailHint }}>Send verification email</Link></p>}
                <div className="form-footer">
                  <button className="btn btn-primary btn-full" disabled={busy}>
                    {busy ? 'Please wait…' : isReg ? 'Create account' : 'Sign in'}
                  </button>
                </div>
              </form>
            </div></div>
            <div className="auth-switch">
              <p className="auth-switch-line">
                {isReg ? 'Already have an account? ' : 'New to the workshop? '}
                <Link to={isReg ? '/login' : '/register'}>{isReg ? 'Sign in' : 'Create an account'}</Link>
              </p>
              {!isReg && <p className="auth-forgot"><Link to="/forgot-password">Forgot password?</Link></p>}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  // Form card entrance animation
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const card = document.querySelector('.form-card')
    if (!card) return

    gsap.from(card, { y: 30, opacity: 0, duration: 0.5, ease: 'power3.out' })
  }, [])

  // Button hover animation
  useEffect(() => {
    const button = document.querySelector('.btn-primary.btn-full')
    if (!button) return

    button.addEventListener('mouseenter', () => {
      gsap.to(button, { scale: 1.03, duration: 0.2, ease: 'power2.out' })
    })
    button.addEventListener('mouseleave', () => {
      gsap.to(button, { scale: 1, duration: 0.2, ease: 'power2.out' })
    })

    return () => {
      button.removeEventListener('mouseenter', () => {})
      button.removeEventListener('mouseleave', () => {})
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true); setError(''); setResult(null)
    const email = new FormData(form).get('email')
    try {
      const { data } = await api.post('/auth/forgot-password', { email })
      setResult(data)
      form.reset()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not request a password reset.')
    } finally { setBusy(false) }
  }

  return <RecoveryPage title="Reset your password" eyebrow="Account recovery" intro="Enter the email address on your account. We’ll email a reset link if an active, verified account uses it." sideNote="Reset links expire after 30 minutes and can be used once. Check your inbox and spam folder.">
    <span className="eyebrow">Forgot password</span>
    <h1>Get a reset link.</h1>
    <p>Use the email address associated with your account.</p>
    <div className="stage"><div className="form-card" aria-busy={busy}>
      <form onSubmit={submit}>
        <label className="field-label" htmlFor="reset-email">Email address<input id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        {error && <div className="msg msg-error" role="alert">{error}</div>}
        {result && <div className="msg msg-success" role="status">{result.message}</div>}
        <div className="form-footer"><button className="btn btn-primary btn-full" disabled={busy}>{busy ? 'Please wait…' : 'Request reset link'}</button></div>
      </form>

    </div></div>
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </RecoveryPage>
}

function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Form card entrance animation
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const card = document.querySelector('.form-card')
    if (!card) return

    gsap.from(card, { y: 30, opacity: 0, duration: 0.5, ease: 'power3.out' })
  }, [])

  // Button hover animation
  useEffect(() => {
    const button = document.querySelector('.btn-primary.btn-full')
    if (!button) return

    button.addEventListener('mouseenter', () => {
      gsap.to(button, { scale: 1.03, duration: 0.2, ease: 'power2.out' })
    })
    button.addEventListener('mouseleave', () => {
      gsap.to(button, { scale: 1, duration: 0.2, ease: 'power2.out' })
    })

    return () => {
      button.removeEventListener('mouseenter', () => {})
      button.removeEventListener('mouseleave', () => {})
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setError(''); setSuccess(false)
    const values = Object.fromEntries(new FormData(form))
    if (values.password !== values.confirmPassword) return setError('Passwords do not match.')
    if (new TextEncoder().encode(values.password).length > 72) return setError('Password must be no more than 72 UTF-8 bytes.')
    setBusy(true)
    try {
      await api.post('/auth/reset-password', { token, password: values.password })
      setSuccess(true)
      form.reset()
      window.setTimeout(() => navigate('/login', { replace: true }), 1800)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reset your password. Request a new link and try again.')
    } finally { setBusy(false) }
  }

  return <RecoveryPage title="Choose a new password" eyebrow="Account recovery" intro="Set a new password for your workshop account." sideNote="Choose at least 10 characters. Reset links can only be used once.">
    <span className="eyebrow">Choose a new password</span>
    <h1>Make it a strong one.</h1>
    <p>This reset link is valid for one use and expires after 30 minutes.</p>
    <div className="stage"><div className="form-card" aria-busy={busy}>
      <form onSubmit={submit}>
        <label className="field-label" htmlFor="new-password">New password<input id="new-password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
        <label className="field-label" htmlFor="confirm-password">Confirm password<input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
        {error && <div className="msg msg-error" role="alert">{error}</div>}
        {success && <div className="msg msg-success" role="status">Password updated. Redirecting to sign in…</div>}
        {!token && <div className="msg msg-error" role="alert">This reset link is missing its token. Request a new one.</div>}
        <div className="form-footer"><button className="btn btn-primary btn-full" disabled={busy || !token || success}>{busy ? 'Updating…' : 'Update password'}</button></div>
      </form>
    </div></div>
    <p className="auth-switch"><Link to="/forgot-password">Request another reset link</Link></p>
  </RecoveryPage>
}

function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [token, setToken] = useState(searchParams.get('token') || '')
  const email = location.state?.email || ''
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (searchParams.get('token')) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [searchParams])

  async function verify(event) {
    event.preventDefault()
    setError(''); setMessage(''); setBusy(true)
    try {
      const { data } = await api.post('/auth/verify-email', { token })
      setMessage(data.message)
      window.setTimeout(() => navigate('/login', { replace: true }), 1800)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not verify this email address.')
    } finally { setBusy(false) }
  }

  async function resend(event) {
    event.preventDefault()
    const form = event.currentTarget
    setError(''); setMessage(''); setResending(true)
    try {
      const { data } = await api.post('/auth/resend-verification', { email: new FormData(form).get('email') })
      setMessage(data.message)
      form.reset()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send another verification link.')
    } finally { setResending(false) }
  }

  return <RecoveryPage title="Verify your email" eyebrow="Account activation" intro="Open the verification link from your inbox, or paste its code below to activate your account." sideNote="Verification links expire after 60 minutes and can be used once.">
    <span className="eyebrow">Activate your account</span>
    <h1>Check your inbox.</h1>
    <p>We sent a verification link to {email || 'your email address'}.</p>
    <div className="stage"><div className="form-card" aria-busy={busy || resending}>
      <form onSubmit={verify}>
        <label className="field-label" htmlFor="verify-token">Verification code<input id="verify-token" name="token" value={token} onChange={event => setToken(event.target.value.trim())} autoComplete="one-time-code" required /></label>
        <span className="field-hint">The code is the token at the end of the link in your email.</span>
        {error && <div className="msg msg-error" role="alert">{error}</div>}
        {message && <div className="msg msg-success" role="status">{message}</div>}
        <div className="form-footer"><button className="btn btn-primary btn-full" disabled={busy || !token}>{busy ? 'Verifying…' : 'Verify email'}</button></div>
      </form>
      <form onSubmit={resend} className="verify-resend">
        <label className="field-label" htmlFor="resend-email">Need another link?<input id="resend-email" name="email" type="email" defaultValue={email} autoComplete="email" maxLength={254} required /></label>
        <div className="form-footer"><button className="btn btn-ghost btn-full" disabled={resending}>{resending ? 'Sending…' : 'Resend verification link'}</button></div>
      </form>
    </div></div>
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </RecoveryPage>
}

function RecoveryPage({ title, eyebrow, intro, sideNote, children }) {
  return <>
    <main><div className="auth-layout">
      <aside className="auth-side"><span className="eyebrow">{eyebrow}</span><h2>{title}.</h2><p>{intro}</p><div className="auth-side-note">{sideNote}</div></aside>
      <div className="auth-form-side">{children}</div>
    </div></main>
    <Footer />
  </>
}

/* ── Route guard ──────────────────────────────────────────── */
function Guard({ user, role, children }) {
  const loc = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/account'} replace />
  return children
}

/* ── Booking page ─────────────────────────────────────────── */
function BookingPage({ user, dark }) {
  const [searchParams] = useSearchParams()
  const preselectedService = searchParams.get('service') || ''
  const [services, setServices] = useState([])
  const [bicycles, setBicycles] = useState([])
  const [bikes, setBikes] = useState(() => {
    const bike = newBookingBike()
    return preselectedService ? [{ ...bike, serviceIds: [preselectedService] }] : [bike]
  })
  const [paymentChoice, setPaymentChoice] = useState('together')
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy]     = useState(false)

  useEffect(() => {
    Promise.all([api.get('/services'), api.get('/bicycles')])
      .then(([serviceResult, bicycleResult]) => {
        setServices(serviceResult.data.services)
        setBicycles(bicycleResult.data.bicycles)
      })
      .catch(() => setError('Could not load services or your bicycles. Check that the API and database are running.'))
  }, [])

  function updateBike(key, changes) {
    setBikes(current => current.map(bike => bike.key === key ? {
      ...bike,
      ...changes,
      ...(changes.serviceIds ? { preferredAt: '' } : {}),
    } : bike))
  }

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true)
    let createdGroupRef = ''
    try {
      for (const bike of bikes) {
        if (!bike.bicycleType) throw new Error('Choose a bicycle type for every bicycle.')
        if (!bike.serviceIds.length) throw new Error('Choose at least one service for every bicycle.')
        if (!bike.preferredAt) throw new Error('Choose an available drop-off time for every bicycle.')
        if (bike.photos.length > 3) throw new Error('Choose no more than three photos for each bicycle.')
        if (bike.photos.some(photo => photo.size > 10 * 1024 * 1024)) throw new Error('Each bicycle photo must be 10 MB or smaller.')
      }
      const { data } = await api.post('/booking-groups', {
        paymentChoice,
        bikes: bikes.map(bike => ({
          bicycleId: bike.bicycleId || null,
          bicycleType: bike.bicycleType,
          brand: bike.brand,
          model: bike.model,
          serviceIds: bike.serviceIds.map(Number),
          problem: bike.problem,
          preferredAt: bike.preferredAt,
        })),
      })
      createdGroupRef = data.group.groupRef
      for (let index = 0; index < bikes.length; index += 1) {
        const booking = data.bookings[index]
        for (const photo of bikes[index].photos) {
          await api.post(`/bookings/${booking.id}/photos`, { photoData: await fileAsDataUrl(photo) })
        }
      }
      setSuccess(`Request group ${data.group.groupRef} for ${data.bookings.length} bicycle${data.bookings.length === 1 ? '' : 's'} submitted — the mechanic will be in touch.`)
      setBikes([newBookingBike()])
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Could not submit booking. Please try again.'
      setError(createdGroupRef
        ? `Request group ${createdGroupRef} was created, but an upload did not finish. You can add missing photos from your bookings page. ${message}`
        : message)
    } finally { setBusy(false) }
  }

  return (
    <>
      <div className="page-banner page-banner-animated">
        <PageBannerBackground dark={dark} />
        <div className="page-banner-col">
          <span className="eyebrow">Booking request · {user.fullName}</span>
          <h1 className="page-h1">Book service for your bicycles.</h1>
          <p className="page-lead">
            Add one or more bicycles. Each bicycle has its own services, drop-off time, and photos.
          </p>
        </div>
      </div>
      <main className="page-body col-narrow">
        <div className="stage"><div className="form-card">
          <BorderBeam size={140} duration={10} colorFrom="var(--accent-2, #7c8bff)" colorTo="var(--accent, #7fffd4)" borderWidth={1.5} />
          <form onSubmit={submit}>
            {bikes.map((bike, index) => {
              const estimate = services.filter(service => bike.serviceIds.includes(String(service.id)))
                .reduce((sum, service) => sum + Number(service.starting_price || 0), 0)
              const registeredBike = bicycles.find(item => String(item.id) === bike.bicycleId)
              return <section className="booking-bike-form" key={bike.key} aria-labelledby={`bike-heading-${bike.key}`}>
                <div className="service-picker-heading">
                  <h2 id={`bike-heading-${bike.key}`} className="field-label">Bicycle {index + 1}</h2>
                  {bikes.length > 1 && <button className="btn btn-danger btn-sm" type="button" onClick={() => setBikes(current => current.filter(item => item.key !== bike.key))}>Remove</button>}
                </div>
                <div className="field">
                  <label className="field-label">Choose a saved bicycle <span className="field-opt">Optional</span>
                    <GlideSelect
                      ariaLabel="Choose a saved bicycle"
                      value={bike.bicycleId}
                      onChange={(v) => {
                        const selected = bicycles.find(item => String(item.id) === v)
                        updateBike(bike.key, selected
                          ? { bicycleId: String(selected.id), bicycleType: selected.category, brand: selected.brand || '', model: selected.model || '' }
                          : { bicycleId: '', bicycleType: '', brand: '', model: '' })
                      }}
                      options={[
                        { value: '', label: 'Enter bicycle details' },
                        ...bicycles.map(item => ({ value: String(item.id), label: [item.category, item.brand, item.model].filter(Boolean).join(' · ') })),
                      ]}
                      menuWidth={320}
                      surfaceColor="var(--surface-solid, #1a1a1a)"
                      highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
                      textColor="var(--ink)"
                      accentColor="var(--ink)"
                      showTags={false}
                      className="glide-select--field"
                    />
                  </label>
                </div>
                <div className="field-row">
                  <div className="field"><label className="field-label">Bicycle type
                    <GlideSelect
                      ariaLabel="Bicycle type"
                      value={bike.bicycleType}
                      onChange={(v) => updateBike(bike.key, { bicycleType: v })}
                      options={BIKE_CATEGORIES.map(category => ({ value: category, label: category }))}
                      placeholder="Choose a category"
                      disabled={Boolean(registeredBike)}
                      menuWidth={240}
                      surfaceColor="var(--surface-solid, #1a1a1a)"
                      highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
                      textColor="var(--ink)"
                      accentColor="var(--ink)"
                      showTags={false}
                      className="glide-select--field"
                    />
                  </label></div>
                  <div className="field"><label className="field-label">Brand<input value={bike.brand} onChange={event => updateBike(bike.key, { brand: event.target.value })} maxLength={100} disabled={Boolean(registeredBike)} /></label></div>
                  <div className="field"><label className="field-label">Model<input value={bike.model} onChange={event => updateBike(bike.key, { model: event.target.value })} maxLength={100} disabled={Boolean(registeredBike)} /></label></div>
                </div>
                <div className="field">
                  <span className="field-label">Services for this bicycle</span>
                  <div className="service-choice-grid">
                    {services.map(service => {
                      const selected = bike.serviceIds.includes(String(service.id))
                      return <SpotlightCard as="label" className={"service-choice " + (selected ? "is-selected" : "")} key={service.id} spotlightColor={selected ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)'}>
                        <input type="checkbox" checked={selected} onChange={event => updateBike(bike.key, { serviceIds: event.target.checked ? [...bike.serviceIds, String(service.id)] : bike.serviceIds.filter(id => id !== String(service.id)) })} />
                        <span className="service-choice-copy"><strong>{service.name}</strong><small>{service.description}</small></span>
                        <span className="service-choice-price">From {money(service.starting_price)}</span>
                      </SpotlightCard>
                    })}
                  </div>
                  {estimate > 0 && <p className="service-selection-total">Starting estimate: <strong>{money(estimate)}</strong></p>}
                </div>
                <div className="field"><label className="field-label">What's happening with this bike?<textarea value={bike.problem} onChange={event => updateBike(bike.key, { problem: event.target.value })} rows={3} minLength={8} maxLength={2000} required placeholder="Describe the issue, sounds, or anything unusual" /></label></div>
                <BookingTimePicker bike={bike} updateBike={updateBike} />
                <div className="field"><label className="field-label">Bicycle photos <span className="field-opt">Optional · up to 3 photos, 10 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => updateBike(bike.key, { photos: Array.from(event.target.files || []) })} /></label>{bike.photos.length > 0 && <span className="field-hint">{bike.photos.length} photo(s) selected{bike.photos.length > 3 ? ' — choose no more than three' : ''}</span>}</div>
              </section>
            })}
            <button className="btn btn-outline btn-sm booking-add-bike" type="button" onClick={() => setBikes(current => [...current, newBookingBike()])} disabled={bikes.length >= 10}>Add another bicycle</button>
            <section className="field service-picker" aria-labelledby="payment-choice-heading">
              <h2 id="payment-choice-heading" className="field-label">How would you like to pay?</h2>
              <SpotlightCard as="label" className={"service-choice " + (paymentChoice === 'together' ? 'is-selected' : '')} spotlightColor={paymentChoice === 'together' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)'}>
                <input type="radio" name="paymentChoice" value="together" checked={paymentChoice === 'together'} onChange={() => setPaymentChoice('together')} />
                <span className="service-choice-copy"><strong>Pay for all bicycles together</strong><small>One payment submission is available once every bicycle is approved.</small></span>
              </SpotlightCard>
              <SpotlightCard as="label" className={"service-choice " + (paymentChoice === 'separate' ? 'is-selected' : '')} spotlightColor={paymentChoice === 'separate' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)'}>
                <input type="radio" name="paymentChoice" value="separate" checked={paymentChoice === 'separate'} onChange={() => setPaymentChoice('separate')} />
                <span className="service-choice-copy"><strong>Pay separately</strong><small>Submit a payment for each bicycle independently.</small></span>
              </SpotlightCard>
            </section>
            {error   && <div className="msg msg-error"   role="alert">{error}</div>}
            {success && (
              <div className="msg msg-success" role="status">
                {success}{' '}
                <Link className="text-link" to="/account">View bookings</Link>
              </div>
            )}
            <div className="form-footer">
              <button className="btn btn-primary btn-full" disabled={busy || !services.length || bikes.some(bike => !bike.serviceIds.length)}>
                {busy ? 'Sending requests…' : 'Submit booking group'}
              </button>
              <p className="form-reassure">Each bicycle is reviewed and scheduled separately. No payment is needed to submit the request.</p>
            </div>
          </form>
        </div></div>
      </main>
      <Footer />
    </>
  )
}

function newBookingBike() {
  return { key: `${Date.now()}-${Math.random()}`, bicycleId: '', bicycleType: '', brand: '', model: '', serviceIds: [], problem: '', preferredDate: workshopDateKey(), preferredAt: '', photos: [] }
}

function BookingTimePicker({ bike, updateBike }) {
  const date = bike.preferredDate || workshopDateKey()
  const serviceIds = bike.serviceIds.join(',')
  const requestKey = date && serviceIds ? `${date}|${serviceIds}` : ''
  const [availability, setAvailability] = useState({ requestKey: '', slots: [], error: '' })
  const isCurrentResult = availability.requestKey === requestKey
  const slots = isCurrentResult ? availability.slots : []
  const error = isCurrentResult ? availability.error : ''
  const loading = Boolean(requestKey) && !isCurrentResult

  useEffect(() => {
    let active = true
    if (!requestKey) return () => { active = false }

    const params = { date }
    const ids = serviceIds.split(',')
    if (ids.length === 1) params.serviceId = ids[0]
    else params.serviceIds = serviceIds
    api.get('/availability', { params })
      .then(({ data }) => {
        if (!active) return
        setAvailability({
          requestKey,
          slots: data.slots || [],
          error: data.slots?.length ? '' : data.reason || 'No available drop-off times for this date and service selection.'
        })
      })
      .catch(err => {
        if (active) setAvailability({
          requestKey,
          slots: [],
          error: err.response?.data?.error || 'Could not load available drop-off times.'
        })
      })

    return () => { active = false }
  }, [date, serviceIds, requestKey])

  return <div className="field availability-picker">
    <span className="field-label">Preferred drop-off</span>
    <div className="field-row">
      <label className="field-label">
        Date
        <input
          type="date"
          min={workshopDateKey()}
          value={date}
          required
          onChange={event => updateBike(bike.key, { preferredDate: event.target.value, preferredAt: '' })}
        />
      </label>
      <label className="field-label">
        Available time
        <GlideSelect
          ariaLabel="Available time"
          value={bike.preferredAt}
          onChange={(v) => updateBike(bike.key, { preferredAt: v })}
          options={slots.map(slot => ({ value: slot.startsAt, label: workshopTimeLabel(slot.startsAt) }))}
          placeholder={loading ? 'Checking availability…' : serviceIds ? 'Choose an available time' : 'Choose services first'}
          disabled={loading || !serviceIds || !slots.length}
          menuWidth={260}
          surfaceColor="var(--surface-solid, #1a1a1a)"
          highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
          textColor="var(--ink)"
          accentColor="var(--ink)"
          showTags={false}
          className="glide-select--field"
        />
      </label>
    </div>
    <span className="field-hint" aria-live="polite">
      Times are shown in the workshop’s Asia/Manila time zone.
      {error ? ` ${error}` : loading ? ' Checking slots…' : slots.length ? ` ${slots.length} time${slots.length === 1 ? '' : 's'} available.` : ''}
    </span>
  </div>
}

/* ── Account page ─────────────────────────────────────────── */
function ReviewForm({ booking, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [hoverStar, setHoverStar] = useState(0)
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true)
    try {
      await api.post(`/bookings/${booking.id}/review`, { rating, comment, anonymous })
      onSubmitted({ rating, comment, anonymous })
    } catch (err) { setError(err.response?.data?.error || 'Could not submit your review.') }
    finally { setBusy(false) }
  }
  const ratingLabels = ['Choose a rating', 'Needs work', 'Could be better', 'Good repair', 'Great service', 'Excellent work']
  return <form className="customer-review-form" onSubmit={submit}>
    <div className="review-form-heading">
      <span className="review-form-icon" aria-hidden="true">✦</span>
      <div><strong>How was this repair?</strong><span className="review-eligibility">Share a rating and comment for this completed booking.</span></div>
    </div>
    <div className="review-rating-wrap">
      <div className="review-rating" role="group" aria-label="Choose a star rating" onMouseLeave={() => setHoverStar(0)}>{[1, 2, 3, 4, 5].map(star => <button key={star} type="button" className={[star <= rating ? 'selected' : '', star <= hoverStar && star > rating ? 'preview' : ''].filter(Boolean).join(' ')} aria-label={`${star} star${star === 1 ? '' : 's'}`} aria-pressed={rating === star} onClick={() => setRating(star)} onMouseEnter={() => setHoverStar(star)} onFocus={() => setHoverStar(star)} onBlur={() => setHoverStar(0)}>{String.fromCharCode(9733)}</button>)}</div>
      <span className="review-rating-label" aria-live="polite">{ratingLabels[hoverStar || rating]}</span>
    </div>
    <label className="field-label review-comment-field" htmlFor={`review-${booking.id}`}><span>Your comment</span><textarea id={`review-${booking.id}`} value={comment} onChange={event => setComment(event.target.value)} minLength={3} maxLength={1500} rows={4} required placeholder="What stood out about the repair or service?" /><small>{comment.length}/1500</small></label>
    <label className="review-anonymous"><input type="checkbox" checked={anonymous} onChange={event => setAnonymous(event.target.checked)} /><span><strong>Post anonymously</strong><small>Your name will not appear with this review.</small></span></label>
    {error && <div className="msg msg-error" role="alert">{error}</div>}
    <div className="review-form-footer"><span className="review-required">Rating and comment required</span><button className="btn btn-primary btn-sm" disabled={busy || rating < 1}>{busy ? 'Posting review...' : 'Post review'}</button></div>
  </form>
}

function AccountPage({ user, dark }) {
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [paymentError, setPaymentError] = useState('')
  const [error, setError]       = useState('')
  const [activeFolder, setActiveFolder] = useState('pending')
  const [selectedBookingId, setSelectedBookingId] = useState(null)

  async function loadBookings() {
    const [bookingResult, paymentResult] = await Promise.allSettled([
      api.get('/bookings/mine'),
      api.get('/customers/me/payments'),
    ])
    if (bookingResult.status === 'fulfilled') {
      setBookings(bookingResult.value.data.bookings)
      setError('')
    } else {
      setError(bookingResult.reason.response?.data?.error || 'Could not load bookings.')
    }
    if (paymentResult.status === 'fulfilled') {
      setPayments(paymentResult.value.data.payments)
      setPaymentError('')
    } else {
      setPaymentError(paymentResult.reason.response?.data?.error || 'Could not load payment history.')
    }
  }

  // This effect starts asynchronous requests; state updates happen only after those requests settle.
  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    loadBookings()
  }, [])

  /* Booking folders — Pending holds everything still moving (reviews,
     payments, questions, repairs); Completed files finished requests. */
  const pendingBookings = bookings.filter(item => item.status !== 'completed' && item.status !== 'cancelled')
  const completedBookings = bookings.filter(item => item.status === 'completed' || item.status === 'cancelled')
  const visibleBookings = activeFolder === 'pending' ? pendingBookings : activeFolder === 'completed' ? completedBookings : []
  const pendingCount = pendingBookings.length
  const completedCount = completedBookings.length

  /* Default to whichever folder actually has bookings after loading. */
  useEffect(() => {
    if (!bookings.length) return
    if (activeFolder === 'pending' && !pendingCount && completedCount) setActiveFolder('completed')
    if (activeFolder === 'completed' && !completedCount && pendingCount) setActiveFolder('pending')
  }, [bookings, activeFolder, pendingCount, completedCount])

  /* Cards file in with a stagger whenever the open folder changes. */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = document.querySelectorAll('.account-bookings-page .booking-list .booking-card')
    if (!cards.length) return
    gsap.fromTo(cards, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06, overwrite: true, clearProps: 'transform,opacity' })
  }, [activeFolder, bookings])

  const papersFor = (list, emptyTitle, emptyBody) => (list.length
    ? list.slice(0, 6).map(item => ({
      title: item.booking_ref,
      description: `${item.service_name || 'Service'} · ${item.status.replaceAll('_', ' ')} · ${dt(item.scheduled_at || item.preferred_at)}`,
    }))
    : [{ title: emptyTitle, description: emptyBody }])

  function openBookingFolder(group, booking) {
    setActiveFolder(group)
    if (!booking) return
    setSelectedBookingId(booking.id)
    /* Wait a beat so the newly-opened folder's list has mounted. */
    window.setTimeout(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(`account-booking-${booking.id}`)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
    }, 80)
  }

  return (
    <>
      <div className="page-banner page-banner-animated">
        <PageBannerBackground dark={dark} />
        <div className="page-banner-col">
          <span className="eyebrow">Customer account</span>
          <h1 className="page-h1">Your bookings.</h1>
          <p className="page-lead">Welcome back, {user.fullName}. Here are your requests and repair updates.</p>
        </div>
      </div>
      <main className="page-body account-bookings-page">
        <div className="dash-hd">
          <div><span className="eyebrow">Booking history</span><h2 className="section-h2">My requests.</h2></div>
          <Link className="btn btn-primary" to="/book">New booking</Link>
        </div>
        {error && <div className="msg msg-error">{error}</div>}
        {!bookings.length && !error ? (
          <div className="empty">
            <div className="empty-icon">↗</div>
            <h2>Your next ride starts here.</h2>
            <p>You haven't sent a booking request yet.</p>
            <Link className="btn btn-primary" to="/book">Request a service</Link>
          </div>
        ) : (
          <>
            <div className="booking-folders">
              <div className="booking-folder-cell">
                <Folder
                  label={`Pending · ${pendingBookings.length}`}
                  items={papersFor(pendingBookings, 'No pending bookings', 'New requests and work in progress will be filed here.')}
                  mode="book"
                  variant="glass"
                  layout="spread"
                  color="#3d8bff"
                  paperColor="#ffffff"
                  tabPosition="right"
                  openOn="click"
                  open={activeFolder === 'pending'}
                  onOpenChange={open => { if (open) { setActiveFolder('pending') } else { setActiveFolder(null) } setSelectedBookingId(null) }}
                  size={1}
                  frost={0.18}
                  tilt={0.5}
                  speed={1}
                  bounce={0.3}
                  peek
                  intro
                  draggable
                  zoomOnClick={false}
                  theme={dark ? 'dark' : 'light'}
                  onItemClick={(_, index) => { const booking = pendingBookings[index]; if (booking) openBookingFolder('pending', booking) }}
                />
                <p className="booking-folder-caption">Waiting · in progress · needs action</p>
              </div>
              <div className="booking-folder-cell">
                <Folder
                  label={`Completed · ${completedBookings.length}`}
                  items={papersFor(completedBookings, 'No completed bookings', 'Finished, paid and reviewed rides will be filed here.')}
                  mode="book"
                  variant="glass"
                  layout="spread"
                  color="#7ee2b8"
                  paperColor="#ffffff"
                  tabPosition="right"
                  openOn="click"
                  open={activeFolder === 'completed'}
                  onOpenChange={open => { if (open) { setActiveFolder('completed') } else { setActiveFolder(null) } setSelectedBookingId(null) }}
                  size={1}
                  frost={0.18}
                  tilt={0.5}
                  speed={1}
                  bounce={0.3}
                  peek
                  intro
                  draggable
                  zoomOnClick={false}
                  theme={dark ? 'dark' : 'light'}
                  onItemClick={(_, index) => { const booking = completedBookings[index]; if (booking) openBookingFolder('completed', booking) }}
                />
                <p className="booking-folder-caption">Serviced · handed over · reviewed</p>
              </div>
            </div>
            {!activeFolder ? null : visibleBookings.length ? (
              <div className="booking-list">
                {visibleBookings.map(item => {
                  const payment = payments.find(record => String(record.booking_id) === String(item.id))
                  const isFileOpen = selectedBookingId === item.id
                  return (
                    <article className={`booking-card account-booking-card${isFileOpen ? ' is-selected' : ''}`} id={`account-booking-${item.id}`} key={item.id}>
                <div>
                  <div className="booking-ref">{item.booking_ref} · {item.service_name}</div>
                  {item.group_ref && <div className="booking-ref">Request group {item.group_ref} · {item.payment_choice === 'together' ? 'pay together' : 'pay separately'}</div>}
                  <h3>{item.bicycle_type}{item.bicycle_brand ? ` · ${item.bicycle_brand}` : ''}</h3>
                  <p>{item.problem_description}</p>
                  {item.customer_response && <div className="booking-next-step"><strong>Your response</strong><p>{item.customer_response}</p></div>}
                </div>
                <div className="booking-meta">
                  <span className={`status status-${item.status}`}>{item.status.replaceAll('_', ' ')}</span>
                  <span className="booking-time"><small>{item.scheduled_at ? 'Scheduled' : 'Preferred time'}</small>{dt(item.scheduled_at || item.preferred_at)}</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm booking-file-toggle"
                    aria-expanded={isFileOpen}
                    aria-controls={`account-booking-${item.id}`}
                    onClick={() => setSelectedBookingId(current => current === item.id ? null : item.id)}
                  >
                    {isFileOpen ? 'Close file' : 'Open file'}
                  </button>
                </div>
                {isFileOpen && <>
                {(item.status === 'pending_review' || Number(item.photo_count) > 0) && <BookingPhotos booking={item} allowUpload={item.status === 'pending_review'} />}
                {item.booking_group_id && item.payment_choice === 'together'
                  && bookings.find(booking => booking.booking_group_id === item.booking_group_id)?.id === item.id
                  && <GroupBookingPayment bookings={bookings.filter(booking => booking.booking_group_id === item.booking_group_id)} paymentRecords={payments} onUpdated={loadBookings} />}
                {item.status === 'awaiting_customer_response' && <BookingQuestionReply booking={item} onUpdated={loadBookings} />}
                {item.status === 'awaiting_customer' && item.pending_reschedule_id && <BookingRescheduleResponse booking={item} onUpdated={loadBookings} />}
                {(!item.booking_group_id || item.payment_choice !== 'together')
                  && ['awaiting_payment', 'payment_submitted', 'payment_rejected', 'confirmed', 'in_progress', 'completed'].includes(item.status) && (
                  <BookingPayment booking={item} payment={payment} onUpdated={loadBookings} />
                )}
                <BookingCancellation booking={item} onUpdated={loadBookings} />
                <CustomerRepairPanel booking={item} />
                {item.status === 'completed' && (item.review_id ? <div className="review-complete"><div className="review-complete-head"><div><strong>Review submitted</strong><span className="review-complete-note">Thank you for sharing your experience.</span></div><span className="review-complete-rating" aria-label={`${item.review_rating || 0} out of 5 stars`}>{'★'.repeat(Number(item.review_rating || 0))}{'☆'.repeat(5 - Number(item.review_rating || 0))}</span></div><div className="review-complete-meta">{item.review_is_anonymous ? 'Posted anonymously' : 'Posted by you'}</div>{item.review_comment && <p>{item.review_comment}</p>}</div> : <ReviewForm booking={item} onSubmitted={({ rating, comment, anonymous }) => setBookings(current => current.map(booking => booking.id === item.id ? { ...booking, review_id: `local-${item.id}`, review_rating: rating, review_comment: comment, review_is_anonymous: anonymous } : booking))} />)}
                </>}
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="muted booking-folder-empty">{activeFolder === 'pending' ? 'No pending bookings right now — new requests will appear here.' : 'No completed bookings yet — finished rides will appear here.'}</p>
            )}
          </>
        )}
        {paymentError && <div className="msg msg-error" role="alert">{paymentError}</div>}
      </main>
      <Footer />
    </>
  )
}

function BookingCancellation({ booking, onUpdated }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const proofPending = booking.status === 'payment_submitted' || booking.group_payment_status === 'submitted'
  const canCancel = ['pending_review', 'awaiting_customer_response', 'awaiting_customer', 'awaiting_payment', 'payment_rejected', 'confirmed'].includes(booking.status)

  if (proofPending) return <p className="cancellation-blocked" role="status">Cancellation is unavailable while payment proof is awaiting verification.</p>
  if (!canCancel) return null

  async function cancel() {
    if (!window.confirm('Cancel this bicycle booking?')) return
    setBusy(true); setError('')
    try {
      await api.patch(`/bookings/${booking.id}/cancel`)
      await onUpdated()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not cancel this booking.')
    } finally { setBusy(false) }
  }

  return <div className="booking-cancel-action">
    <button className="btn btn-danger btn-sm" type="button" disabled={busy} onClick={cancel}>{busy ? 'Cancelling…' : 'Cancel booking'}</button>
    {error && <span className="field-hint" role="alert">{error}</span>}
  </div>
}

function BookingQuestionReply({ booking, onUpdated }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      await api.patch(`/bookings/${booking.id}/respond`, { message })
      setNotice('Your response was sent to the mechanic.')
      setMessage('')
      await onUpdated()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send your response.')
    } finally { setBusy(false) }
  }

  return <form className="booking-next-step booking-response-form" onSubmit={submit}>
    <strong>Question from the mechanic</strong>
    <p>{booking.admin_note || 'The mechanic has a question about this booking.'}</p>
    <label className="field-label">Your reply<textarea value={message} onChange={event => setMessage(event.target.value)} minLength={3} maxLength={1000} rows={3} required /></label>
    {error && <span className="field-hint" role="alert">{error}</span>}
    {notice && <span className="field-hint" role="status">{notice}</span>}
    <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Sending…' : 'Send reply'}</button>
  </form>
}

function BookingRescheduleResponse({ booking, onUpdated }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function respond(decision) {
    setBusy(true); setError(''); setNotice('')
    try {
      await api.patch(`/bookings/${booking.id}/reschedules/${booking.pending_reschedule_id}`, { decision, note })
      setNotice(`Proposed appointment ${decision}.`)
      await onUpdated()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not respond to the proposed appointment.')
    } finally { setBusy(false) }
  }

  return <section className="booking-next-step booking-response-form">
    <strong>Proposed appointment change</strong>
    <p>{dt(booking.proposed_reschedule_at)}</p>
    {booking.admin_note && <p>{booking.admin_note}</p>}
    <label className="field-label">Note to mechanic <span className="field-opt">Optional</span><textarea value={note} onChange={event => setNote(event.target.value)} maxLength={1000} rows={2} /></label>
    {error && <span className="field-hint" role="alert">{error}</span>}
    {notice && <span className="field-hint" role="status">{notice}</span>}
    <div className="modal-actions">
      <button className="btn btn-primary btn-sm" type="button" disabled={busy} onClick={() => respond('accepted')}>{busy ? 'Sending…' : 'Accept new time'}</button>
      <button className="btn btn-outline btn-sm" type="button" disabled={busy} onClick={() => respond('declined')}>Decline new time</button>
    </div>
  </section>
}

function CustomerRepairPanel({ booking }) {
  const [repair, setRepair] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!['in_progress', 'completed'].includes(booking.status)) return undefined
    let active = true
    api.get(`/repairs/${booking.id}`)
      .then(({ data }) => { if (active) { setRepair(data.repair); setError('') } })
      .catch(err => {
        if (!active) return
        if (err.response?.status === 404) setRepair(null)
        else setError(err.response?.data?.error || 'Could not load repair progress.')
      })
    return () => { active = false }
  }, [booking.id, booking.status, refresh])

  async function decide(decision) {
    setBusy(true); setError(''); setNotice('')
    try {
      await api.patch(`/repairs/${repair.id}/estimate`, { decision })
      setNotice(decision === 'approved' ? 'Estimate approved. The mechanic can continue the repair.' : 'Estimate declined. The mechanic may send a revised estimate for your approval.')
      setRefresh(value => value + 1)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit your estimate decision.')
    } finally { setBusy(false) }
  }

  if (!['in_progress', 'completed'].includes(booking.status) || (!repair && !error)) return null
  return <section className="customer-repair-panel">
    <h4>Repair progress</h4>
    {repair && <div className="repair-progress-content">
      <div className="repair-progress-status"><span>Status</span><strong>{label(repair.status)}</strong></div>
      <div className="repair-detail-list">
      {repair.inspection_notes && <div><span>Inspection</span><p>{repair.inspection_notes}</p></div>}
      {repair.estimate_amount !== null && <div><span>Current estimate</span><p>{money(repair.estimate_amount)} <em>{label(repair.estimate_status)}</em></p></div>}
      {repair.estimate_status === 'pending' && repair.status === 'awaiting_customer_approval' && <div className="repair-customer-actions">
        <p>Work is on hold until you approve this estimate.</p>
        <button className="btn btn-primary btn-sm" type="button" disabled={busy} onClick={() => decide('approved')}>Approve estimate</button>
        <button className="btn btn-danger btn-sm" type="button" disabled={busy} onClick={() => decide('declined')}>Decline estimate</button>
      </div>}
      {repair.final_amount !== null && <div><span>Final amount</span><p className="repair-final-amount">{money(repair.final_amount)}</p></div>}
      {repair.completion_notes && <div><span>Completion notes</span><p>{repair.completion_notes}</p></div>}
      {repair.warranty_until && <div><span>Warranty until</span><p>{new Date(`${repair.warranty_until}T00:00:00`).toLocaleDateString()}</p></div>}
      </div>
    </div>}
    {error && <div className="msg msg-error" role="alert">{error}</div>}
    {notice && <div className="msg msg-success" role="status">{notice}</div>}
  </section>
}

function BookingPhotos({ booking, allowUpload = false }) {
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  useEffect(() => {
    let active = true
    const urls = []
    async function load() {
      try {
        const { data } = await api.get(`/bookings/${booking.id}/photos`)
        const loaded = await Promise.all(data.photos.map(async photo => {
          const result = await api.get(`/booking-photos/${photo.id}`, { responseType: 'blob' })
          const url = URL.createObjectURL(result.data)
          urls.push(url)
          return { id: photo.id, url }
        }))
        if (active) setPhotos(loaded)
        else urls.forEach(url => URL.revokeObjectURL(url))
      } catch {
        if (active) setError('Could not load bicycle photos.')
      }
    }
    load()
    return () => { active = false; urls.forEach(url => URL.revokeObjectURL(url)) }
  }, [booking.id, refreshKey])

  async function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const files = Array.from(form.elements.photos.files || [])
    if (!files.length) return
    setBusy(true); setError('')
    let uploadedCount = 0
    try {
      if (files.length > 3 - photos.length) throw new Error(`You can add up to ${3 - photos.length} more photo(s).`)
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) throw new Error('Each bicycle photo must be 10 MB or smaller.')
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose JPEG, PNG, or WebP photos.')
        await api.post(`/bookings/${booking.id}/photos`, { photoData: await fileAsDataUrl(file) })
        uploadedCount += 1
      }
      form.reset()
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not upload bicycle photos.')
    } finally {
      if (uploadedCount > 0) setRefreshKey(value => value + 1)
      setBusy(false)
    }
  }

  if (!photos.length && !allowUpload && !error) return null
  return <>
    {photos.length > 0 && <div className="booking-photo-list" aria-label="Bicycle photos">{photos.map((photo, index) => <PortfolioImage key={photo.id} className="thumb" src={photo.url} alt={`Bicycle photo ${index + 1}`} />)}</div>}
    {allowUpload && photos.length < 3 && <form className="booking-photo-upload" onSubmit={upload}>
      <label className="field-label">Add bicycle photos (up to {3 - photos.length} more, 10 MB each)<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required /></label>
      <button className="btn btn-outline btn-sm" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload photos'}</button>
    </form>}
    {error && <p className="field-hint" role="alert">{error}</p>}
  </>
}

function GroupBookingPayment({ bookings, paymentRecords, onUpdated }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [method, setMethod] = useState('gcash')
  const groupId = bookings[0].booking_group_id
  const groupStatus = bookings[0].group_payment_status
  const amountDue = bookings.reduce((total, booking) => {
    const target = Number(booking.final_amount ?? booking.estimated_amount ?? 0)
    return total + Math.max(0, target - Number(booking.verified_amount || 0))
  }, 0)
  const canSubmit = bookings.every(booking => ['awaiting_payment', 'payment_rejected'].includes(booking.status))
    && amountDue > 0 && groupStatus !== 'submitted'
  const allApproved = bookings.every(booking => ['awaiting_payment', 'payment_rejected'].includes(booking.status))
  const paymentTransactions = bookings.flatMap(booking => {
    const record = paymentRecords.find(payment => String(payment.booking_id) === String(booking.id))
    return (record?.transactions || [])
      .filter(transaction => transaction.group_payment_id)
      .map(transaction => ({ ...transaction, bookingRef: booking.booking_ref }))
  })

  async function submitPayment(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const proofFile = form.elements.proof.files[0]
    if (!proofFile) return
    setBusy(true); setError(''); setNotice('')
    try {
      if (proofFile.size > MAX_IMAGE) throw new Error('Payment proof must be 5 MB or smaller.')
      await api.post(`/booking-groups/${groupId}/payments`, {
        amount: values.amount,
        method: values.method,
        transactionRef: values.transactionRef,
        proofData: await fileAsDataUrl(proofFile),
      })
      setNotice('Combined payment submitted for mechanic verification.')
      form.reset()
      await onUpdated()
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not submit combined payment.')
    } finally { setBusy(false) }
  }

  return <section className="booking-payment">
    <h4>Pay for all bicycles together</h4>
    <p>Combined amount due: <strong>{money(amountDue)}</strong></p>
    {!allApproved && !['submitted', 'verified'].includes(groupStatus) && <p>Combined payment is available after every bicycle has been approved.</p>}
    {groupStatus === 'submitted' && <p>Your combined payment is awaiting mechanic verification.</p>}
    {groupStatus === 'verified' && <p>Your combined payment was verified.</p>}
    {groupStatus === 'rejected' && <p>The previous combined payment was rejected. {bookings[0].group_payment_note || 'Please review your details and submit again.'}</p>}
    {canSubmit && <form className="workspace-form" onSubmit={submitPayment}>
      <div className="field-row">
        <label className="field-label">Amount due (PHP)<input name="amount" type="number" min="0.01" step="0.01" required defaultValue={amountDue.toFixed(2)} /></label>
        <label className="field-label">Method
          <input type="hidden" name="method" value={method} />
          <GlideSelect
            ariaLabel="Payment method"
            value={method}
            onChange={(v) => setMethod(v)}
            options={[{ value: 'gcash', label: 'E-wallet' }, { value: 'bank_transfer', label: 'Bank transfer' }]}
            menuWidth={180}
            surfaceColor="var(--surface-solid, #1a1a1a)"
            highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
            textColor="var(--ink)"
            accentColor="var(--ink)"
            showTags={false}
            className="glide-select--field"
          />
        </label>
      </div>
      <label className="field-label">Transaction reference<input name="transactionRef" minLength={3} maxLength={160} required /></label>
      <label className="field-label">Receipt (JPEG, PNG or PDF)<input name="proof" type="file" accept="image/jpeg,image/png,application/pdf" required /></label>
      <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Submitting…' : 'Submit combined payment'}</button>
    </form>}
    {bookings.some(booking => booking.payment_status === 'paid') && <p>Some bicycles are already paid in full.</p>}
    <PaymentHistory transactions={paymentTransactions} />
    {error && <div className="msg msg-error" role="alert">{error}</div>}
    {notice && <div className="msg msg-success" role="status">{notice}</div>}
  </section>
}

function PaymentHistory({ transactions }) {
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  async function openProof(transactionId) {
    setBusyId(transactionId)
    setError('')
    try {
      const { data } = await api.get(`/payments/transactions/${transactionId}/proof`, { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      window.open(url, '_blank', 'noopener,noreferrer')
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not open payment receipt.')
    } finally {
      setBusyId(null)
    }
  }

  if (!transactions.length) return null
  return <div className="payment-history">
    <strong>Payment history</strong>
    {transactions.map(transaction => (
      <div className="payment-history-entry" key={transaction.id}>
        <div className="payment-entry-main">
          <strong className="payment-entry-amount">{money(transaction.amount)}</strong>
          <span className="payment-entry-status">{label(transaction.status)}</span>
        </div>
        <div className="payment-entry-meta">
          <span>{label(transaction.method)}</span>
          {transaction.transaction_ref && <span>Reference: {transaction.transaction_ref}</span>}
          {transaction.bookingRef && <span>{transaction.bookingRef}</span>}
        </div>
        {transaction.verified_at && <small className="payment-entry-verified">Verified {dt(transaction.verified_at)}</small>}
        {transaction.admin_note && <p>{transaction.admin_note}</p>}
        {transaction.has_proof && <button className="btn btn-outline btn-sm" type="button" disabled={busyId === transaction.id} onClick={() => openProof(transaction.id)}>{busyId === transaction.id ? 'Opening receipt…' : 'View receipt'}</button>}
      </div>
    ))}
    {error && <div className="msg msg-error" role="alert">{error}</div>}
  </div>
}

function BookingPayment({ booking, payment, onUpdated }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [address, setAddress] = useState('')
  const [addressBusy, setAddressBusy] = useState(false)
  const [method, setMethod] = useState('gcash')

  async function submitPayment(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const proofFile = form.elements.proof.files[0]
    if (!proofFile) return
    setBusy(true); setError(''); setNotice('')
    try {
      if (proofFile.size > MAX_IMAGE) throw new Error('Payment proof must be 5 MB or smaller.')
      const proofData = await fileAsDataUrl(proofFile)
      await api.post('/payments', {
        bookingId: booking.id,
        amount: values.amount,
        method: values.method,
        transactionRef: values.transactionRef,
        proofData,
      })
      setNotice('Payment submitted. The mechanic must verify it before the booking is confirmed.')
      form.reset()
      await onUpdated()
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Could not submit payment.')
    } finally { setBusy(false) }
  }

  async function revealAddress() {
    setAddressBusy(true); setError('')
    try {
      const { data } = await api.get(`/bookings/${booking.id}/location`)
      setAddress(data.address)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load the workshop address.')
    } finally { setAddressBusy(false) }
  }

  const paymentTarget = Number(booking.final_amount ?? booking.estimated_amount ?? 0)
  const amountDue = Math.max(0, paymentTarget - Number(booking.verified_amount || 0))
  const canSubmit = ['awaiting_payment', 'payment_rejected', 'confirmed', 'in_progress', 'completed'].includes(booking.status)
  return (
    <section className="booking-payment">
      <h4>Payment</h4>
      <div className="payment-summary" aria-label="Payment summary">
        <div><span>Payment status</span><strong className={`payment-summary-status status-${booking.payment_status || 'pending'}`}>{label(booking.payment_status || 'pending')}</strong></div>
        <div><span>Amount due</span><strong>{money(amountDue)}</strong></div>
        <div><span>Verified paid</span><strong>{money(booking.verified_amount)}</strong></div>
      </div>
      <PaymentHistory transactions={payment?.transactions || []} />
      {canSubmit && amountDue > 0 && (
        <>
          <p className="payment-instructions">{booking.status === 'awaiting_payment'
            ? 'Submit your e-wallet or bank-transfer receipt within two hours. Payment is not confirmed until the mechanic verifies it.'
            : booking.status === 'payment_rejected'
              ? 'Your previous payment was not verified. Correct the issue and submit new proof.'
            : 'Submit payment for the outstanding repair balance. Payment is not confirmed until the mechanic verifies it.'}</p>
          <form className="workspace-form" onSubmit={submitPayment}>
            <div className="field-row">
              <label className="field-label">Amount due (PHP)<input name="amount" type="number" min="0.01" step="0.01" max={amountDue || undefined} required defaultValue={amountDue || ''} /></label>
              <label className="field-label">Method
                <input type="hidden" name="method" value={method} />
                <GlideSelect
                  ariaLabel="Payment method"
                  value={method}
                  onChange={(v) => setMethod(v)}
                  options={[{ value: 'gcash', label: 'E-wallet' }, { value: 'bank_transfer', label: 'Bank transfer' }]}
                  menuWidth={180}
                  surfaceColor="var(--surface-solid, #1a1a1a)"
                  highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
                  textColor="var(--ink)"
                  accentColor="var(--ink)"
                  showTags={false}
                  className="glide-select--field"
                />
              </label>
            </div>
            <label className="field-label">Transaction reference<input name="transactionRef" minLength={3} maxLength={160} required /></label>
            <label className="field-label">Receipt (JPEG, PNG or PDF)<input name="proof" type="file" accept="image/jpeg,image/png,application/pdf" required /></label>
            <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Submitting…' : 'Submit payment for review'}</button>
          </form>
        </>
      )}
      {booking.status === 'payment_submitted' && <p>Your payment proof is awaiting mechanic verification.</p>}
      {booking.payment_status === 'paid' && ['confirmed', 'in_progress', 'completed'].includes(booking.status) && (
        <div>
          {address
            ? <p><strong>Private workshop address:</strong> {address}</p>
            : <button className="btn btn-outline btn-sm" type="button" disabled={addressBusy} onClick={revealAddress}>{addressBusy ? 'Loading…' : 'View workshop address'}</button>}
        </div>
      )}
      {error && <div className="msg msg-error" role="alert">{error}</div>}
      {notice && <div className="msg msg-success" role="status">{notice}</div>}
    </section>
  )
}

/* ── Admin: shared UI ─────────────────────────────────────── */
const MAX_IMAGE = 5 * 1024 * 1024
const label = value => String(value || '').replaceAll('_', ' ')
const toLocalInput = value => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function Modal({ title, onClose, wide, draggable = false, className = '', children }) {
  const canDrag = true
  const canResize = draggable
  // Presentation-layer exit: keep mounted briefly so it can animate out symmetrically.
  const [closing, setClosing] = useState(false)
  const closeTimer = useRef(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])

  const closingRef = useRef(false)
  const dragRef = useRef(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const resizeRef = useRef(null)
  const [panelSize, setPanelSize] = useState(null)
  const [resizing, setResizing] = useState(false)
  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => onCloseRef.current(), 180)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const startDrag = useCallback(event => {
    if (!canDrag || event.button !== 0) return
    const target = event.target
    if (target instanceof Element && target.closest('button, a, input, select, textarea, label, [role="button"], [contenteditable="true"], [data-no-drag], .modal-resize-handle')) return
    event.preventDefault()
    const rect = dialogRef.current?.getBoundingClientRect()
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
      width: rect?.width || 0,
      height: rect?.height || 0
    }
    setDragging(true)
  }, [canDrag, dragOffset.x, dragOffset.y])

  useEffect(() => {
    if (!dragging) return undefined
    const move = event => {
      if (!dragRef.current) return
      const drag = dragRef.current
      const baseLeft = (window.innerWidth - drag.width) / 2
      const baseTop = (window.innerHeight - drag.height) / 2
      const nextX = drag.originX + event.clientX - drag.startX
      const nextY = drag.originY + event.clientY - drag.startY
      setDragOffset({
        x: Math.max(16 - baseLeft, Math.min(window.innerWidth - drag.width - 16 - baseLeft, nextX)),
        y: Math.max(16 - baseTop, Math.min(window.innerHeight - drag.height - 16 - baseTop, nextY))
      })
    }
    const end = () => {
      dragRef.current = null
      setDragging(false)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', end, { once: true })
    window.addEventListener('pointercancel', end, { once: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [dragging, requestClose])

  const startResize = useCallback(event => {
    if (!canResize) return
    event.preventDefault()
    event.stopPropagation()
    const rect = dialogRef.current?.getBoundingClientRect()
    if (!rect) return
    resizeRef.current = { startX: event.clientX, startY: event.clientY, width: rect.width, height: rect.height }
    setPanelSize({ width: rect.width, height: rect.height })
    setResizing(true)
  }, [canResize])

  useEffect(() => {
    if (!resizing) return undefined
    const move = event => {
      const resize = resizeRef.current
      if (!resize) return
      setPanelSize({
        width: Math.max(360, Math.min(window.innerWidth - 32, resize.width + event.clientX - resize.startX)),
        height: Math.max(360, Math.min(window.innerHeight - 32, resize.height + event.clientY - resize.startY))
      })
    }
    const end = () => { resizeRef.current = null; setResizing(false) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', end, { once: true })
    window.addEventListener('pointercancel', end, { once: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [resizing])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  // Focus management: move focus in, trap Tab, restore on unmount. Presentation-layer only.
  const dialogRef = useRef(null)
  const restoreFocusRef = useRef(null)
  useEffect(() => {
    restoreFocusRef.current = document.activeElement
    const dialog = dialogRef.current
    const focusable = () => Array.from(dialog?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') || []).filter(el => el.offsetParent !== null)
    const first = focusable()[0]
    ;(first || dialog)?.focus?.({ preventScroll: true })
    const onKey = event => {
      if (event.key === 'Escape') { requestClose(); return }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (items.length === 0) { event.preventDefault(); return }
      const firstItem = items[0]
      const lastItem = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === firstItem || !dialog.contains(document.activeElement))) { event.preventDefault(); lastItem.focus() }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      restoreFocusRef.current?.focus?.({ preventScroll: true })
    }
  }, [requestClose])

  const panelMotion = { initial: { scale: 0.9, filter: 'blur(10px)', y: '100%' }, animate: { scale: 1, filter: 'blur(0px)', y: 0 } }

  return (
    <div className={'modal-backdrop' + (closing ? ' is-closing' : '')} onMouseDown={event => { if (event.target === event.currentTarget) requestClose() }}>
      <div style={{ transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`, width: panelSize ? `${panelSize.width}px` : undefined, maxWidth: '100%' }}>
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          style={{ width: panelSize ? `${panelSize.width}px` : undefined, height: panelSize ? `${panelSize.height}px` : undefined, cursor: dragging ? 'grabbing' : undefined }}
          className={'modal' + (wide ? ' modal-wide' : '') + (className ? ` ${className}` : '') + ((dragging || resizing) ? ' is-dragging' : '')}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={panelMotion.initial}
          animate={panelMotion.animate}
          transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          onPointerDown={startDrag}
        >
          <div className="modal-hd">
            <h3>{title}</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={requestClose}>Close</button>
          </div>
          {children}
          {canResize && <span className="modal-resize-handle" onPointerDown={startResize} role="button" tabIndex="0" aria-label="Resize service editor" />}
        </motion.div>
      </div>
    </div>
  )
}

function DataTable({ columns, empty, className = '', children }) {
  const rows = Array.isArray(children) ? children.length : children ? 1 : 0
  return (
    <div className={'table-wrap ' + className}>
      <table className="data-table">
        <thead>
          <tr>{columns.map(col => typeof col === 'string'
            ? <th key={col} scope="col">{col}</th>
            : <th key={col.label} scope="col" className={col.num ? 'num' : ''}>{col.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows ? children : <tr><td className="table-empty" colSpan={columns.length}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

function DurationField({ label: fieldLabel, name, defaultMinutes, minMinutes = 1, maxMinutes = 1440 }) {
  const initialUnit = defaultMinutes >= 60 && defaultMinutes % 60 === 0 ? 'hours' : 'minutes'
  const [unit, setUnit] = useState(initialUnit)
  const [amount, setAmount] = useState(String(initialUnit === 'hours' ? defaultMinutes / 60 : defaultMinutes))
  const multiplier = unit === 'hours' ? 60 : 1
  const min = minMinutes / multiplier
  const max = maxMinutes / multiplier

  function changeUnit(nextUnit) {
    if (nextUnit === unit) return
    const currentMinutes = Number(amount) * multiplier
    setUnit(nextUnit)
    setAmount(String(currentMinutes / (nextUnit === 'hours' ? 60 : 1)))
  }

  return (
    <div className="field">
      <span className="field-label">{fieldLabel}</span>
      <div className="field-row">
        <label className="field-label">
          Value
          <input
            name={`${name}Value`}
            type="number"
            min={min}
            max={max}
            step={unit === 'hours' ? 'any' : 1}
            value={amount}
            onChange={event => setAmount(event.target.value)}
            required
          />
        </label>
        <label className="field-label">
          Unit
          <input type="hidden" name={`${name}Unit`} value={unit} />
          <GlideSelect
            ariaLabel="Unit"
            value={unit}
            onChange={(v) => changeUnit(v)}
            options={[{ value: 'minutes', label: 'Minutes' }, { value: 'hours', label: 'Hours' }]}
            menuWidth={140}
            surfaceColor="var(--surface-solid, #1a1a1a)"
            highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
            textColor="var(--ink)"
            accentColor="var(--ink)"
            showTags={false}
            className="glide-select--field"
          />
        </label>
      </div>
    </div>
  )
}

function durationInMinutes(values, name) {
  const amount = Number(values[`${name}Value`])
  const multiplier = values[`${name}Unit`] === 'hours' ? 60 : 1
  return Math.round(amount * multiplier)
}

/* ── Admin: catalog forms ─────────────────────────────────── */
function ServiceForm({ item, busy, onSubmit }) {
  return (
    <form className="workspace-form service-form" onSubmit={onSubmit}>
      <label className="field-label">Service name<input name="name" defaultValue={item?.name} required minLength={2} maxLength={120} /></label>
      <label className="field-label">Description<textarea name="description" defaultValue={item?.description} rows={3} required maxLength={2000} /></label>
      <label className="field-label">{item ? 'Replace service picture' : 'Service picture'} <span className="field-opt">Optional</span><input name="image" type="file" accept="image/jpeg,image/png,image/webp" /><span className="file-input-note">{item ? 'Leave empty to keep the current picture. ' : ''}JPEG, PNG, or WebP · up to 5 MB. This appears in the public service carousel.</span>{item?.image_url && <img className="profile-image-preview service-image-preview" src={mediaUrl(item.image_url)} alt="Current service preview" />}</label>
      <div className="field-row">
        <label className="field-label">Starting price (PHP)<input name="startingPrice" type="number" min="0" step="0.01" defaultValue={item?.starting_price} required /></label>
      </div>
      <DurationField label="Estimated service duration" name="estimatedDuration" defaultMinutes={Number(item?.estimated_minutes ?? 60)} />
      <div className="service-form-options">
        <label className="workspace-check"><input name="requiresInspection" type="checkbox" defaultChecked={Boolean(item?.requires_inspection)} /><span>Inspection required</span></label>
        {item && <label className="workspace-check"><input name="isActive" type="checkbox" defaultChecked={Boolean(item.is_active)} /><span>Visible</span></label>}
      </div>
      <div className="service-form-actions">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Create service'}</button>
      </div>
    </form>
  )
}

function BuildForm({ item, busy, onSubmit }) {
  return (
    <form className="workspace-form" onSubmit={onSubmit}>
      <label className="field-label">Build title<input name="title" defaultValue={item?.title} required minLength={2} maxLength={140} /></label>
      <label className="field-label">Owner name<input name="ownerName" defaultValue={item?.owner_name} required minLength={2} maxLength={120} /></label>
      <label className="field-label">Owner social link <span className="field-opt">Optional · HTTPS</span><input name="socialUrl" type="url" defaultValue={item?.social_url || ''} placeholder="https://instagram.com/..." /></label>
      <label className="field-label">{item ? 'Replace photo' : 'Bike photo'}{item && <span className="field-opt">Optional</span>}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!item} /><span className="file-input-note">{item ? 'Leave empty to keep the current photo. ' : ''}JPEG, PNG, or WebP · up to 5 MB</span></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : item ? 'Save build' : 'Publish build'}</button>
    </form>
  )
}

function CertForm({ item, busy, onSubmit }) {
  return (
    <form className="workspace-form" onSubmit={onSubmit}>
      <label className="field-label">Provider<input name="body" defaultValue={item?.body} required minLength={2} maxLength={80} placeholder="Shimano, SRAM..." /></label>
      <label className="field-label">Certificate title<input name="title" defaultValue={item?.title} required minLength={2} maxLength={180} /></label>
      <label className="field-label">Year<input name="year" defaultValue={item?.year} required minLength={2} maxLength={20} placeholder="2025" /></label>
      <label className="field-label">{item ? 'Replace image' : 'Certificate image'}{item && <span className="field-opt">Optional</span>}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!item} /><span className="file-input-note">{item ? 'Leave empty to keep the current image. ' : ''}JPEG, PNG, or WebP · up to 5 MB</span></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : item ? 'Save certification' : 'Publish certification'}</button>
    </form>
  )
}

const CATALOG = {
  services: {
    label: 'Services', one: 'Service', list: '/admin/services', admin: '/admin/services', key: 'services', Form: ServiceForm,
    blurb: 'Every service customers can request. Hidden services stay saved but do not appear on the site.',
    columns: ['Photo', 'Service', 'Description', { label: 'Price', num: true }, { label: 'Time', num: true }, 'Inspection', 'Status', { label: 'Actions', num: true }],
  },
  builds: {
    label: 'Featured builds', one: 'Build', list: '/builds', admin: '/admin/builds', key: 'builds', Form: BuildForm,
    blurb: 'Bike photos, owners and links shown in the public mechanic profile.',
    columns: ['Photo', 'Title', 'Owner', 'Social', { label: 'Actions', num: true }],
  },
  certifications: {
    label: 'Certifications', one: 'Certification', list: '/certifications', admin: '/admin/certifications', key: 'certifications', Form: CertForm,
    blurb: 'Certificates shown on the public mechanic profile.',
    columns: ['Image', 'Provider', 'Certificate', { label: 'Year', num: true }, { label: 'Actions', num: true }],
  },
}

function AdminCatalog({ section }) {
  const cfg = CATALOG[section]
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(null)   // null = closed, { item: null } = add, { item } = edit
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [rowReset, setRowReset] = useState({})   // remounts a SwipeRow after a cancelled/failed swipe-delete

  async function load() {
    setLoading(true)
    try {
      const { data } = await api.get(cfg.list)
      setItems(data[cfg.key] || []); setError('')
    } catch (err) { setError(err.response?.data?.error || 'Could not load ' + cfg.label.toLowerCase() + '.') }
    finally { setLoading(false) }
  }
  // Reset the section editor before the async catalog request populates the new section.
  useEffect(() => { setItems([]); setModal(null); setNotice(''); load() }, [section]) // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  async function run(action, message) {
    setBusy(true); setError(''); setNotice('')
    try { await action(); setNotice(message); await load(); return true }
    catch (err) { setError(err.response?.data?.error || err.message || 'Could not save this item.'); return false }
    finally { setBusy(false) }
  }
  async function readImage(form) {
    const file = form.elements.image?.files[0]
    if (!file) return undefined
    if (file.size > MAX_IMAGE) throw new Error('That image is larger than 5 MB. Choose a smaller file.')
    return fileAsDataUrl(file)
  }
  async function submit(event, item) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    let ok = false
    if (section === 'services') {
      const body = {
        name: values.name,
        description: values.description,
        startingPrice: values.startingPrice,
        estimatedMinutes: durationInMinutes(values, 'estimatedDuration'),
        requiresInspection: values.requiresInspection === 'on',
      }
      const imageData = await readImage(form)
      if (imageData) body.imageData = imageData
      ok = item
        ? await run(() => api.put(`${cfg.admin}/${item.id}`, { ...body, isActive: values.isActive === 'on' }), 'Service updated.')
        : await run(() => api.post(cfg.admin, body), 'Service added.')
    } else {
      const pick = imageData => section === 'builds'
        ? { title: values.title, ownerName: values.ownerName, socialUrl: values.socialUrl, imageData }
        : { body: values.body, title: values.title, year: values.year, imageData }
      ok = await run(async () => {
        const body = pick(await readImage(form))
        return item ? api.put(`${cfg.admin}/${item.id}`, body) : api.post(cfg.admin, body)
      }, cfg.one + (item ? ' updated.' : ' published.'))
    }
    if (ok) setModal(null)
  }
  const bumpRow = id => setRowReset(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  async function remove(item) {
    const name = item.name || item.title
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) { bumpRow(item.id); return false }
    const ok = await run(() => api.delete(`${cfg.admin}/${item.id}`), cfg.one + ' removed.')
    if (!ok) bumpRow(item.id)
    return ok
  }

  // Descriptive rows swipe open to Edit; a full swipe (or tapping Delete) commits the delete.
  const swipeRow = (item, title, description, meta) => (
    <SwipeRow
      key={`${item.id}-${rowReset[item.id] || 0}`}
      label={title}
      height={96}
      radius={16}
      actionWidth={80}
      direction="left"
      actionColor="#e5484d"
      drawerColor="#3f3f46"
      rowColor="var(--surface-solid)"
      textColor="var(--ink)"
      disabled={busy}
      style={{ marginBottom: 8 }}
      actions={[
        { id: 'delete', label: 'Delete', icon: <HugeiconsIcon icon={Delete02Icon} size={20} /> },
        { id: 'edit', label: 'Edit', icon: <HugeiconsIcon icon={PencilEdit02Icon} size={20} />, onSelect: () => { setError(''); setModal({ item }) } },
      ]}
      onCommit={action => { if (action.id === 'delete') remove(item) }}
    >
      {item.image_url && <PortfolioImage className="swipe-row-thumb" src={mediaUrl(item.image_url)} alt={title} />}
      <span className="swipe-row-content">
        <strong>{title}</strong>
        {description && <span className="swipe-row-desc">{description}</span>}
        {meta && <span className="swipe-row-meta">{meta}</span>}
      </span>
    </SwipeRow>
  )

  let rows = []
  if (section === 'services') rows = items.map(s => swipeRow(s, s.name, s.description, `${money(s.starting_price)} · ${s.estimated_minutes} min${s.requires_inspection ? ' · Inspection required' : ''} · ${s.is_active ? 'Visible' : 'Hidden'}`))
  if (section === 'builds') rows = items.map(b => swipeRow(b, b.title, b.owner_name ? `Owner: ${b.owner_name}` : '', b.social_url ? 'Has social link' : ''))
  if (section === 'certifications') rows = items.map(c => swipeRow(c, c.title, c.body, c.year ? String(c.year) : ''))

  const Form = cfg.Form
  const errorBox = error && <div className="msg msg-error" role="alert">{error}</div>
  return (
    <section className={'admin-catalog-panel' + (section === 'services' ? ' admin-services-panel' : '')}>
      <div className="table-bar">
        <div><h2>{cfg.label}</h2><p>{cfg.blurb}</p></div>
        <div className="table-bar-actions">
          <span className="count-chip">{items.length} total</span>
          <button className="btn btn-outline btn-sm" type="button" onClick={load}>Refresh</button>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => { setError(''); setModal({ item: null }) }}>+ Add {cfg.one.toLowerCase()}</button>
        </div>
      </div>
      {!modal && errorBox}
      {notice && <div className="msg msg-success" role="status">{notice}</div>}
      {loading ? <p className="muted">Loading…</p> : items.length ? <div className="admin-swipe-list">{rows}</div> : <p className="muted">{'No ' + cfg.label.toLowerCase() + ' yet. Use the add button to create one.'}</p>}
      {modal && (
        <Modal draggable={section === 'services'} className={section === 'services' ? `service-editor-modal ${modal.item ? 'is-editing' : 'is-adding'}` : ''} title={(modal.item ? 'Edit ' : 'Add ') + cfg.one.toLowerCase()} onClose={() => { setModal(null); setError('') }}>
          {errorBox}
          <Form item={modal.item} busy={busy} onSubmit={event => submit(event, modal.item)} />
        </Modal>
      )}
    </section>
  )
}

/* ── Admin: bookings ──────────────────────────────────────── */
const OPEN_STATUSES = ['pending_review', 'awaiting_customer_response', 'payment_rejected']
const BOOKING_STATUSES = ['pending_review', 'awaiting_customer_response', 'awaiting_customer', 'awaiting_payment', 'payment_submitted', 'payment_rejected', 'confirmed', 'in_progress', 'completed', 'rejected', 'cancelled', 'no_show']

function BookingModal({ item, error, onClose, onUpdate, onRefresh, onProposeReschedule }) {
  const actionable = OPEN_STATUSES.includes(item.status)
  const bike = [item.bicycle_type, item.bicycle_brand, item.bicycle_model].filter(Boolean).join(' · ')
  return (
    <Modal title={item.booking_ref} wide className="booking-review-modal" onClose={onClose}>
      {error && <div className="msg msg-error" role="alert">{error}</div>}
      <dl className="detail-grid booking-review-details">
        <div><dt>Customer</dt><dd>{item.customer_name}<br /><a className="text-link" href={`mailto:${item.customer_email}`}>{item.customer_email}</a></dd></div>
        {item.group_ref && <div><dt>Request group</dt><dd>{item.group_ref} · {item.payment_choice === 'together' ? 'pay together' : 'pay separately'}</dd></div>}
        <div><dt>Status</dt><dd><span className={`status status-${item.status}`}>{label(item.status)}</span></dd></div>
        <div><dt>Service</dt><dd>{item.service_name}</dd></div>
        <div><dt>Bicycle</dt><dd>{bike || '—'}</dd></div>
        <div><dt>Preferred time</dt><dd>{dt(item.preferred_at)}</dd></div>
        <div><dt>Scheduled</dt><dd>{item.scheduled_at ? dt(item.scheduled_at) : 'Not scheduled yet'}</dd></div>
        <div className="detail-wide"><dt>Problem description</dt><dd>{item.problem_description}</dd></div>
        {item.admin_note && <div className="detail-wide"><dt>Your note</dt><dd>{item.admin_note}</dd></div>}
        {item.customer_response && <div className="detail-wide"><dt>Customer response</dt><dd>{item.customer_response}</dd></div>}
        {item.pending_reschedule_id && <div className="detail-wide"><dt>Proposed time</dt><dd>{dt(item.proposed_reschedule_at)}</dd></div>}
      </dl>
      {Number(item.photo_count) > 0 && <BookingPhotos booking={item} />}
      {item.status === 'confirmed' && <section className="repair-checkin modal-section">
        <h4>Bicycle drop-off</h4>
        <p>Record that the bicycle has arrived before creating its repair intake.</p>
        <button className="btn btn-primary btn-sm" type="button" onClick={() => onUpdate(item.id, 'in_progress')}>Record bicycle received</button>
      </section>}
      <RepairWorkspace booking={item} onUpdated={onRefresh} />
      {actionable && (
        <form className="workspace-form modal-section" onSubmit={async event => { event.preventDefault(); if (await onUpdate(item.id, 'awaiting_payment', event.currentTarget)) onClose() }}>
          <div className="field-row">
            <label className="field-label">Proposed drop-off time<input name="scheduledAt" type="datetime-local" min={nowLocal()} defaultValue={toLocalInput(item.preferred_at)} required /></label>
            <label className="field-label">Note to customer <span className="field-opt">Optional</span><input name="adminNote" maxLength={1000} /></label>
          </div>
          <div className="modal-actions">
            <button className="btn btn-primary" type="submit">Approve &amp; reserve for 2 hours</button>
            <button className="btn btn-danger" type="button" onClick={async () => { if (window.confirm('Decline this booking request?') && await onUpdate(item.id, 'rejected')) onClose() }}>Decline</button>
          </div>
        </form>
      )}
      {item.status === 'pending_review' && <form className="workspace-form modal-section" onSubmit={async event => {
        event.preventDefault()
        if (await onUpdate(item.id, 'awaiting_customer_response', event.currentTarget)) onClose()
      }}>
        <h4>Ask the customer a question</h4>
        <label className="field-label">Question or information needed<textarea name="adminNote" rows={3} minLength={3} maxLength={1000} required placeholder="Ask for a detail needed to review this request." /></label>
        <button className="btn btn-outline btn-sm" type="submit">Send question</button>
      </form>}
      {['pending_review', 'awaiting_payment', 'confirmed'].includes(item.status) && <form className="workspace-form modal-section" onSubmit={async event => {
        event.preventDefault()
        if (await onProposeReschedule(item.id, event.currentTarget)) onClose()
      }}>
        <h4>Propose a new appointment time</h4>
        <label className="field-label">Proposed drop-off<input name="proposedAt" type="datetime-local" min={nowLocal()} required /></label>
        <label className="field-label">Note to customer <span className="field-opt">Optional</span><textarea name="note" rows={2} maxLength={1000} /></label>
        <button className="btn btn-outline btn-sm" type="submit">Send reschedule proposal</button>
      </form>}
    </Modal>
  )
}

function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try { const { data } = await api.get('/admin/bookings'); setBookings(data.bookings); setError('') }
    catch (err) { setError(err.response?.data?.error || 'Could not load requests.') }
    finally { setLoading(false) }
  }
  // Load is an async server sync; it only updates state from the request callbacks.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { load() }, [])

  async function update(id, status, form) {
    const vals = form ? Object.fromEntries(new FormData(form)) : {}
    try {
      await api.patch(`/admin/bookings/${id}`, { status, scheduledAt: vals.scheduledAt, adminNote: vals.adminNote })
      setNotice('Booking updated.'); setError(''); load(); return true
    } catch (err) { setError(err.response?.data?.error || 'Could not update booking.'); setNotice(''); return false }
  }

  async function proposeReschedule(id, form) {
    const values = Object.fromEntries(new FormData(form))
    try {
      await api.post(`/admin/bookings/${id}/reschedules`, {
        proposedAt: new Date(values.proposedAt).toISOString(),
        note: values.note,
      })
      setNotice('New appointment time proposed.'); setError('')
      await load()
      return true
    } catch (err) {
      setError(err.response?.data?.error || 'Could not propose a new appointment time.')
      setNotice('')
      return false
    }
  }

  const shown = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)
  const selected = bookings.find(b => b.id === selectedId)
  const count = list => bookings.filter(b => list.includes(b.status)).length
  return (
    <section className="admin-bookings-panel">
      <div className="stat-row">
        <div className="stat-box"><b>{bookings.length}</b><span>All requests</span></div>
        <div className="stat-box"><b>{count(OPEN_STATUSES)}</b><span>Need action</span></div>
        <div className="stat-box"><b>{count(['confirmed'])}</b><span>Confirmed</span></div>
        <div className="stat-box"><b>{count(['completed'])}</b><span>Completed</span></div>
      </div>
      <div className="table-bar">
        <div><h2>Booking requests</h2><p>Open a request to confirm a time, add a note or decline it.</p></div>
        <div className="table-bar-actions">
          <div className="admin-status-filter">
            <span>Filter by status</span>
            <GlideSelect
              ariaLabel="Filter by status"
              value={filter}
              onChange={(v) => setFilter(v)}
              options={[
                { value: 'all', label: 'All statuses' },
                ...BOOKING_STATUSES.map(status => ({ value: status, label: label(status) })),
              ]}
              menuWidth={220}
              surfaceColor="var(--surface-solid, #1a1a1a)"
              highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
              textColor="var(--ink)"
              accentColor="var(--ink)"
              showTags={false}
            />
          </div>
          <span className="count-chip">{shown.length} shown</span>
          <button className="btn btn-outline btn-sm" type="button" onClick={load}>Refresh</button>
        </div>
      </div>
      {!selected && error && <div className="msg msg-error" role="alert">{error}</div>}
      {notice && <div className="msg msg-success" role="status">{notice}</div>}
      {loading ? <p className="muted">Loading requests…</p> : (
        <DataTable className="booking-requests-table" columns={['Ref', 'Customer', 'Service', 'Bicycle', 'Photo', 'When', 'Status', { label: 'Action', num: true }]} empty={bookings.length ? 'No requests match this filter.' : 'All caught up. New requests will appear here.'}>
          {shown.map(item => (
            <tr key={item.id}>
              <td><strong>{item.booking_ref}</strong></td>
              <td>{item.customer_name}<span className="cell-sub">{item.customer_email}</span></td>
              <td>{item.service_name}</td>
              <td>{[item.bicycle_type, item.bicycle_brand].filter(Boolean).join(' · ') || '—'}</td>
              <td className="admin-photo-cell">
                {item.completion_photo_id
                  ? <CompletionPhoto photoId={item.completion_photo_id} alt={`${item.booking_ref} serviced bicycle`} className="completion-photo--thumb" />
                  : <span className="cell-sub">—</span>}
              </td>
              <td>{dt(item.scheduled_at || item.preferred_at)}<span className="cell-sub">{item.scheduled_at ? 'Scheduled' : 'Preferred'}</span></td>
              <td><span className={`status status-${item.status}`}>{label(item.status)}</span></td>
              <td className="row-actions">
                <button className={'btn btn-sm ' + (OPEN_STATUSES.includes(item.status) ? 'btn-primary' : 'btn-outline')} type="button" onClick={() => { setError(''); setSelectedId(item.id) }}>
                  {OPEN_STATUSES.includes(item.status) ? 'Review' : 'View'}
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
      {selected && <BookingModal item={selected} error={error} onClose={() => { setSelectedId(null); setError('') }} onUpdate={update} onRefresh={load} onProposeReschedule={proposeReschedule} />}
    </section>
  )
}

function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [groupPayments, setGroupPayments] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [proofModal, setProofModal] = useState(null)

  function closeProofModal() {
    setProofModal(current => {
      if (current?.url) URL.revokeObjectURL(current.url)
      return null
    })
  }

  async function load() {
    setLoading(true)
    try {
      const [paymentResult, groupResult] = await Promise.all([
        api.get('/payments'), api.get('/booking-group-payments'),
      ])
      setPayments(paymentResult.data.payments)
      setGroupPayments(groupResult.data.submissions)
      setError('')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load payments.')
    } finally { setLoading(false) }
  }
  // Load is an async server sync; it only updates state from the request callbacks.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { load() }, [])

  async function verify(id, isGroup = false) {
    setBusyId(id); setError(''); setNotice('')
    try {
      await api.patch(isGroup ? `/booking-group-payments/${id}/verify` : `/payments/transactions/${id}/verify`)
      setNotice(isGroup ? 'Combined payment verified. All appointments in the group are confirmed.' : 'Payment verified. A fully paid booking is now confirmed.')
      await load()
    } catch (err) { setError(err.response?.data?.error || 'Could not verify payment.') }
    finally { setBusyId(null) }
  }
  async function reject(id, isGroup = false) {
    const note = window.prompt('Reason for rejecting this payment?')
    if (!note) return
    setBusyId(id); setError(''); setNotice('')
    try {
      await api.patch(isGroup ? `/booking-group-payments/${id}/reject` : `/payments/transactions/${id}/reject`, { note })
      setNotice('Payment rejected and the customer was notified.')
      await load()
    } catch (err) { setError(err.response?.data?.error || 'Could not reject payment.') }
    finally { setBusyId(null) }
  }
  async function openProof(id, isGroup = false) {
    try {
      const { data } = await api.get(isGroup ? `/booking-group-payments/${id}/proof` : `/payments/transactions/${id}/proof`, { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      setProofModal({ url, type: data.type || '', title: isGroup ? 'Group payment proof' : 'Payment proof' })
    } catch (err) { setError(err.response?.data?.error || 'Could not open payment proof.') }
  }

  const transactions = [
    ...payments.flatMap(payment => payment.transactions.map(transaction => ({ ...transaction, bookingRef: payment.booking_ref, customer: payment.customer_name }))),
    ...groupPayments.map(payment => ({
      id: payment.id,
      isGroup: true,
      bookingRef: `${payment.group_ref} (${payment.booking_refs.join(', ')})`,
      customer: payment.customer_name,
      method: payment.method,
      amount: payment.amount,
      transaction_ref: payment.transaction_ref,
      status: payment.status,
      has_proof: payment.has_proof,
    })),
  ]
  const shownTransactions = filter === 'all' ? transactions : transactions.filter(transaction => transaction.status === filter)
  const pendingCount = transactions.filter(transaction => ['pending', 'submitted'].includes(transaction.status)).length
  const verifiedCount = transactions.filter(transaction => ['verified', 'paid'].includes(transaction.status)).length
  const submittedTotal = transactions.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)
  return (
    <section className="admin-payments-panel">
      <div className="stat-row payment-stat-row">
        <div className="stat-box"><b>{transactions.length}</b><span>All transactions</span></div>
        <div className="stat-box"><b>{pendingCount}</b><span>Needs review</span></div>
        <div className="stat-box"><b>{verifiedCount}</b><span>Verified</span></div>
        <div className="stat-box"><b>{money(submittedTotal)}</b><span>Submitted value</span></div>
      </div>
      <div className="table-bar">
        <div><h2>Payment verification</h2><p>Payment proof is not treated as payment until you verify it. Full payment confirms the appointment.</p></div>
        <div className="table-bar-actions">
          <div className="admin-filter-label">
            <span>Status</span>
            <GlideSelect
              className="admin-payments-status-dropdown"
              ariaLabel="Filter payments by status"
              value={filter}
              onChange={(v) => setFilter(v)}
              options={[
                { value: 'all', label: 'All statuses' },
                ...['pending', 'submitted', 'verified', 'rejected'].map(status => ({ value: status, label: label(status) })),
              ]}
              menuWidth={200}
              surfaceColor="var(--surface-solid, #1a1a1a)"
              highlightColor="color-mix(in srgb, var(--ink) 10%, transparent)"
              textColor="var(--ink)"
              accentColor="var(--ink)"
              showTags={false}
            />
          </div>
          <span className="count-chip">{shownTransactions.length} shown</span>
          <button className="btn btn-outline btn-sm" type="button" onClick={load}>Refresh</button>
        </div>
      </div>
      {error && <div className="msg msg-error" role="alert">{error}</div>}
      {notice && <div className="msg msg-success" role="status">{notice}</div>}
      {loading ? <p className="muted admin-loading" role="status">Loading payment transactions…</p> : <DataTable columns={['Booking', 'Customer', 'Method', 'Amount', 'Reference', 'Status', { label: 'Actions', num: true }]} empty={transactions.length ? 'No transactions match this filter.' : 'No payment submissions yet.'}>
        {shownTransactions.map(transaction => (
          <tr key={transaction.id}>
            <td><strong>{transaction.bookingRef}</strong></td>
            <td>{transaction.customer}</td>
            <td>{label(transaction.method)}</td>
            <td>{money(transaction.amount)}</td>
            <td>{transaction.transaction_ref || '—'}{transaction.has_proof && <button className="text-link" type="button" onClick={() => openProof(transaction.id, transaction.isGroup)}>View proof</button>}</td>
            <td><span className={`status status-${transaction.status}`}>{label(transaction.status)}</span></td>
            <td className="row-actions">
              {['pending', 'submitted'].includes(transaction.status) && <>
                <button className="btn btn-primary btn-sm" disabled={busyId === transaction.id} type="button" onClick={() => verify(transaction.id, transaction.isGroup)}>{transaction.isGroup ? 'Verify group' : 'Verify'}</button>
                <button className="btn btn-danger btn-sm" disabled={busyId === transaction.id} type="button" onClick={() => reject(transaction.id, transaction.isGroup)}>{transaction.isGroup ? 'Reject group' : 'Reject'}</button>
              </>}
            </td>
          </tr>
        ))}
      </DataTable>}
      {proofModal && (
        <Modal title={proofModal.title} wide className="payment-proof-modal" onClose={closeProofModal}>
          <div className="payment-proof-viewer">
            {proofModal.type.includes('pdf') ? (
              <iframe className="payment-proof-frame" src={proofModal.url} title={proofModal.title} />
            ) : (
              <img className="payment-proof-image" src={proofModal.url} alt="Payment proof" />
            )}
          </div>
          <div className="modal-actions">
            <a className="btn btn-outline btn-sm" href={proofModal.url} target="_blank" rel="noreferrer">Open in new tab</a>
          </div>
        </Modal>
      )}
    </section>
  )
}

function AdminAvailability() {
  const [schedules, setSchedules] = useState([])
  const [monthly, setMonthly] = useState(null)
  const [quotaHours, setQuotaHours] = useState('')
  const [loading, setLoading] = useState(true)
  const [breakEnabledByDay, setBreakEnabledByDay] = useState({})
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  async function load() {
    try {
      const [{ data: scheduleData }, { data: locationData }] = await Promise.all([
        api.get('/availability/schedules'),
        api.get('/admin/workshop-location'),
      ])
      const { data: analyticsData } = await api.get('/admin/analytics')
      setSchedules(scheduleData.schedules)
      setMonthly(analyticsData.monthly || null)
      setQuotaHours(String(analyticsData.monthly?.quota_hours ?? ''))
      setBreakEnabledByDay(Object.fromEntries(scheduleData.schedules.map(schedule => [
        schedule.day_of_week,
        Boolean(schedule.break_starts_at && schedule.break_ends_at),
      ])))
      setAddress(locationData.address)
      setError('')
    } catch (err) { setError(err.response?.data?.error || 'Could not load availability settings.') }
    finally { setLoading(false) }
  }
  // Load is an async server sync; it only updates state from the request callbacks.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { load() }, [])

  async function saveSchedule(event, schedule) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true); setError(''); setNotice('')
    try {
      await api.put(`/admin/availability/schedules/${schedule.day_of_week}`, {
        isWorkingDay: values.isWorkingDay === 'on',
        opensAt: values.opensAt || null,
        closesAt: values.closesAt || null,
        breakStartsAt: values.includeBreak === 'on' ? values.breakStartsAt || null : null,
        breakEndsAt: values.includeBreak === 'on' ? values.breakEndsAt || null : null,
        slotMinutes: durationInMinutes(values, 'slotInterval'),
        dailyCapacityMinutes: durationInMinutes(values, 'dailyCapacity'),
        maxDropoffsPerSlot: values.maxDropoffsPerSlot,
      })
      setNotice(`${days[schedule.day_of_week]} schedule saved.`)
      await load()
    } catch (err) { setError(err.response?.data?.error || 'Could not save schedule.') }
    finally { setBusy(false) }
  }
  async function saveAddress(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      await api.put('/admin/workshop-location', { address })
      setNotice('Private workshop address saved.')
    } catch (err) { setError(err.response?.data?.error || 'Could not save the workshop address.') }
    finally { setBusy(false) }
  }
  async function saveQuota(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      const { data } = await api.put('/admin/monthly-quota', { quotaHours: quotaHours })
      setMonthly(data.monthly || null)
      setQuotaHours(String(data.monthly?.quota_hours ?? quotaHours))
      setNotice('Monthly service quota saved.')
    } catch (err) { setError(err.response?.data?.error || 'Could not save the monthly quota.') }
    finally { setBusy(false) }
  }
  const time = value => String(value || '').slice(0, 5)

  return (
    <section className="admin-availability-panel">
      <div className="table-bar"><div><h2>Availability and capacity</h2><p>Repair capacity and drop-off limits are enforced separately. Time zone: Asia/Manila.</p></div></div>
      {!loading && monthly && <section className="monthly-capacity-card" aria-labelledby="monthly-capacity-title">
        <div className="monthly-capacity-heading"><div><span className="eyebrow">{monthly.month}</span><h3 id="monthly-capacity-title">Monthly service capacity</h3><p>Compare the hours available from your working schedule with booked repair time.</p></div><form className="monthly-quota-form" onSubmit={saveQuota}><label className="field-label">Quota hours<input type="number" min="0" max="744" step="0.5" value={quotaHours} onChange={event => setQuotaHours(event.target.value)} required /></label><button className="btn btn-primary btn-sm" disabled={busy}>Save quota</button></form></div>
        <div className="monthly-capacity-stats"><div><strong><RollingNumber value={monthly.available_hours} format={formatHours} /></strong><span>Available from schedule</span></div><div><strong><RollingNumber value={monthly.booked_hours} format={formatHours} /></strong><span>Booked service time</span></div><div><strong><RollingNumber value={monthly.remaining_hours} format={formatHours} /></strong><span>Remaining quota</span></div><div><strong><RollingNumber value={monthly.utilization_percent} format={value => `${Number(value.toFixed(1))}%`} /></strong><span>Quota used</span></div></div>
        <p className="monthly-capacity-note">{monthly.quota_custom ? 'Using your custom monthly quota.' : 'Quota follows the total repair capacity in your working schedule until you set a custom limit.'}</p>
      </section>}
      {error && <div className="msg msg-error" role="alert">{error}</div>}
      {notice && <div className="msg msg-success" role="status">{notice}</div>}
      {loading ? <p className="muted admin-loading" role="status">Loading availability settings…</p> : <div className="availability-day-list" aria-label="Weekly workshop hours">
        {schedules.map(schedule => (
          <form className="workspace-panel workspace-form availability-day-panel" key={schedule.day_of_week} onSubmit={event => saveSchedule(event, schedule)}>
            <h3 className="availability-day-heading">{days[schedule.day_of_week]}</h3>
            <label className="review-anonymous"><input type="checkbox" name="isWorkingDay" defaultChecked={Boolean(schedule.is_working_day)} /> Working day</label>
            <div className="field-row">
              <label className="field-label">Opens<input type="time" name="opensAt" defaultValue={time(schedule.opens_at)} /></label>
              <label className="field-label">Closes<input type="time" name="closesAt" defaultValue={time(schedule.closes_at)} /></label>
            </div>
            <label className="review-anonymous">
              <input
                type="checkbox"
                name="includeBreak"
                checked={breakEnabledByDay[schedule.day_of_week] ?? Boolean(schedule.break_starts_at && schedule.break_ends_at)}
                onChange={event => setBreakEnabledByDay(current => ({ ...current, [schedule.day_of_week]: event.target.checked }))}
              />
              Include a break
            </label>
            {breakEnabledByDay[schedule.day_of_week] && (
              <div className="field-row">
                <label className="field-label">Break starts<input type="time" name="breakStartsAt" defaultValue={time(schedule.break_starts_at)} /></label>
                <label className="field-label">Break ends<input type="time" name="breakEndsAt" defaultValue={time(schedule.break_ends_at)} /></label>
              </div>
            )}
            <DurationField label="Daily repair capacity" name="dailyCapacity" defaultMinutes={Number(schedule.daily_capacity_minutes || 600)} />
            <DurationField label="Drop-off interval" name="slotInterval" defaultMinutes={Number(schedule.slot_minutes || 60)} minMinutes={15} />
            <label className="field-label">Max bicycles per drop-off slot<input type="number" name="maxDropoffsPerSlot" min="1" max="100" defaultValue={schedule.max_dropoffs_per_slot || 1} required /></label>
            <button className="btn btn-primary btn-sm" disabled={busy}>Save {days[schedule.day_of_week]}</button>
          </form>
        ))}
      </div>}
      {!loading && <form className="workspace-panel workspace-form" onSubmit={saveAddress}>
        <h3>Private workshop address</h3>
        <p>Only shown to the customer who owns a booking after full payment is verified.</p>
        <label className="field-label">Exact address<textarea value={address} onChange={event => setAddress(event.target.value)} minLength={10} maxLength={1000} rows={3} required /></label>
        <button className="btn btn-primary btn-sm" disabled={busy}>Save private address</button>
      </form>}
    </section>
  )
}

const EMPTY_MECHANIC_PROFILE = {
  full_name: '', role: '', bio: '',
  highlights: [{ icon: '', val: '', sub: '' }],
  expertise: [{ area: '', detail: '', image: '' }],
  licences: [],
  agreements: [],
}

function profileForm(profile = {}) {
  const licences = jsonArray(profile.licences).map(item => typeof item === 'string'
    ? { title: item, image: '' }
    : { title: item.title || '', image: item.image || '' })
  return {
    full_name: profile.full_name || '',
    role: profile.role || '',
    bio: profile.bio || '',
    // Strip any legacy highlight photo field — stat tiles are text-only now.
    highlights: jsonArray(profile.highlights).length
      ? jsonArray(profile.highlights).map(({ icon, val, sub }) => ({ icon: icon || '', val: val || '', sub: sub || '' }))
      : [{ icon: '', val: '', sub: '' }],
    expertise: jsonArray(profile.expertise).length ? jsonArray(profile.expertise) : [{ area: '', detail: '' }],
    licences,
    agreements: jsonArray(profile.agreements),
  }
}

function AdminMechanicProfile() {
  const [form, setForm] = useState(EMPTY_MECHANIC_PROFILE)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    api.get('/mechanic-profile')
      .then(({ data }) => { if (active) setForm(profileForm(data.profile)) })
      .catch(err => {
        if (!active) return
        if (err.response?.status === 503) setNotice('No public mechanic profile is configured yet. Complete and save the fields below to publish one.')
        else setError(err.response?.data?.error || 'Could not load the mechanic profile.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function setField(name, value) {
    setForm(current => ({ ...current, [name]: value }))
  }
  function setArrayField(name, index, key, value) {
    setForm(current => ({ ...current, [name]: current[name].map((item, position) => position === index
      ? (typeof item === 'string' ? value : { ...item, [key]: value })
      : item) }))
  }
  async function setProfileImage(name, index, key, file) {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE) { setError('Choose an image no larger than 5 MB.'); return }
    try { setArrayField(name, index, key, await fileAsDataUrl(file)); setError('') }
    catch { setError('Could not read that image.') }
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      const { data } = await api.put('/admin/mechanic-profile', form)
      setForm(profileForm(data.profile))
      setNotice(data.message || 'Public mechanic profile saved.')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the mechanic profile.')
    } finally { setBusy(false) }
  }

  if (loading) return <p className="muted">Loading mechanic profile…</p>
  return <section className="mechanic-profile-editor">
    <div className="table-bar"><div><h2>Public mechanic profile</h2><p>Profile details are stored in the database and shown on the public homepage.</p></div></div>
    {error && <div className="msg msg-error" role="alert">{error}</div>}
    {notice && <div className="msg msg-success" role="status">{notice}</div>}
    <div className="profile-editor-layout">
    <form className="workspace-form workspace-panel" onSubmit={submit}>
      <div className="field-row">
        <label className="field-label">Name<input value={form.full_name} onChange={event => setField('full_name', event.target.value)} maxLength={120} required /></label>
        <label className="field-label">Role<input value={form.role} onChange={event => setField('role', event.target.value)} maxLength={160} required /></label>
      </div>
      <label className="field-label">Biography<textarea value={form.bio} onChange={event => setField('bio', event.target.value)} minLength={20} maxLength={5000} rows={5} required /><span className="file-input-note">{form.bio.length} / 5,000 characters · at least 20 required</span></label>
      <div className="profile-editor-list">
        <div className="profile-editor-heading"><div className="profile-editor-heading-text"><strong>Highlights</strong><span className="profile-editor-help">Stat tiles under the bio. “Bicycles serviced” jumps to the serviced-bike showcase and “Service specialties” jumps to the specialties carousel.</span></div><span className="profile-editor-count">{form.highlights.length}</span><button className="btn btn-outline btn-sm" type="button" onClick={() => setField('highlights', [...form.highlights, { icon: '', val: '', sub: '' }])} disabled={form.highlights.length >= 12}>Add highlight</button></div>
        {form.highlights.map((item, index) => <div className="profile-editor-row highlight-editor-row" key={`highlight-${index}`}>
          <label className="field-label">Value<input value={item.val} onChange={event => setArrayField('highlights', index, 'val', event.target.value)} maxLength={80} required /></label>
          <label className="field-label">Description<input value={item.sub} onChange={event => setArrayField('highlights', index, 'sub', event.target.value)} maxLength={160} required /></label>
          {form.highlights.length > 1 && <button className="btn btn-danger btn-sm" type="button" onClick={() => setField('highlights', form.highlights.filter((_, position) => position !== index))}>Remove</button>}
        </div>)}
      </div>
      <div className="profile-editor-list">
        <div className="profile-editor-heading"><div className="profile-editor-heading-text"><strong>Expertise</strong><span className="profile-editor-help">Specialty cards in the skills carousel on the homepage.</span></div><span className="profile-editor-count">{form.expertise.length}</span><button className="btn btn-outline btn-sm" type="button" onClick={() => setField('expertise', [...form.expertise, { area: '', detail: '', image: '' }])} disabled={form.expertise.length >= 24}>Add specialty</button></div>
        {form.expertise.map((item, index) => <div className="profile-editor-row expertise-editor-row" key={`expertise-${index}`}>
          <label className="field-label">Specialty<input value={item.area} onChange={event => setArrayField('expertise', index, 'area', event.target.value)} maxLength={120} required /></label>
          <label className="field-label">Details<textarea value={item.detail} onChange={event => setArrayField('expertise', index, 'detail', event.target.value)} maxLength={500} rows={2} required /></label>
          <label className="field-label">Specialty picture<input type="file" accept="image/*" onChange={event => setProfileImage('expertise', index, 'image', event.target.files[0])} /><span className="file-input-note">Optional · up to 5 MB</span>{item.image && <img className="profile-image-preview" src={item.image} alt="Specialty preview" />}</label>
          {form.expertise.length > 1 && <button className="btn btn-danger btn-sm" type="button" onClick={() => setField('expertise', form.expertise.filter((_, position) => position !== index))}>Remove</button>}
        </div>)}
      </div>
      <div className="profile-editor-list">
        <div className="profile-editor-heading"><div className="profile-editor-heading-text"><strong>Licences &amp; registrations</strong><span className="profile-editor-help">Shown in the workshop-documents folder beside the certifications.</span></div><span className="profile-editor-count">{form.licences.length}</span><button className="btn btn-outline btn-sm" type="button" onClick={() => setField('licences', [...form.licences, { title: '', image: '' }])} disabled={form.licences.length >= 24}>Add licence</button></div>
        {form.licences.map((item, index) => <div className="profile-editor-row licence-editor-row" key={`licence-${index}`}>
          <label className="field-label">Licence or registration<input value={item.title} onChange={event => setArrayField('licences', index, 'title', event.target.value)} maxLength={250} required /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setProfileImage('licences', index, 'image', event.target.files[0])} /><span className="file-input-note">Optional proof image · JPEG, PNG, or WebP · up to 5 MB</span>{item.image && <img className="profile-image-preview" src={item.image} alt="Licence preview" />}</label>
          <button className="btn btn-danger btn-sm" type="button" onClick={() => setField('licences', form.licences.filter((_, position) => position !== index))}>Remove</button>
        </div>)}
        {form.licences.length === 0 && <p className="profile-editor-empty">No licences added yet — use “Add licence” above to list one.</p>}
      </div>
      <div className="profile-editor-list">
        <div className="profile-editor-heading"><div className="profile-editor-heading-text"><strong>Agreements</strong><span className="profile-editor-help">Service agreements shown in the same documents folder.</span></div><span className="profile-editor-count">{form.agreements.length}</span><button className="btn btn-outline btn-sm" type="button" onClick={() => setField('agreements', [...form.agreements, { title: '', image: '' }])} disabled={form.agreements.length >= 24}>Add agreement</button></div>
        {form.agreements.map((item, index) => <div className="profile-editor-row licence-editor-row" key={`agreement-${index}`}><label className="field-label">Agreement title<input value={item.title} onChange={event => setArrayField('agreements', index, 'title', event.target.value)} maxLength={250} required /><input type="file" accept="image/*" onChange={event => setProfileImage('agreements', index, 'image', event.target.files[0])} /><span className="file-input-note">Agreement image · up to 5 MB</span>{item.image && <img className="profile-image-preview" src={item.image} alt="Agreement preview" />}</label><button className="btn btn-danger btn-sm" type="button" onClick={() => setField('agreements', form.agreements.filter((_, position) => position !== index))}>Remove</button></div>)}
      </div>
      <div className="profile-editor-actions">
        <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Save public profile'}</button>
        <span>Saved changes appear on the public homepage right away.</span>
      </div>
    </form>
    <aside className="profile-editor-preview">
      <div className="profile-editor-preview-head"><strong>Live preview</strong><span>Homepage</span></div>
      <div className="profile-editor-preview-card" aria-hidden="true">
        <img className="profile-editor-preview-photo" src={mechanicPortrait} alt="" />
        <div className="profile-editor-preview-name">{form.full_name || 'Your name'}</div>
        <div className="profile-editor-preview-role">{form.role || 'Role / title'}</div>
        <p className="profile-editor-preview-bio">{form.bio || 'Your biography will appear here as you type…'}</p>
        {form.highlights.some(item => item.val || item.sub) && (
          <div className="profile-editor-preview-highlights">
            {form.highlights.filter(item => item.val || item.sub).map((item, index) => (
              <div className="profile-editor-preview-tile" key={`preview-highlight-${index}`}>
                <strong>{item.val || '—'}</strong>
                <span>{item.sub || ''}</span>
              </div>
            ))}
          </div>
        )}
        {form.expertise.some(item => item.area) && (
          <div className="profile-editor-preview-skills">
            {form.expertise.filter(item => item.area).map((item, index) => <span key={`preview-skill-${index}`}>{item.area}</span>)}
          </div>
        )}
      </div>
      <p className="profile-editor-preview-note">Updates as you type — save to publish.</p>
    </aside>
    </div>
  </section>
}
function AdminPage({ user, dark }) {
  const [tab, setTab] = useState('bookings')
  const tabs = [['bookings', 'Bookings'], ['payments', 'Payments'], ['analytics', 'Analytics'], ['availability', 'Availability'], ['services', 'Services'], ['builds', 'Builds'], ['certifications', 'Certifications'], ['profile', 'Mechanic profile']]
  // Same gooey pill animation as the navbar (GooeyNav), driving the workshop tabs.
  const activeTabIndex = tabs.findIndex(([id]) => id === tab)
  return (
    <>
      <div className="page-banner page-banner-animated">
        <PageBannerBackground dark={dark} />
        <div className="page-banner-col">
          <span className="eyebrow">Mechanic workspace, {user.fullName}</span>
          <h1 className="page-h1">Workshop.</h1>
          <p className="page-lead">Manage booking requests and everything shown on the public site, all in one place.</p>
        </div>
      </div>
      <main className="page-body admin-workshop-page">
        <div className="admin-workshop-tabs">
          <GooeyNav
            ariaLabel="Workshop sections"
            items={tabs.map(([, text]) => ({ label: text }))}
            activeIndex={activeTabIndex}
            onChange={index => setTab(tabs[index][0])}
            theme={dark ? 'dark' : 'light'}
            size="md"
            frame
            particleCount={15}
            spread={56}
            animationTime={600}
            timeVariance={300}
            gooeyness={0.5}
            wobble={0.5}
            hoverEffect
          />
        </div>
        {tab === 'bookings' ? <AdminBookings />
          : tab === 'payments' ? <AdminPayments />
            : tab === 'analytics' ? <WorkshopAnalytics />
            : tab === 'availability' ? <AdminAvailability />
              : tab === 'profile' ? <AdminMechanicProfile />
                : <AdminCatalog section={tab} />}
      </main>
      <Footer />
    </>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
      return () => clearTimeout(timer)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/* ── App shell ────────────────────────────────────────────── */
function AppShell() {
  const [user, setUser]       = useState(null)
  const [checking, setChecking] = useState(true)
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('sw-theme') === 'dark' } catch { return false }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    try { localStorage.setItem('sw-theme', dark ? 'dark' : 'light') } catch {}
    const themeMeta = document.querySelector('meta[name="theme-color"]')
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#050505' : '#dfdcd5')
  }, [dark])

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false))
  }, [])

  async function logout() {
    await api.post('/auth/logout').catch(() => {})
    setUser(null)
    window.location.assign('/')
  }

  if (checking) return <div className="loading-screen">Loading…</div>

  return (
    <>
      <CursorEffects />
      <DotField
        className="site-dot-field"
        gradientFrom="#5227FF"
        gradientTo="#FF9FFC"
        dotRadius={1.15}
        dotSpacing={18}
        cursorRadius={230}
        bulgeStrength={0.52}
        glowRadius={145}
        pattern="grid"
        glowColor="#ffffff"
        gradientAngle={135}
        glowIntensity={0.62}
        baseOpacity={0.34}
        speed={0.3}
        interactive
        holdToZoom
        intro
        lightMode={!dark}
      />
      <ScrollProgress />
      <Header user={user} onLogout={logout} dark={dark} onToggleTheme={() => setDark(current => !current)} />
      <ScrollManager />
      <RouteStage>
      <Routes>
        <Route path="/"         element={<Home dark={dark} user={user} />} />
        <Route path="/services" element={<ServicesPage dark={dark} />} />
        <Route path="/login"    element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/account'} /> : <AuthPage mode="login"    onSignedIn={setUser} />} />
        <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/account'} /> : <AuthPage mode="register" onSignedIn={setUser} />} />
        <Route path="/forgot-password" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/account'} /> : <ForgotPasswordPage />} />
        <Route path="/reset-password" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/account'} /> : <ResetPasswordPage />} />
        <Route path="/verify-email" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/account'} /> : <VerifyEmailPage />} />
        <Route path="/book"     element={<Guard user={user} role="customer"><BookingPage  user={user} dark={dark} /></Guard>} />
        <Route path="/account"  element={<Guard user={user} role="customer"><AccountPage  user={user} dark={dark} /></Guard>} />
        <Route path="/admin"    element={<Guard user={user} role="admin">   <AdminPage    user={user} dark={dark} /></Guard>} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
      </RouteStage>
    </>
  )
}

/* Page transition wrapper — keyed remount per route, purely presentational. */
function RouteStage({ children }) {
  const location = useLocation()
  return <div className="route-stage" key={location.pathname}>{children}</div>
}

export default function App() {
  return <BrowserRouter><AppShell /></BrowserRouter>
}
