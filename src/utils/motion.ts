import type { Variants } from 'framer-motion';

export const SSV_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SSV_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.75,
};

export const SSV_GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 28,
  mass: 0.85,
};

export const SSV_TAP = {
  scale: 0.97,
  transition: { duration: 0.12, ease: SSV_EASE },
};

export const SSV_BUTTON_HOVER = {
  y: -1.5,
  transition: { duration: 0.18, ease: SSV_EASE },
};

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: SSV_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.16, ease: SSV_EASE },
  },
};

export const stepSlideVariants: Variants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: SSV_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -24 : 24,
    transition: { duration: 0.18, ease: SSV_EASE },
  }),
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: SSV_EASE },
  },
};
