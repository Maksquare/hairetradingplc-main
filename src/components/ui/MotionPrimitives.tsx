'use client';

import React from 'react';
import { motion, MotionConfig } from 'framer-motion';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface MotionStaggerGridProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Coordinates interactive motion preferences and provides a clean container
 * for subtle pointer interactions without hiding initial SSR content.
 */
export function MotionInteractiveCard({
  children,
  className = '',
}: MotionStaggerGridProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

interface MotionPressProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Tactile spring compression wrapper for primary calls to action and media triggers.
 */
export function MotionPress({ children, className = '' }: MotionPressProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

interface MotionPulseDotProps {
  colorClass?: string;
  label?: string;
}

/**
 * Live status beacon with reduced-motion fallback for active catalog or inquiry badges.
 */
export function MotionPulseDot({
  colorClass = 'text-[#22C55E]',
  label,
}: MotionPulseDotProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${colorClass}`}>
      <span className="status-live-dot w-2 h-2 rounded-full bg-current shrink-0" aria-hidden="true" />
      {label && <span>{label}</span>}
    </span>
  );
}
