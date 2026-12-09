import React from 'react';
import {Composition, Still} from 'remotion';
import {THUMBNAILS} from './videos/thumbnails';
import {Documentary, episodeFrames} from './lib/Documentary';
import type {DocumentaryProps} from './lib/Documentary';
import {EPISODES} from './videos/registry';

const FPS = 30;

// Custom scenes are React components, which can't survive Remotion's prop serialization at render time.
// So they are looked up from the registry by slug here instead of being passed as props.
const EpisodeVideo: React.FC<Omit<DocumentaryProps, 'scenes'>> = (p) => (
  <Documentary {...p} scenes={EPISODES.find((e) => e.slug === p.slug)?.scenes ?? {}} />
);

// Videos are 16:9 by default. A 9:16 composition is registered only when beats.json lists it in `formats`.
const SIZES = {'16x9': [1920, 1080], '9x16': [1080, 1920]} as const;

export const RemotionRoot: React.FC = () => (
  <>
    {EPISODES.map((e) => {
      const frames = episodeFrames(e.episode, FPS);
      const props = {slug: e.slug, episode: e.episode, captions: e.captions};
      return (
        <React.Fragment key={e.slug}>
          {(e.episode.formats ?? ['16x9']).map((f) => (
            <Composition key={f} id={`${e.id}-${f}`} component={EpisodeVideo} durationInFrames={frames} fps={FPS} width={SIZES[f][0]} height={SIZES[f][1]} defaultProps={props} />
          ))}
        </React.Fragment>
      );
    })}
    {THUMBNAILS.map((t) => (
      <Still key={t.id} id={t.id} component={t.component} width={t.width ?? 1280} height={t.height ?? 720} />
    ))}
  </>
);
