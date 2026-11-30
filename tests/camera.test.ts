import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_PITCH,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_PITCH,
  applyCameraInput,
  createCameraState,
  getCameraPosition,
  smoothCameraDistance,
  updateCameraFollow
} from '../src/camera.ts';
import type { CameraInput } from '../src/camera.ts';

const noInput: CameraInput = { dragX: 0, dragY: 0, wheelPixels: 0 };

test('camera pitch and zoom targets stay within their limits', () => {
  const initial = createCameraState({ x: 0, z: 0 });
  const highPitch = applyCameraInput(initial, { ...noInput, dragY: 10000 });
  const lowPitch = applyCameraInput(initial, { ...noInput, dragY: -10000 });
  const zoomedOut = applyCameraInput(initial, { ...noInput, wheelPixels: 10000 });
  const zoomedIn = applyCameraInput(initial, { ...noInput, wheelPixels: -10000 });

  assert.equal(highPitch.pitch, CAMERA_MAX_PITCH);
  assert.equal(lowPitch.pitch, CAMERA_MIN_PITCH);
  assert.equal(zoomedOut.targetDistance, CAMERA_MAX_DISTANCE);
  assert.equal(zoomedIn.targetDistance, CAMERA_MIN_DISTANCE);
});

test('camera position remains at the requested orbit distance', () => {
  const state = createCameraState({ x: 2, z: -3 });
  const position = getCameraPosition(state);
  const distance = Math.hypot(
    position.x - state.focus.x,
    position.y - state.focus.y,
    position.z - state.focus.z
  );

  assert.ok(Math.abs(distance - state.distance) < 1e-12);
  assert.equal(state.focus.y, 1.2);
});

test('distance and follow smoothing agree at 30 and 144 updates per second', () => {
  const simulateDistance = (updatesPerSecond: number): number => {
    let distance = 8;
    for (let i = 0; i < updatesPerSecond; i += 1) {
      distance = smoothCameraDistance(distance, 13, 1 / updatesPerSecond);
    }
    return distance;
  };
  const simulateFocus = (updatesPerSecond: number): number => {
    let state = createCameraState({ x: 0, z: 0 });
    for (let i = 0; i < updatesPerSecond; i += 1) {
      state = updateCameraFollow(state, { x: 10, z: -6 }, 1 / updatesPerSecond);
    }
    return state.focus.x;
  };

  assert.ok(Math.abs(simulateDistance(30) - simulateDistance(144)) < 1e-10);
  assert.ok(Math.abs(simulateFocus(30) - simulateFocus(144)) < 1e-10);
});

test('dragging right turns the view right and vertical drag raises the camera', () => {
  const initial = createCameraState({ x: 0, z: 0 });
  const moved = applyCameraInput(initial, { dragX: 4, dragY: 4, wheelPixels: 0 });

  assert.ok(Math.abs(moved.yaw + Math.PI / 180) < 1e-12);
  assert.ok(Math.abs(moved.pitch - initial.pitch - Math.PI / 180) < 1e-12);
});
