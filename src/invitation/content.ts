import type { IconName } from './config';

export interface IconLine {
  icon: IconName;
  lines: string[];
}

/**
 * Every word of the invitation lives here, as its own text layer.
 * Edit a string and only that layer changes — no page needs regenerating.
 */
export const content = {
  entry: {
    kicker: 'The Wilson Family Presents',
    title: 'New Year',
    script: 'Invitation',
    subtitle: '31 · 12 · 2026  ·  Aspen',
    recipient: 'For You & Yours',
    sealYear: '2027',
    sealPrompt: 'Tap to Enter',
    reopenPrompt: 'Enter Again',
  },
  cover: {
    kicker: "You're invited to our",
    title: 'New Year',
    script: 'Party',
    subtitle: ["Let's welcome", 'the New Year together'],
    year: '2027',
  },
  details: {
    intro: 'Join us for an',
    scriptTop: 'Unforgettable',
    scriptBottom: 'Evening',
    schedule: [
      { icon: 'calendar', lines: ['Wednesday,', '31st December 2026'] },
      { icon: 'clock', lines: ['7:00 PM Onwards'] },
      { icon: 'pin', lines: ['The Pine Lodge Resort,', '456 Snow Peak Way,', 'Aspen'] },
    ] as IconLine[],
    timeline: [
      { time: '7:00 PM', label: 'Warm Welcome & Mulled Cider' },
      { time: '8:15 PM', label: 'Candlelit Gourmet Dinner' },
      { time: '9:45 PM', label: 'DJ, Live Music & Bonfire' },
      { time: '12:00 AM', label: 'Midnight Toast & Fireworks' },
    ],
    mapQuery: 'The Pine Lodge Resort 456 Snow Peak Way Aspen',
    taglineTop: 'Dinner · Dance · Music',
    taglineBottom: '& Lots of Fun!',
  },
  celebrations: {
    title: "Let's Celebrate",
    activities: [
      {
        icon: 'music',
        lines: ['DJ & Dance'],
        detail: 'High-energy winter grooves, countdown beats & dance floor lights from 9:30 PM.',
        time: '9:30 PM – Late',
      },
      {
        icon: 'cloche',
        lines: ['Gourmet Dinner'],
        detail: 'Three-course lodge supper with roasted winter harvest, warm cider & midnight desserts.',
        time: '8:15 PM',
      },
      {
        icon: 'guitar',
        lines: ['Live Music'],
        detail: 'Acoustic fireside strings & timeless jazz classics to welcome every guest.',
        time: '7:30 PM',
      },
      {
        icon: 'fire',
        lines: ['Cozy Bonfire'],
        detail: 'Crackling pine-scented fire pit with toasted marshmallows, cocoa & wool blankets.',
        time: '9:00 PM',
      },
      {
        icon: 'gift',
        lines: ['Exciting Games', '& Prizes'],
        detail: 'New Year trivia, midnight raffle draw & keepsake prizes under the string lights.',
        time: '11:00 PM',
      },
    ] as (IconLine & { detail: string; time: string })[],
    message: ['Good Vibes, Great Company', 'and a Fresh Start', 'for a Brighter Year!'],
  },
  rsvp: {
    title: 'RSVP',
    deadline: ['Kindly confirm your', 'presence by', '25th December 2026'],
    phone: '+1 98765 43210',
    email: 'info@wintersplendor.com',
    closing: ['With warm regards,', 'The Wilson Family'],
    creditLabel: 'Designed by Patrika Studio',
    creditUrl: 'https://patrikastudio.com/',
  },
  nav: {
    labels: ['Entry', 'Welcome', 'Event Details', 'Celebrations', 'RSVP'],
    hintMobile: 'Swipe or tap seal',
    hintDesktop: 'Click seal or drag to slide',
  },
};
