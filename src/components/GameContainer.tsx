import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { GameModule } from '../games/types';

interface Props {
  game: GameModule;
  onExit: () => void;
}

// Owns the reliability chrome so individual games don't have to reimplement
// it: a loading gate until the game reports ready, pause/resume when the
// tab or app loses focus, an always-present home button, and guaranteed
// cleanup of the previous game's listeners/canvas on unmount.
export function GameContainer({ game, onExit }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    setReady(false);
    const handle = game.mount(host, {
      onExit,
      onReady: () => setReady(true),
    });

    const handleVisibility = () => {
      if (document.hidden) {
        handle.pause?.();
      } else {
        handle.resume?.();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      handle.destroy();
    };
  }, [game, onExit]);

  return (
    <div style={rootStyle}>
      <div ref={hostRef} style={hostStyle} />
      {!ready && (
        <div style={loadingStyle}>
          <span style={{ fontSize: '3rem', animation: 'nova-pulse 1.2s ease-in-out infinite' }}>
            {game.icon}
          </span>
        </div>
      )}
      <button onClick={onExit} aria-label="Go home" style={homeButtonStyle}>
        {'\u{1F3E0}'}
      </button>
    </div>
  );
}

const rootStyle: CSSProperties = {
  position: 'relative',
  height: '100%',
  background: '#1b1033',
};

const hostStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
};

const loadingStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#1b1033',
};

const homeButtonStyle: CSSProperties = {
  position: 'absolute',
  top: 16,
  left: 16,
  fontSize: '2.5rem',
  width: 72,
  height: 72,
  borderRadius: '50%',
  border: 'none',
  background: 'rgba(255,255,255,0.9)',
  zIndex: 10,
};
