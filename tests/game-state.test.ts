import assert from 'node:assert/strict';
import test from 'node:test';
import { RESUME_TRANSITION_DURATION, createGameState, returnToResume, startExploring, transitionProgress, updateGameState } from '../src/app/game-state.ts';

test('resume state transitions to gameplay and can be reopened', () => {
  const resume = createGameState();
  const transition = startExploring(resume);
  const halfway = updateGameState(transition, RESUME_TRANSITION_DURATION / 2);
  const gameplay = updateGameState(halfway, RESUME_TRANSITION_DURATION / 2);
  assert.equal(resume.mode, 'resume');
  assert.equal(transition.mode, 'transition');
  assert.equal(transitionProgress(halfway), 0.5);
  assert.equal(gameplay.mode, 'gameplay');
  assert.equal(transitionProgress(gameplay), 1);
  assert.equal(returnToResume().mode, 'resume');
});
