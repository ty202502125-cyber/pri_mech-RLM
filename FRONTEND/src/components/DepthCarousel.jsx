import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import './DepthCarousel.css'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const normalize = item => typeof item === 'string' ? { image: item, alt: '' } : item

export default function DepthCarousel({
  items = [], cardWidth = 240, cardHeight = 300, depth = 180, spread = 72,
  tilt = 18, perspective = 1200, visibleCards = 3, falloff = .2, blur = 4,
  duration = .7, autoplay = true, autoplayDelay = 5000, loop = true,
}) {
  const data = useMemo(() => items.map(normalize), [items])
  const rootRef = useRef(null)
  const cardRefs = useRef([])
  const overlayRefs = useRef([])
  const position = useRef(0)
  const focused = useRef(0)
  const tween = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const autoTimer = useRef(null)
  const [active, setActive] = useState(0)
  const [preview, setPreview] = useState(null)
  const previewRef = useRef(null)
  const closeRef = useRef(null)
  const reduced = useRef(false)

  const layout = useCallback(pos => {
    const count = data.length
    const root = rootRef.current
    if (!root || !count) return
    const scale = clamp(root.clientWidth / (cardWidth + spread * 2 + 100), .55, 1)
    data.forEach((_, index) => {
      const card = cardRefs.current[index]
      if (!card) return
      let distance = index - pos
      if (loop && count > 1) {
        distance = ((distance % count) + count) % count
        if (distance > count / 2) distance -= count
      }
      const visible = Math.abs(distance) <= visibleCards + .5
      const behind = Math.max(0, distance)
      card.style.transform = `translate(-50%, -50%) scale(${scale}) translateX(${(spread * distance).toFixed(2)}px) translateZ(${(-depth * distance).toFixed(2)}px) rotateY(${(tilt * clamp(distance, 0, 1)).toFixed(2)}deg)`
      card.style.opacity = visible ? String(distance < 0 ? Math.max(0, 1 + distance) : 1) : '0'
      card.style.filter = `brightness(${Math.max(.18, 1 - behind * falloff).toFixed(2)}) blur(${Math.min(blur, behind * blur / Math.max(1, visibleCards)).toFixed(2)}px)`
      card.style.zIndex = String(2000 - Math.round(distance * 20))
      card.style.pointerEvents = visible ? 'auto' : 'none'
      if (overlayRefs.current[index]) overlayRefs.current[index].style.opacity = clamp(behind * falloff * 1.2, 0, .8)
    })
  }, [data, cardWidth, spread, depth, tilt, visibleCards, falloff, blur, loop])

  const goTo = useCallback((raw, animate = true) => {
    if (!data.length) return
    const count = data.length
    const next = loop ? ((raw % count) + count) % count : clamp(raw, 0, count - 1)
    let delta = next - position.current
    if (loop && count > 1) {
      delta = ((delta % count) + count) % count
      if (delta > count / 2) delta -= count
    }
    tween.current?.kill()
    const proxy = { value: position.current }
    tween.current = gsap.to(proxy, {
      value: position.current + delta,
      duration: animate && !reduced.current ? duration : 0,
      ease: 'power3.out',
      onUpdate: () => { position.current = proxy.value; layout(proxy.value) },
      onComplete: () => { position.current = next; layout(next) },
    })
    focused.current = next
    setActive(next)
  }, [data, loop, duration, layout])

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => layout(position.current)
    window.addEventListener('resize', resize)
    layout(0)
    return () => { window.removeEventListener('resize', resize); tween.current?.kill() }
  }, [layout])

  useEffect(() => {
    if (!autoplay || reduced.current || data.length < 2) return undefined
    const root = rootRef.current
    let paused = false
    const pause = () => { paused = true }
    const resume = () => { paused = false }
    autoTimer.current = window.setInterval(() => { if (!paused && !drag.current && !previewRef.current) goTo(focused.current + 1) }, autoplayDelay)
    root?.addEventListener('mouseenter', pause)
    root?.addEventListener('mouseleave', resume)
    return () => { window.clearInterval(autoTimer.current); root?.removeEventListener('mouseenter', pause); root?.removeEventListener('mouseleave', resume) }
  }, [autoplay, autoplayDelay, data.length, goTo])

  useEffect(() => {
    previewRef.current = preview
    if (!preview) return undefined
    const onKey = event => { if (event.key === 'Escape') setPreview(null) }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [preview])

  const onPointerDown = event => {
    if (data.length < 2) return
    suppressClick.current = false
    tween.current?.kill()
    drag.current = { startX: event.clientX, startPosition: position.current, moved: false, id: event.pointerId }
  }
  const onPointerMove = event => {
    if (!drag.current) return
    const delta = event.clientX - drag.current.startX
    if (Math.abs(delta) > 5) { drag.current.moved = true; rootRef.current?.setPointerCapture(event.pointerId) }
    if (drag.current.moved) { position.current = drag.current.startPosition - delta / Math.max(cardWidth * .65, 60); layout(position.current) }
  }
  const onPointerUp = () => {
    if (!drag.current) return
    const moved = drag.current.moved
    const next = Math.round(position.current)
    drag.current = null
    if (moved) {
      suppressClick.current = true
      goTo(next)
    }
  }
  const onKeyDown = event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(focused.current + 1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(focused.current - 1) }
  }

  if (!data.length) return null
  const current = data[active]
  return <>
    <div ref={rootRef} className="depth-carousel" style={{ '--depth-perspective': `${perspective}px` }} role="region" aria-roledescription="carousel" aria-label="Certifications" tabIndex={0} onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <div className="depth-carousel__stage">
        {data.map((item, index) => <button type="button" className="depth-carousel__card" key={`${item.title || item.alt}-${index}`} ref={element => { cardRefs.current[index] = element }} style={{ width: cardWidth, height: cardHeight, borderRadius: 18 }} aria-label={`${active === index ? 'Enlarge' : 'View'} ${item.title || item.alt || `certification ${index + 1}`} certificate`} aria-current={active === index ? 'true' : undefined} onClick={() => {
          if (suppressClick.current) { suppressClick.current = false; return }
          if (index === active) setPreview(data[index])
          else goTo(index)
        }}>
          <img src={item.image} alt={item.alt || ''} draggable="false" />
          <span ref={element => { overlayRefs.current[index] = element }} className="depth-carousel__shade" />
        </button>)}
      </div>
      <div className="depth-carousel__details" aria-live="polite"><span className="depth-carousel__provider">{current.body}</span><strong>{current.title}</strong><span className="depth-carousel__year">{current.year}</span><span className="depth-carousel__hint">Click the certificate to enlarge</span></div>
      <div className="depth-carousel__dots" role="tablist" aria-label="Certification slides">{data.map((item, index) => <button type="button" role="tab" key={index} aria-label={`Show ${item.title}`} aria-selected={active === index} className={active === index ? 'is-active' : ''} onClick={() => goTo(index)} />)}</div>
    </div>
    {preview && createPortal(<div className="cert-lightbox" role="dialog" aria-modal="true" aria-label={`${preview.title || 'Certificate'} preview`} onClick={() => setPreview(null)}>
      <button ref={closeRef} type="button" className="cert-lightbox__close" onClick={event => { event.stopPropagation(); setPreview(null) }} aria-label="Close certificate preview">×</button>
      <figure className="cert-lightbox__figure" onClick={event => event.stopPropagation()}>
        <img src={preview.image} alt={preview.alt || preview.title || 'Certificate'} />
        <figcaption>
          {preview.body && <span className="cert-lightbox__provider">{preview.body}</span>}
          {preview.title && <strong>{preview.title}</strong>}
          {preview.year && <span className="cert-lightbox__year">{preview.year}</span>}
        </figcaption>
      </figure>
    </div>, document.body)}
  </>
}
