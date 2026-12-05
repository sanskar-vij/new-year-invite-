/**
 * Global, tweakable settings.
 * Every value here is independent — change one (e.g. snow density) without touching anything else.
 */

/** Page height = page width × ratio. Same proportions as the printed card. */
export const PAGE_RATIO = 2.22;
export const PAGE_COUNT = 5;

/** Duration of the circular reveal slide transition in milliseconds. */
export const TURN_MS = 1360;

/** Duration of the Entry blurred-circle opening transition in milliseconds. */
export const ENTRY_TURN_MS = 1920;

export const config = {
  snow: {
    /** Number of flakes per page. */
    count: 42,
  },
  fireworks: {
    /** Milliseconds between two rockets (randomised between min and max). */
    minInterval: 2400,
    maxInterval: 4200,
    /** Hard cap on live sparks, to protect mobile GPUs. */
    maxSparks: 180,
  },
  tilt: {
    /** Maximum card rotation in degrees when the phone / mouse moves. */
    maxDeg: 3.5,
    /** Maximum parallax travel in px for the deepest layer. */
    parallaxPx: 8,
  },
};

export type IconName =
  | 'calendar'
  | 'clock'
  | 'pin'
  | 'phone'
  | 'mail'
  | 'music'
  | 'cloche'
  | 'guitar'
  | 'fire'
  | 'gift'
  | 'snowflake'
  | 'sound'
  | 'mute'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-right'
  | 'check'
  | 'copy'
  | 'heart'
  | 'sparkles';
