import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import './HoverInteraction.css';

// Adapted from Animata "hover-interaction": the icon springs in above the
// label (rotate 100deg -> 0, scale 0.5 -> 1) on hover/focus, and springs
// back out on leave. Travel is adjusted for inline labels (drops in from
// just above instead of rising through the card).
export default function HoverInteraction({ icon, children, className = '' }) {
  const [isHovered, setIsHovered] = useState(false);
  const reduce = useReducedMotion();

  const logoVariants = {
    hidden: {
      opacity: 0,
      y: -10,
      scale: 0.5,
      rotate: 100,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotate: 0,
      transition: reduce
        ? { duration: 0 }
        : { type: 'spring', stiffness: 100, damping: 15, duration: 0.3 },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.5,
      rotate: 100,
      transition: { duration: reduce ? 0 : 0.3 },
    },
  };

  return (
    <motion.span
      className={`hover-interaction${className ? ` ${className}` : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <span className="hover-interaction__label">{children}</span>
      <AnimatePresence>
        {isHovered && (
          <motion.span
            className="hover-interaction__icon"
            variants={logoVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{ x: '-50%', originX: 0.5, originY: 1 }}
            aria-hidden="true"
          >
            {icon}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}
