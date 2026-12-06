import CircularCarousel from './CircularCarousel'

// CircularGallery keeps the React Bits-style API while using the app's existing
// accessible carousel engine and theme-aware caption panel.
export default function CircularGallery({
  items = [],
  bend = 3,
  borderRadius = 0.05,
  scrollEase = 0.05,
  itemSize = 1,
  itemAspect = 0.78,
  gap = 0.26,
  fadeEdges = 0.12,
  shadow = 0.25,
  scrollSpeed = 2,
  autoScroll = 0,
  snap = true,
  showTitles = true,
  openOnClick = true,
  intro = true,
  onItemClick,
  className = '',
}) {
  const normalized = (Array.isArray(items) ? items : []).filter(item => item?.src || item?.image).map(item => ({
    ...item,
    src: item.src || item.image,
    title: item.title || item.text,
    alt: item.alt || item.text || item.title,
  }))

  return <CircularCarousel
    className={`circular-gallery ${className}`.trim()}
    items={normalized}
    preset="cylinder"
    intro={intro ? 'rise' : 'none'}
    cardWidth={Math.max(300, 520 * itemSize)}
    aspectRatio={itemAspect}
    gap={Math.max(12, gap * 100)}
    curve={Math.min(1, Math.max(0.35, bend / 3))}
    tilt={-5}
    autoplay={autoScroll ? 'drift' : 'off'}
    speed={Math.max(4, scrollSpeed * 6)}
    snap={snap}
    draggable
    momentum={Math.max(0.2, 1 - scrollEase)}
    focusOnClick={openOnClick}
    parallax={fadeEdges}
    depthFade={fadeEdges}
    innerShade={shadow}
    cornerRadius={Math.round(borderRadius * 360)}
    captions={showTitles}
    captionPosition="bottom"
    onItemClick={onItemClick}
  />
}
