export type GameMode = 'resume' | 'transition' | 'gameplay';

export interface GameState {
  mode: GameMode;
  transitionElapsed: number;
}

export const RESUME_TRANSITION_DURATION = 1.2;

export function createGameState(): GameState {
  return { mode: 'resume', transitionElapsed: 0 };
}

export function startExploring(state: GameState): GameState {
  if (state.mode !== 'resume') {
    return state;
  }

  return { mode: 'transition', transitionElapsed: 0 };
}

export function returnToResume(): GameState {
  return createGameState();
}

export function updateGameState(state: GameState, deltaTime: number): GameState {
  if (state.mode !== 'transition') {
    return state;
  }

  const transitionElapsed = state.transitionElapsed + Math.max(0, deltaTime);
  if (transitionElapsed >= RESUME_TRANSITION_DURATION) {
    return { mode: 'gameplay', transitionElapsed: RESUME_TRANSITION_DURATION };
  }

  return { ...state, transitionElapsed };
}

export function transitionProgress(state: GameState): number {
  if (state.mode === 'resume') {
    return 0;
  }

  if (state.mode === 'gameplay') {
    return 1;
  }

  return state.transitionElapsed / RESUME_TRANSITION_DURATION;
}
