import type {CustomScene} from '../types';
import {Gauges, Ladder, Paths} from './Charts';
import {Flow} from './Flow';
import {NameCard, Subscribe, Talk} from './Overlays';
import {Paper} from './Paper';
import {Tiles} from './Tiles';
import {Wall} from './Wall';

// Every reusable scene, by the name beats.json uses (`"scene": "Flow"`).
// An episode's scenes.tsx spreads this and adds its own one-off scenes.
export const SCENES: Record<string, CustomScene> = {Flow, Tiles, Paths, Ladder, Gauges, Wall, Talk, NameCard, Subscribe, Paper};
