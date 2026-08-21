import type { GameModule } from './types';
import { popGame } from './pop/popGame';
import { shapeMatchGame } from './shape-match/shapeMatchGame';

// The single curated list of games. Adding a hand-picked game means writing
// one module and adding it here — nothing dynamic, nothing discoverable.
export const games: GameModule[] = [popGame, shapeMatchGame];
