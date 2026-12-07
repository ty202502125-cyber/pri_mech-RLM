import { useEffect, useMemo, useRef, useState } from 'react'
import api from '../services/api'
import './WorkshopAnalytics.css'

/* ── Credit-usage style analytics, adapted to workshop data ──────────────
   Segmented meter with a gliding tooltip + click-to-isolate legend,
   rolling headline numbers, a stacked daily trend with a scrub detail
   card, a monthly pace forecast, and a searchable/sortable breakdown
   table with CSV export. Data: GET /admin/analytics. */

const ACTIVITY = [
  { id: 'appointments', label: 'Appointments', colorVar: '--cu-c-appointments' },
  { id: 'received', label: 'Requests received', colorVar: '--cu-c-received' },
  { id: 'cancelled', label: 'Cancelled', colorVar: '--cu-c-cancelled' },
]

const SPRING_MS = 650

export function formatHours(value) {
  const n = Number(value) || 0
  return `${Number(n.toFixed(1))}h`
}
export function formatCount(value) {
  return `${Math.round(Number(value) || 0)}`
}
function formatPercent(value) {
  return `${Number((Number(value) || 0).toFixed(1))}%`
}

export function RollingNumber({ value = 0, format = formatCount }) {
  const numeric = Number(value) || 0
  const [display, setDisplay] = useState(0)
  const displayRef = useRef(0)
  const frameRef = useRef(0)

  useEffect(() => {
    const from = displayRef.current
    const to = numeric
    if (from === to) {
      setDisplay(to)
      return undefined
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayRef.current = to
      setDisplay(to)
      return undefined
    }
    cancelAnimationFrame(frameRef.current)
    const start = performance.now()
    const tick = now => {
      const t = Math.min(1, (now - start) / SPRING_MS)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = from + (to - from) * eased
      displayRef.current = next
      setDisplay(next)
      if (t < 1) frameRef.current = requestAnimationFrame(tick)
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [numeric])

  return <span className="cu-rolling">{format(display)}</span>
}

function SegmentedMeter({ segments, total, formatValue, isolated, onIsolate }) {
  const [focused, setFocused] = useState(null)
  const segmentSum = segments.reduce((sum, s) => sum + Math.max(0, s.value || 0), 0)
  const denom = Math.max(total > 0 ? total : 0, segmentSum)
  const activeId = focused || isolated

  let cursor = 0
  const ranges = segments.map(segment => {
    const pct = denom > 0 ? (Math.max(0, segment.value || 0) / denom) * 100 : 0
    const range = { ...segment, pct, start: cursor, center: cursor + pct / 2 }
    cursor += pct
    return range
  })
  const tip = ranges.find(segment => segment.id === focused)

  return (
    <div>
      <div className="cu-meter-wrap">
        <div className="cu-meter" role="group" aria-label="Usage by category">
          {ranges.map(segment => (
            <button
              key={segment.id}
              type="button"
              className="cu-seg"
              style={{ width: `${segment.pct}%`, '--cu-color': `var(${segment.colorVar})` }}
              data-dim={activeId && segment.id !== activeId ? '' : undefined}
              aria-label={`${segment.label}: ${formatValue(segment.value)} (${formatPercent(segment.pct)})`}
              aria-pressed={isolated === segment.id}
              title={`${segment.label} — ${formatValue(segment.value)}`}
              onMouseEnter={() => setFocused(segment.id)}
              onMouseLeave={() => setFocused(null)}
              onFocus={() => setFocused(segment.id)}
              onBlur={() => setFocused(null)}
              onClick={() => onIsolate(isolated === segment.id ? null : segment.id)}
            />
          ))}
        </div>
        {tip && (
          <div className="cu-meter-tip" style={{ left: `${Math.min(94, Math.max(6, tip.center))}%` }} aria-hidden="true">
            <span className="cu-meter-tip-dot" style={{ '--cu-color': `var(${tip.colorVar})` }} />
            <span>{tip.label}</span>
            <strong>{formatValue(tip.value)}</strong>
            <span className="cu-meter-tip-pct">{formatPercent(tip.pct)}</span>
          </div>
        )}
      </div>
      <ul className="cu-legend">
        {ranges.map(segment => (
          <li key={segment.id}>
            <button
              type="button"
              className="cu-legend-row"
              data-dim={activeId && segment.id !== activeId ? '' : undefined}
              data-isolated={isolated === segment.id ? '' : undefined}
              aria-pressed={isolated === segment.id}
              onMouseEnter={() => setFocused(segment.id)}
              onMouseLeave={() => setFocused(null)}
              onFocus={() => setFocused(segment.id)}
              onBlur={() => setFocused(null)}
              onClick={() => onIsolate(isolated === segment.id ? null : segment.id)}
            >
              <span className="cu-legend-dot" style={{ '--cu-color': `var(${segment.colorVar})` }} />
              <span className="cu-legend-label">{segment.label}</span>
              <span className="cu-legend-value">{formatValue(segment.value)}</span>
              <span className="cu-legend-pct">{formatPercent(segment.pct)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PaceForecast({ monthly }) {
  if (!monthly) return null
  const quota = Number(monthly.quota_hours) || 0
  const booked = Number(monthly.booked_hours) || 0
  const now = new Date()
  const [year, monthIdx] = String(monthly.month || '').split('-').map(Number)
  const monthName = year && monthIdx
    ? new Date(year, monthIdx - 1, 1).toLocaleDateString([], { month: 'long', year: 'numeric' })
    : monthly.month
  const daysInMonth = year && monthIdx ? new Date(year, monthIdx, 0).getDate() : now.getDate()
  const isCurrentMonth = year === now.getFullYear() && monthIdx === now.getMonth() + 1
  const elapsed = isCurrentMonth ? now.getDate() : daysInMonth
  const expected = quota > 0 ? (quota * elapsed) / daysInMonth : 0
  const projected = elapsed > 0 ? (booked * daysInMonth) / elapsed : booked
  const ahead = booked > expected * 1.05 && expected > 0
  const scale = Math.max(quota, projected, booked, 1)
  const bar = (label, value, cls) => (
    <div className="cu-pace-row">
      <span className="cu-pace-label">{label}</span>
      <span className="cu-pace-track"><span className={`cu-pace-fill ${cls}`} style={{ width: `${Math.min(100, (value / scale) * 100)}%` }} /></span>
      <span className="cu-pace-value">{formatHours(value)}</span>
    </div>
  )

  return (
    <div className="cu-card cu-pace">
      <div className="cu-card-head">
        <div>
          <h3>Monthly pace</h3>
          <p>{monthName} · day {elapsed} of {daysInMonth}</p>
        </div>
        <span className="cu-pace-badge" data-ahead={ahead ? '' : undefined}>
          {quota <= 0 ? 'No quota set' : ahead ? 'Ahead of pace' : 'On pace'}
        </span>
      </div>
      {quota > 0 ? (
        <>
          {bar('Expected by now', expected, 'is-expected')}
          {bar('Booked so far', booked, 'is-actual')}
          {bar('Projected month end', projected, 'is-projected')}
          <p className="cu-note">
            At the current booking rate you would finish at {formatHours(projected)} of the {formatHours(quota)} quota.
          </p>
        </>
      ) : (
        <p className="cu-note">Set a monthly quota in Availability to see the pace forecast.</p>
      )}
    </div>
  )
}

function DailyTrend({ daily }) {
  const days = daily || []
  const [visibleCats, setVisibleCats] = useState(ACTIVITY.map(c => c.id))
  const [selected, setSelected] = useState(days.length - 1)
  const chartRef = useRef(null)

  useEffect(() => { setSelected(days.length - 1) }, [days.length])
  const shown = ACTIVITY.filter(c => visibleCats.includes(c.id))
  const totals = days.map(day => shown.reduce((sum, c) => sum + (Number(day[c.id]) || 0), 0))
  const max = Math.max(1, ...totals)
  const average = days.length ? totals.reduce((a, b) => a + b, 0) / days.length : 0
  const selectedDay = days[Math.min(Math.max(selected, 0), days.length - 1)]
  const selectedTotal = totals[Math.min(Math.max(selected, 0), days.length - 1)] || 0
  const dayLabel = value => {
    const date = new Date(`${value}T12:00:00`)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  }

  const selectFromPointer = clientX => {
    const rect = chartRef.current?.getBoundingClientRect()
    if (!rect || !days.length) return
    const idx = Math.floor(((clientX - rect.left) / rect.width) * days.length)
    setSelected(Math.min(days.length - 1, Math.max(0, idx)))
  }
  const onKeyDown = event => {
    if (!days.length) return
    if (event.key === 'ArrowRight') { event.preventDefault(); setSelected(s => Math.min(days.length - 1, s + 1)) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); setSelected(s => Math.max(0, s - 1)) }
    if (event.key === 'Home') { event.preventDefault(); setSelected(0) }
    if (event.key === 'End') { event.preventDefault(); setSelected(days.length - 1) }
  }
  const toggleCat = id =>
    setVisibleCats(current => (current.includes(id) ? current.filter(c => c !== id) : [...current, id]))

  if (!days.length) return <div className="cu-card"><p className="cu-note">No daily activity yet.</p></div>

  const slot = 100 / days.length
  const tipLeft = Math.min(100 - slot, Math.max(0, selected * slot)) + slot / 2

  return (
    <div className="cu-card cu-trend">
      <div className="cu-card-head">
        <div>
          <h3>Daily activity</h3>
          <p>Last 7 days · hover or use arrow keys to scrub a day</p>
        </div>
        <div className="cu-cat-toggles" role="group" aria-label="Toggle categories">
          {ACTIVITY.map(cat => (
            <button
              key={cat.id}
              type="button"
              className="cu-cat-chip"
              data-off={!visibleCats.includes(cat.id) ? '' : undefined}
              aria-pressed={visibleCats.includes(cat.id)}
              onClick={() => toggleCat(cat.id)}
            >
              <span className="cu-legend-dot" style={{ '--cu-color': `var(${cat.colorVar})` }} />
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="cu-detail-glide">
        <div
          className="cu-detail-card"
          style={{ left: `${Math.min(82, Math.max(18, tipLeft))}%` }}
          aria-live="polite"
        >
          <strong>{selectedDay ? dayLabel(selectedDay.day) : ''}</strong>
          <span className="cu-detail-total"><RollingNumber value={selectedTotal} /> total</span>
          {shown.map(cat => (
            <span key={cat.id} className="cu-detail-row">
              <span className="cu-legend-dot" style={{ '--cu-color': `var(${cat.colorVar})` }} />
              {cat.label}
              <b>{Number(selectedDay?.[cat.id]) || 0}</b>
            </span>
          ))}
        </div>
      </div>

      <div
        ref={chartRef}
        className="cu-chart"
        tabIndex={0}
        role="group"
        aria-label={`Daily activity chart. Selected ${selectedDay ? dayLabel(selectedDay.day) : ''}, ${selectedTotal} total. Use left and right arrow keys to change day.`}
        onPointerMove={event => selectFromPointer(event.clientX)}
        onPointerDown={event => selectFromPointer(event.clientX)}
        onKeyDown={onKeyDown}
      >
        <div className="cu-chart-highlight" style={{ left: `${selected * slot}%`, width: `${slot}%` }} />
        <div className="cu-chart-plot">
          <div className="cu-average-line" style={{ bottom: `${(average / max) * 100}%` }}>
            <span>Daily avg {Number(average.toFixed(1))}</span>
          </div>
          {days.map((day, index) => (
            <div key={day.day} className="cu-bar-col" data-selected={index === selected ? '' : undefined}>
              <div className="cu-bar">
                {shown.map(cat => {
                  const value = Number(day[cat.id]) || 0
                  return value > 0 ? (
                    <span
                      key={cat.id}
                      className="cu-bar-seg"
                      style={{ height: `${(value / max) * 100}%`, '--cu-color': `var(${cat.colorVar})` }}
                    />
                  ) : null
                })}
              </div>
              <span className="cu-bar-label">{dayLabel(day.day).split(' ')[0]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Breakdown({ daily, popular }) {
  const [tab, setTab] = useState('services')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'bookings', dir: -1 })
  const [expanded, setExpanded] = useState(false)
  const [exportState, setExportState] = useState('idle')

  const dayLabel = value => {
    const date = new Date(`${value}T12:00:00`)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  }
  const serviceRows = useMemo(() => {
    const rows = (popular || []).map(item => ({ name: item.name, bookings: Number(item.bookings) || 0 }))
    const filtered = rows.filter(r => r.name.toLowerCase().includes(query.trim().toLowerCase()))
    const key = tab === 'services' ? sort.key : 'total'
    return filtered.sort((a, b) => {
      const av = a[key] ?? a.name; const bv = b[key] ?? b.name
      return (typeof av === 'string' ? av.localeCompare(bv) : av - bv) * sort.dir
    })
  }, [popular, query, sort, tab])

  const dayRows = useMemo(() => {
    const rows = (daily || []).map(day => ({
      name: dayLabel(day.day),
      appointments: Number(day.appointments) || 0,
      received: Number(day.received) || 0,
      cancelled: Number(day.cancelled) || 0,
      total: (Number(day.appointments) || 0) + (Number(day.received) || 0) + (Number(day.cancelled) || 0),
    }))
    return rows.filter(r => r.name.toLowerCase().includes(query.trim().toLowerCase()))
  }, [daily, query])

  const toggleSort = key =>
    setSort(current => (current.key === key ? { key, dir: -current.dir } : { key, dir: key === 'name' ? 1 : -1 }))

  const sortHeader = (label, key, className = '') => (
    <th className={className}>
      <button type="button" className="cu-sort-btn" onClick={() => toggleSort(key)} aria-label={`Sort by ${label}`}>
        {label}{sort.key === key ? (sort.dir === -1 ? ' ↓' : ' ↑') : ''}
      </button>
    </th>
  )

  const exportCsv = async () => {
    if (exportState === 'loading') return
    setExportState('loading')
    await new Promise(resolve => setTimeout(resolve, 650))
    const esc = value => `"${String(value ?? '').replaceAll('"', '""')}"`
    const lines = [
      'Workshop analytics export',
      '',
      'Daily activity',
      'Day,Appointments,Requests received,Cancelled,Total',
      ...(daily || []).map(day => [day.day, day.appointments || 0, day.received || 0, day.cancelled || 0,
        (Number(day.appointments) || 0) + (Number(day.received) || 0) + (Number(day.cancelled) || 0)].map(esc).join(',')),
      '',
      'Popular services',
      'Service,Bookings',
      ...(popular || []).map(item => [item.name, item.bookings || 0].map(esc).join(',')),
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'workshop-analytics.csv'
    link.click()
    URL.revokeObjectURL(url)
    setExportState('done')
    setTimeout(() => setExportState('idle'), 1800)
  }

  const maxBookings = Math.max(1, ...(popular || []).map(p => Number(p.bookings) || 0))
  const shownServices = expanded ? serviceRows : serviceRows.slice(0, 5)
  const shownDays = dayRows
  const visibleDays = expanded ? shownDays : shownDays.slice(0, 5)

  return (
    <div className="cu-card cu-breakdown">
      <div className="cu-card-head cu-breakdown-head">
        <div>
          <h3>Breakdown</h3>
          <p>Popular services and the last 7 days of activity.</p>
        </div>
        <div className="cu-breakdown-actions">
          <input
            className="cu-search"
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder={tab === 'services' ? 'Search services…' : 'Search days…'}
            aria-label={tab === 'services' ? 'Search services' : 'Search days'}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv} disabled={exportState === 'loading'}>
            {exportState === 'loading' ? 'Exporting…' : exportState === 'done' ? '✓ Downloaded' : 'Export CSV'}
          </button>
        </div>
      </div>

      <div className="cu-subtabs" role="tablist" aria-label="Breakdown table">
        {[['services', 'Services'], ['days', 'Last 7 days']].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className="cu-subtab"
            data-active={tab === id ? '' : undefined}
            onClick={() => { setTab(id); setExpanded(false) }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'services' ? (
        <div className="cu-table-wrap">
          <table className="cu-table">
            <thead><tr>{sortHeader('Service', 'name')}{sortHeader('Bookings', 'bookings', 'cu-num')}<th className="cu-num">Share</th></tr></thead>
            <tbody>
              {shownServices.map(row => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td className="cu-num">{row.bookings}</td>
                  <td className="cu-num cu-share-cell">
                    <span className="cu-share-track"><span className="cu-share-fill" style={{ width: `${(row.bookings / maxBookings) * 100}%` }} /></span>
                    {formatPercent((row.bookings / Math.max(1, (popular || []).reduce((s, p) => s + (Number(p.bookings) || 0), 0))) * 100)}
                  </td>
                </tr>
              ))}
              {!shownServices.length && <tr><td colSpan="3" className="cu-empty">No services match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cu-table-wrap">
          <table className="cu-table">
            <thead><tr><th>Day</th><th className="cu-num">Appointments</th><th className="cu-num">Requests</th><th className="cu-num">Cancelled</th><th className="cu-num">Total</th></tr></thead>
            <tbody>
              {visibleDays.map(row => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td className="cu-num">{row.appointments}</td>
                  <td className="cu-num">{row.received}</td>
                  <td className="cu-num">{row.cancelled}</td>
                  <td className="cu-num">{row.total}</td>
                </tr>
              ))}
              {!visibleDays.length && <tr><td colSpan="5" className="cu-empty">No days match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {(tab === 'services' ? serviceRows.length : shownDays.length) > 5 && (
        <button type="button" className="cu-show-all" onClick={() => setExpanded(v => !v)}>
          {expanded ? 'Show less' : `Show all (${tab === 'services' ? serviceRows.length : shownDays.length})`}
        </button>
      )}
    </div>
  )
}

export default function WorkshopAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState('month')
  const [isolated, setIsolated] = useState(null)

  async function load(isRefresh = false) {
    if (isRefresh) setRefreshing(true)
    try {
      const { data: analytics } = await api.get('/admin/analytics')
      setData(analytics)
      setError('')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load analytics.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { load() }, [])

  const monthly = data?.monthly || null
  const totals = data?.totals || {}
  const daily = data?.daily || []
  const dailyTotals = ACTIVITY.reduce((acc, cat) => ({ ...acc, [cat.id]: daily.reduce((s, d) => s + (Number(d[cat.id]) || 0), 0) }), {})

  const periods = {
    month: {
      label: 'This month',
      formatValue: formatHours,
      segments: monthly ? [
        { id: 'booked', label: 'Booked service time', value: Number(monthly.booked_hours) || 0, colorVar: '--cu-c-appointments' },
        { id: 'remaining', label: 'Remaining quota', value: Number(monthly.remaining_hours) || 0, colorVar: '--cu-c-remaining' },
      ] : [],
      total: Number(monthly?.quota_hours) || 0,
      note: monthly?.quota_custom ? 'Using your custom monthly quota.' : 'Quota follows the total repair capacity in your working schedule.',
      stats: monthly ? [
        { label: 'Available from schedule', value: monthly.available_hours, format: formatHours },
        { label: 'Booked service time', value: monthly.booked_hours, format: formatHours },
        { label: 'Remaining quota', value: monthly.remaining_hours, format: formatHours },
        { label: 'Quota used', value: monthly.utilization_percent, format: formatPercent },
      ] : [],
    },
    week: {
      label: 'Last 7 days',
      formatValue: formatCount,
      segments: ACTIVITY.map(cat => ({ id: cat.id, label: cat.label, value: dailyTotals[cat.id] || 0, colorVar: cat.colorVar })),
      total: Object.values(dailyTotals).reduce((a, b) => a + b, 0),
      note: 'Appointments, new requests, and cancellations across the last 7 days.',
      stats: ACTIVITY.map(cat => ({
        label: cat.label,
        value: dailyTotals[cat.id] || 0,
        format: formatCount,
      })).concat([{ label: 'Pending review', value: totals.pending_total || 0, format: formatCount }]),
    },
    today: {
      label: 'Today',
      formatValue: formatCount,
      segments: [
        { id: 'appointments', label: 'Appointments today', value: Number(totals.appointments_today) || 0, colorVar: '--cu-c-appointments' },
        { id: 'received', label: 'Requests received today', value: Number(totals.received_today) || 0, colorVar: '--cu-c-received' },
        { id: 'cancelled', label: 'Cancelled today', value: Number(totals.cancelled_today) || 0, colorVar: '--cu-c-cancelled' },
      ],
      total: (Number(totals.appointments_today) || 0) + (Number(totals.received_today) || 0) + (Number(totals.cancelled_today) || 0),
      note: 'Working hours today: ' + formatHours(totals.working_hours_today || 0) + '.',
      stats: [
        { label: 'Appointments today', value: totals.appointments_today || 0, format: formatCount },
        { label: 'Requests received today', value: totals.received_today || 0, format: formatCount },
        { label: 'Cancelled today', value: totals.cancelled_today || 0, format: formatCount },
        { label: 'Pending review', value: totals.pending_total || 0, format: formatCount },
      ],
    },
  }

  const active = periods[period]

  if (loading) return <p className="muted admin-loading" role="status">Loading analytics…</p>
  if (error && !data) {
    return (
      <section className="cu">
        <div className="msg msg-error" role="alert">{error}</div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => load()}>Retry</button>
      </section>
    )
  }

  return (
    <section className="cu" aria-label="Workshop analytics">
      <div className="cu-toolbar">
        <div>
          <h2>Analytics</h2>
          <p>Workshop activity, quota usage, and what is filling the schedule.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => load(true)} disabled={refreshing}>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
      {error && <div className="msg msg-error" role="alert">{error}</div>}

      <div className="cu-card">
        <div className="cu-card-head">
          <div>
            <h3>{period === 'month' ? 'Service hours this cycle' : period === 'week' ? 'Activity this week' : 'Activity today'}</h3>
            <p>{period === 'month' && monthly ? `Quota for ${monthly.month} · renews at month end` : active.note}</p>
          </div>
          <div className="cu-period-tabs" role="tablist" aria-label="Reporting period">
            {Object.entries(periods).map(([id, p]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={period === id}
                className="cu-period-tab"
                data-active={period === id ? '' : undefined}
                onClick={() => { setPeriod(id); setIsolated(null) }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <SegmentedMeter
          segments={active.segments}
          total={active.total}
          formatValue={active.formatValue}
          isolated={isolated}
          onIsolate={setIsolated}
        />

        <div className="cu-stats">
          {active.stats.map(stat => (
            <div key={stat.label} className="cu-stat">
              <strong><RollingNumber value={stat.value} format={stat.format} /></strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        {period === 'month' && <p className="cu-note">{active.note}</p>}
        {active.total === 0 && <p className="cu-note">No activity recorded for this period yet.</p>}
      </div>

      <div className="cu-trend-grid">
        <DailyTrend daily={daily} />
        <PaceForecast monthly={monthly} />
      </div>

      <Breakdown daily={daily} popular={data?.popular || []} />
    </section>
  )
}
