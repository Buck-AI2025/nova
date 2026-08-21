import { useCallback, useEffect, useState } from 'react';
import { games } from './games/registry';
import { HomeScreen } from './components/HomeScreen';
import { GameContainer } from './components/GameContainer';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const goHome = useCallback(() => setActiveGameId(null), []);

  // A game module runs its own render loop outside React, so a crash inside
  // it won't be caught by the ErrorBoundary below. This is the other half
  // of the safety net: any uncaught error while a game is active sends the
  // child back to the home screen instead of leaving a frozen/blank canvas.
  useEffect(() => {
    if (!activeGameId) return;

    const handleCrash = () => goHome();
    window.addEventListener('error', handleCrash);
    window.addEventListener('unhandledrejection', handleCrash);
    return () => {
      window.removeEventListener('error', handleCrash);
      window.removeEventListener('unhandledrejection', handleCrash);
    };
  }, [activeGameId, goHome]);

  const activeGame = games.find((g) => g.id === activeGameId) ?? null;

  return (
    <ErrorBoundary onRecover={goHome}>
      {activeGame ? (
        <GameContainer key={activeGame.id} game={activeGame} onExit={goHome} />
      ) : (
        <HomeScreen games={games} onSelect={setActiveGameId} />
      )}
    </ErrorBoundary>
  );
}
