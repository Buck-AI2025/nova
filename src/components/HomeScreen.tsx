import type { CSSProperties } from 'react';
import type { GameModule } from '../games/types';

interface Props {
  games: GameModule[];
  onSelect: (id: string) => void;
}

export function HomeScreen({ games, onSelect }: Props) {
  return (
    <div style={gridStyle}>
      {games.map((game) => (
        <button
          key={game.id}
          onClick={() => onSelect(game.id)}
          aria-label={game.name}
          style={{ ...tileStyle, background: game.accentColor }}
        >
          <span style={{ fontSize: '4rem' }}>{game.icon}</span>
        </button>
      ))}
    </div>
  );
}

const gridStyle: CSSProperties = {
  height: '100%',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
  gap: 24,
  padding: 24,
  background: '#0f0a24',
  alignContent: 'start',
};

const tileStyle: CSSProperties = {
  aspectRatio: '1',
  borderRadius: 32,
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 8px 0 rgba(0,0,0,0.2)',
};
