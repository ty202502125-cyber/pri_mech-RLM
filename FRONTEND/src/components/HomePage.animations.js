// HomePage animations using GSAP
import { gsap } from 'gsap'
import { useEffect } from 'react'

// Hero section entrance animation
export function useHeroEntrance() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const tl = gsap.timeline({ paused: true })

    // Hero text fade-up
    tl.from('.hero-h1', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out' })
      .from('.hero-sub', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.2 })
      .from('.hero-actions .btn-primary', { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out', delay: 0.4 })
      .from('.hero-actions .btn-outline', { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out', delay: 0.5 })

    tl.play()
  }, [])
}

// Staggered service cards entrance
export function useServicesEntrance() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const tl = gsap.timeline({ delay: 0.2 })

    tl.from('.svc-card', {
      y: 40,
      opacity: 0,
      scale: 0.9,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.15,
    })
  }, [])
}

// Process grid staggered animation
export function useProcessEntrance() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const tl = gsap.timeline({ delay: 0.1 })

    tl.from('.process-card', {
      y: 30,
      opacity: 0,
      rotate: -15,
      duration: 0.5,
      ease: 'power3.out',
      stagger: 0.15,
    })
  }, [])
}

// Mechanic section build cards hover animation
export function useBuildCardHover() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const cards = document.querySelectorAll('.mech-build-card')
    if (!cards.length) return

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -10,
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
}

// Certificate card hover animation
export function useCertificateHover() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const cards = document.querySelectorAll('.cert-row')
    if (!cards.length) return

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -5,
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
}

// Tagline word-by-word reveal with GSAP
export function useTaglineReveal() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const tagline = document.querySelector('.tagline-text')
    if (!tagline) return

    const words = tagline.querySelectorAll('.tagline-word')
    if (!words.length) return

    words.forEach((word, index) => {
      gsap.from(word, {
        y: 30,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        delay: index * 0.1,
      })
    })
  }, [])
}

// Cursor-following spotlight effect using GSAP
export function useCursorSpotlight() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const body = document.body
    if (!body) return

    body.style.setProperty('--cursor-x', '-100px')
    body.style.setProperty('--cursor-y', '-100px')

    let raf
    let tx = -100,
      ty = -100

    const render = () => {
      tx += (event => { const e = event || window.event; return { clientX: e.clientX, clientY: e.clientY } }()).clientX - tx) * 0.14
      ty += (event => { const e = event || window.event; return { clientX: e.clientX, clientY: e.clientY } }()).clientY - ty) * 0.14

      // Update CSS variables
      body.style.setProperty('--cursor-x', `${tx}px`)
      body.style.setProperty('--cursor-y', `${ty}px`)

      raf = window.requestAnimationFrame(render)
    }

    const move = event => {
      tx = event.clientX
      ty = event.clientY
    }

    window.addEventListener('pointermove', move, { passive: true })

    raf = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [])
}