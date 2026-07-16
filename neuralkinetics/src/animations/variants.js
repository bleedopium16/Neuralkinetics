/**
 * Shared animation config — single source of truth for motion timings.
 * All animations use the same premium cubic-bezier ease.
 */
export const EASE = [0.16, 1, 0.3, 1];

export const navbarMotion = {
  initial: { y: -16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.8, ease: EASE },
};

export const videoMotion = {
  initial: { opacity: 0, scale: 1.05 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 1.8, ease: EASE },
};

export const footerMotion = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 1, delay: 0.5, ease: EASE },
};

/** Rise-in used by subtitle (0.6s), heading (0.8s) and buttons (1.0s). */
export const riseMotion = (delay, y = 16) => ({
  initial: { y, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.8, delay, ease: EASE },
});
