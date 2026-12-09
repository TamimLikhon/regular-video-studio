import type {Caption} from '@remotion/captions';
import type {Episode, EpisodeEntry} from '../lib/types';
// new-episode.mjs inserts imports and entries at the markers below. Keep the markers.
// @episode-imports
import ep_InstagramPostgresqlScaling_beats from './instagram-postgresql-scaling/beats.json';
import ep_InstagramPostgresqlScaling_captions from './instagram-postgresql-scaling/captions.json';
import {scenes as ep_InstagramPostgresqlScaling_scenes} from './instagram-postgresql-scaling/scenes';
import ep_4PrincipleSystemDesign_beats from './4-principle-system-design/beats.json';
import ep_4PrincipleSystemDesign_captions from './4-principle-system-design/captions.json';
import {scenes as ep_4PrincipleSystemDesign_scenes} from './4-principle-system-design/scenes';

export const EPISODES: EpisodeEntry[] = [
  // @episode-entries
  entry('instagram-postgresql-scaling', 'InstagramPostgresqlScaling', ep_InstagramPostgresqlScaling_beats, ep_InstagramPostgresqlScaling_captions, ep_InstagramPostgresqlScaling_scenes),
  entry('4-principle-system-design', '4PrincipleSystemDesign', ep_4PrincipleSystemDesign_beats, ep_4PrincipleSystemDesign_captions, ep_4PrincipleSystemDesign_scenes),
];

// Helper so JSON imports type-check as Episode / Caption[]. (function declaration = hoisted)
export function entry(slug: string, id: string, episode: unknown, captions: unknown, scenes: EpisodeEntry['scenes']): EpisodeEntry {
  return {slug, id, episode: episode as Episode, captions: captions as Caption[], scenes};
}
