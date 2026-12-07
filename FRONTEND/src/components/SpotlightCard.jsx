import { useRef } from 'react';
import './SpotlightCard.css';

export default function SpotlightCard({
  as: Tag = 'div',
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.18)',
  style,
  onMouseMove,
  ...props
}) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    onMouseMove?.(e);
  };

  return (
    <Tag
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`.trim()}
      style={{ '--spotlight-color': spotlightColor, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}
