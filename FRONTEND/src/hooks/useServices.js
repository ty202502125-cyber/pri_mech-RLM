import { useEffect, useState } from 'react'
import api from '../services/api'

let cache = null
let pending = null

function loadServices() {
  if (cache) return Promise.resolve(cache)
  if (!pending) {
    pending = api.get('/services')
      .then(({ data }) => {
        cache = data.services || []
        return cache
      })
      .finally(() => { pending = null })
  }
  return pending
}

/* One `/services` request shared by the home preview, the grid, the carousel,
   and the booking form — avoids duplicate fetches for the same list. */
export function useServices() {
  const [services, setServices] = useState(cache || [])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadServices()
      .then(list => { if (active) setServices(list) })
      .catch(() => { if (active) setError('Could not load services. Check that the API and database are running.') })
    return () => { active = false }
  }, [])

  return { services, error, loading: !services.length && !error }
}
