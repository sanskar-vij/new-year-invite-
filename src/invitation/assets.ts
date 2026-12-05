/**
 * Asset registry — one entry per independent visual asset.
 * Swap any file in src/assets (or point an entry at a new file) and only that layer changes.
 *
 *   scenes/        full-colour artwork (WebP, own night sky faded in with a CSS mask)
 *   lighting/      string lights, lantern body and its separate light glow
 *   ornaments/     gold filigree corner
 *   architecture/  snow-covered pine branches (transparent WebP)
 *   textures/      gold glitter fill for the 3D "2027" (WebP)
 *   typography/    woff2 fonts
 *
 * Gold artwork that was drawn on black is stored as transparent WebP with a real alpha channel.
 */
import entryGate from '../assets/scenes/entry-gate.webp';
import cabinHero from '../assets/scenes/cabin-hero.webp';
import cabinPath from '../assets/scenes/cabin-path.webp';
import forestRsvp from '../assets/scenes/forest-rsvp.webp';
import bonfire from '../assets/scenes/bonfire.webp';
import stringLights from '../assets/lighting/string-lights.webp';
import lantern from '../assets/lighting/lantern.webp';
import lanternGlow from '../assets/lighting/lantern-glow.webp';
import cornerFiligree from '../assets/ornaments/corner-filigree.webp';
import pineBranches from '../assets/architecture/pine-branches.webp';
import goldGlitter from '../assets/textures/gold-glitter.webp';
import partySong from '../assets/audio/party-song.mp3';

export const assets = {
  scenes: { entryGate, cabinHero, cabinPath, forestRsvp, bonfire },
  lighting: { stringLights, lantern, lanternGlow },
  ornaments: { cornerFiligree },
  architecture: { pineBranches },
  textures: { goldGlitter },
  audio: { partySong },
} as const;
