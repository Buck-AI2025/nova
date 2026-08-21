export interface GameMountHandle {
  /** Tear down all listeners, timers, and rendering resources. */
  destroy(): void;
  /** Freeze the game loop without losing state (tab hidden, device backgrounded). */
  pause?(): void;
  /** Resume exactly where it left off. */
  resume?(): void;
}

export interface GameMountCallbacks {
  /** Call when the game itself decides play is over and should return home. */
  onExit: () => void;
  /** Call once the game has finished preloading and is safe to show. */
  onReady?: () => void;
}

export interface GameModule {
  id: string;
  name: string;
  /** Emoji or short glyph used as the home-screen tile icon. */
  icon: string;
  accentColor: string;
  mount(container: HTMLElement, callbacks: GameMountCallbacks): GameMountHandle;
}
