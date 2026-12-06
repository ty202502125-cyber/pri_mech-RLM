import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import './HeroDropdown.css'

const clampIndex = (index, length) => {
  if (!length) return -1
  return ((index % length) + length) % length
}

/**
 * HeroUI-style single-selection dropdown, ported to this app's CSS theme.
 * Popover scales/fades in from the trigger corner, the chevron rotates,
 * the selected option carries a check indicator, and the menu supports
 * arrow-key navigation, Home/End, typeahead, Escape, and outside clicks.
 */
export default function HeroDropdown({
  value,
  options,
  onChange,
  ariaLabel = 'Select an option',
  header,
  align = 'end',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const itemRefs = useRef([])
  const focusOnOpenRef = useRef(null)
  const typeBufferRef = useRef('')
  const typeTimerRef = useRef(null)
  const reduceMotion = useReducedMotion()

  const selectedIndex = options.findIndex(option => option.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : options[0]

  const focusItem = (index) => {
    const target = clampIndex(index, options.length)
    if (target < 0) return
    setActiveIndex(target)
    itemRefs.current[target]?.focus({ preventScroll: true })
  }

  const close = (focusTrigger = false) => {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true })
  }

  const selectOption = (option) => {
    onChange?.(option.value)
    close(true)
  }

  // Focus the selected item (or the requested edge) when the menu opens.
  useEffect(() => {
    if (!open) return undefined
    const requested = focusOnOpenRef.current
    focusOnOpenRef.current = null
    const target = requested ?? (selectedIndex >= 0 ? selectedIndex : 0)
    const frame = requestAnimationFrame(() => focusItem(target))
    return () => cancelAnimationFrame(frame)
    // Focus only on the open transition, not on later hover/active changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Close on outside pointer down or when the trigger scrolls out of the
  // listbox pattern's natural flow — outside clicks are the main case.
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => () => {
    if (typeTimerRef.current) window.clearTimeout(typeTimerRef.current)
  }, [])

  const openMenu = (focusIndex) => {
    focusOnOpenRef.current = focusIndex
    setOpen(true)
  }

  const onTriggerKeyDown = (event) => {
    if (open) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openMenu(selectedIndex >= 0 ? selectedIndex : 0)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1)
    }
  }

  const onMenuKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusItem(activeIndex + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusItem(activeIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusItem(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusItem(options.length - 1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Tab') {
      setOpen(false)
    } else if (
      event.key.length === 1
      && event.key !== ' '
      && !event.ctrlKey
      && !event.metaKey
      && !event.altKey
    ) {
      typeBufferRef.current += event.key.toLowerCase()
      if (typeTimerRef.current) window.clearTimeout(typeTimerRef.current)
      typeTimerRef.current = window.setTimeout(() => { typeBufferRef.current = '' }, 600)
      const buffer = typeBufferRef.current
      for (let offset = 1; offset <= options.length; offset += 1) {
        const index = (activeIndex + offset) % options.length
        if (options[index].label.toLowerCase().startsWith(buffer)) {
          focusItem(index)
          break
        }
      }
    }
  }

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }

  return (
    <div className={`hero-dropdown${className ? ` ${className}` : ''}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="hero-dropdown__trigger"
        aria-label={selectedOption ? `${ariaLabel}: ${selectedOption.label}` : ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close() : openMenu(selectedIndex >= 0 ? selectedIndex : 0))}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="hero-dropdown__trigger-label">{selectedOption?.label}</span>
        <svg
          className={`hero-dropdown__chevron${open ? ' is-open' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={`hero-dropdown__popover${align === 'start' ? ' is-align-start' : ''}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            transition={transition}
            style={{ transformOrigin: align === 'start' ? 'top left' : 'top right' }}
          >
            {header && <div className="hero-dropdown__header">{header}</div>}
            <ul
              className="hero-dropdown__menu"
              role="listbox"
              aria-label={ariaLabel}
              onKeyDown={onMenuKeyDown}
            >
              {options.map((option, index) => {
                const isSelected = option.value === value
                return (
                  <li key={option.value}>
                    <button
                      ref={node => { itemRefs.current[index] = node }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      tabIndex={-1}
                      data-selected={isSelected || undefined}
                      className="hero-dropdown__item"
                      style={{ '--hero-item-delay': `${index * 18}ms` }}
                      onClick={() => selectOption(option)}
                      onFocus={() => setActiveIndex(index)}
                      onMouseEnter={() => setActiveIndex(index)}
                    >
                      <span className="hero-dropdown__indicator" aria-hidden="true">
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      <span className="hero-dropdown__item-label">{option.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
