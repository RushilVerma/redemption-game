import type { Position2 } from './movement.ts';

export interface Position3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraInput {
  dragX: number;
  dragY: number;
  wheelPixels: number;
}

export interface CameraState {
  yaw: number;
  pitch: number;
  distance: number;
  targetDistance: number;
  focus: Position3;
}

export const CAMERA_MIN_PITCH = degreesToRadians(10);
export const CAMERA_MAX_PITCH = degreesToRadians(70);
export const CAMERA_INITIAL_PITCH = degreesToRadians(25);
export const CAMERA_MIN_DISTANCE = 4;
export const CAMERA_MAX_DISTANCE = 14;
export const CAMERA_INITIAL_DISTANCE = 8;
export const CAMERA_TARGET_HEIGHT = 1.2;
export const CAMERA_FOLLOW_RATE = 12;
export const CAMERA_ZOOM_RATE = 10;
export const CAMERA_DRAG_RADIANS_PER_PIXEL = degreesToRadians(0.25);

function degreesToRadians(degrees: number): number {
  return degrees * Math.PI / 180;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function createCameraState(playerPosition: Position2, yaw = 0): CameraState {
  return {
    yaw: wrapAngle(yaw),
    pitch: CAMERA_INITIAL_PITCH,
    distance: CAMERA_INITIAL_DISTANCE,
    targetDistance: CAMERA_INITIAL_DISTANCE,
    focus: {
      x: playerPosition.x,
      y: CAMERA_TARGET_HEIGHT,
      z: playerPosition.z
    }
  };
}

export function applyCameraInput(state: CameraState, input: CameraInput): CameraState {
  return {
    ...state,
    yaw: wrapAngle(state.yaw - input.dragX * CAMERA_DRAG_RADIANS_PER_PIXEL),
    pitch: clamp(
      state.pitch + input.dragY * CAMERA_DRAG_RADIANS_PER_PIXEL,
      CAMERA_MIN_PITCH,
      CAMERA_MAX_PITCH
    ),
    targetDistance: clamp(
      state.targetDistance * Math.exp(input.wheelPixels * 0.001),
      CAMERA_MIN_DISTANCE,
      CAMERA_MAX_DISTANCE
    )
  };
}

export function smoothCameraDistance(
  currentDistance: number,
  targetDistance: number,
  deltaTime: number
): number {
  const damping = 1 - Math.exp(-CAMERA_ZOOM_RATE * Math.max(0, deltaTime));
  return currentDistance + (targetDistance - currentDistance) * damping;
}

export function updateCameraFollow(
  state: CameraState,
  playerPosition: Position2,
  deltaTime: number
): CameraState {
  const damping = 1 - Math.exp(-CAMERA_FOLLOW_RATE * Math.max(0, deltaTime));

  return {
    ...state,
    distance: smoothCameraDistance(state.distance, state.targetDistance, deltaTime),
    focus: {
      x: state.focus.x + (playerPosition.x - state.focus.x) * damping,
      y: state.focus.y + (CAMERA_TARGET_HEIGHT - state.focus.y) * damping,
      z: state.focus.z + (playerPosition.z - state.focus.z) * damping
    }
  };
}

export function getCameraPosition(state: CameraState): Position3 {
  const horizontalDistance = Math.cos(state.pitch) * state.distance;

  return {
    x: state.focus.x + Math.sin(state.yaw) * horizontalDistance,
    y: state.focus.y + Math.sin(state.pitch) * state.distance,
    z: state.focus.z + Math.cos(state.yaw) * horizontalDistance
  };
}
