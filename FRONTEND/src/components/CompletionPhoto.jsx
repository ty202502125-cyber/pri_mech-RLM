import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import api from '../services/api'
import './CompletionPhoto.css'

/**
 * Authenticated receipt photo for a completed service.
 * The image is streamed from a private route, so it is fetched as a blob
 * and displayed through a temporary object URL.
 */
export default function CompletionPhoto({ photoId, caption = '', alt = 'Serviced bicycle', className = '' }) {
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!photoId) {
      setSrc('')
      setFailed(false)
      setOpen(false)
      return undefined
    }

    let active = true
    let objectUrl = ''
    setSrc('')
    setFailed(false)
    setOpen(false)

    api.get(`/completion-photos/${photoId}`, { responseType: 'blob' })
      .then(({ data }) => {
        if (!active) return
        objectUrl = URL.createObjectURL(data)
        setSrc(objectUrl)
      })
      .catch(() => { if (active) setFailed(true) })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photoId])

  useEffect(() => {
    if (!open) return undefined
    const onKey = event => { if (event.key === 'Escape') setOpen(false) }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!photoId) return null

  return (
    <>
      <figure className={`completion-photo ${className}`}>
        <button
          type="button"
          className="completion-photo-frame"
          onClick={() => src && setOpen(true)}
          disabled={!src}
          aria-label={`Enlarge ${alt}`}
        >
          {!src && !failed && <span className="completion-photo-status">Loading photo…</span>}
          {failed && <span className="completion-photo-status">Photo unavailable</span>}
          {src && <img src={src} alt={alt} />}
        </button>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      {open && createPortal(
        <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(false)}>
          <button type="button" className="image-lightbox-close" onClick={() => setOpen(false)} aria-label="Close image">×</button>
          <img src={src} alt={alt} onClick={event => event.stopPropagation()} />
        </div>,
        document.body
      )}
    </>
  )
}
