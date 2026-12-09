import type React from 'react';
import {ThumbKafka, ThumbOneServer} from './4-principle-system-design/Thumbnail';
import {ThumbOrbit} from './4-principle-system-design/ThumbOrbit';
import {ThumbSenior} from './4-principle-system-design/ThumbSenior';

// YouTube thumbnails (stills, 1280x720 by default). Render one with:
//   npx remotion still <id> out/thumbs/<id>.jpg
export type Thumb = {id: string; component: React.FC; width?: number; height?: number};

export const THUMBNAILS: Thumb[] = [
  {id: 'Thumb-4PrincipleSystemDesign-Kafka', component: ThumbKafka},
  {id: 'Thumb-4PrincipleSystemDesign-OneServer', component: ThumbOneServer},
  {id: 'Thumb-4PrincipleSystemDesign-Orbit', component: ThumbOrbit},
  {id: 'Thumb-4PrincipleSystemDesign-Senior', component: ThumbSenior},
];
