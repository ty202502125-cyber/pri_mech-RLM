import { useEffect, useState } from 'react'
import api from '../services/api'
import { money } from '../utils/formatters'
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

export default function ServiceList() {
  const [services, setServices] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/services')
      .then(({ data }) => setServices(data.services))
      .catch(() => setError('Could not load services. Check that the API and database are running.'))
  }, [])

  if (error) {
    return <p className="inline-err">{error}</p>
  }

  if (!services.length) {
    return <p className="muted">Loading services…</p>
  }

  const items = services.map((s, i) => ({
    src: `https://images.unsplash.com/${CAROUSEL_IMAGES[i % CAROUSEL_IMAGES.length]}?w=900&q=80&auto=format&fit=crop`,
    alt: s.name,
    title: s.name,
    subtitle: `From ${money(s.starting_price)} · ${s.estimated_minutes} min`,
  }))

  return (
    <div style={{ width: '100%', height: 460, position: 'relative' }}>
      <CircularCarousel
        items={items}
        preset="cylinder"
        intro="rise"
        cardWidth={220}
        aspectRatio={1}
        autoplay="drift"
        interval={4}
        speed={14}
        captions
        captionPosition="bottom"
        tilt={-5}
        gap={25}
        focusOnClick
      />
    </div>
  )
}
