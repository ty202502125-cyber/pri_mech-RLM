import './BorderBeam.css';

export default function BorderBeam({
  className = '',
  size = 120,
  duration = 8,
  delay = 0,
  colorFrom = '#7c8bff',
  colorTo = '#7fffd4',
  borderWidth = 1.5,
  style,
}) {
  return (
    <div
      className={`border-beam ${className}`.trim()}
      style={{
        '--border-beam-size': `${size}px`,
        '--border-beam-duration': `${duration}s`,
        '--border-beam-delay': `${delay}s`,
        '--border-beam-color-from': colorFrom,
        '--border-beam-color-to': colorTo,
        '--border-beam-width': `${borderWidth}px`,
        ...style,
      }}
      aria-hidden="true"
    >
      <span className="border-beam__glow" />
    </div>
  );
}
