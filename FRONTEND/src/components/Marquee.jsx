import './Marquee.css'

/**
 * Marquee — infinite scrolling row/column (Magic UI-style, plain CSS).
 * Children are repeated `repeat` times; the track translates by exactly one
 * chunk (-100% - gap), so the loop is seamless. Duplicate chunks are
 * aria-hidden so screen readers only encounter the first copy.
 */
export default function Marquee({
  children,
  vertical = false,
  reverse = false,
  pauseOnHover = false,
  repeat = 4,
  duration = '40s',
  gap = '1rem',
  className = '',
  style,
}) {
  const classes = [
    'marquee',
    vertical ? 'marquee--vertical' : 'marquee--horizontal',
    reverse ? 'marquee--reverse' : '',
    pauseOnHover ? 'marquee--pause-on-hover' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} style={{ '--marquee-duration': duration, '--marquee-gap': gap, ...style }}>
      {Array.from({ length: repeat }, (_, index) => (
        <div key={index} className="marquee__chunk" aria-hidden={index > 0 || undefined}>
          {children}
        </div>
      ))}
    </div>
  )
}
