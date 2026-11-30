import type { CameraInput } from './camera.ts';
import type { MovementInput } from './movement.ts';

const BOUND_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight'
]);

export class InputController {
  private readonly canvas: HTMLCanvasElement;
  private readonly previousTouchAction: string;
  private readonly heldKeys = new Set<string>();
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private dragX = 0;
  private dragY = 0;
  private wheelPixels = 0;
  private gameplayEnabled = true;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.previousTouchAction = canvas.style.touchAction;
    canvas.style.touchAction = 'none';

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.clearHeldInput);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerEnd);
    canvas.addEventListener('pointercancel', this.handlePointerEnd);
    canvas.addEventListener('lostpointercapture', this.handlePointerEnd);
    canvas.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  getMovementInput(): MovementInput {
    if (!this.gameplayEnabled) {
      return { forward: false, backward: false, left: false, right: false, sprint: false };
    }

    return {
      forward: this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp'),
      backward: this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown'),
      left: this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft'),
      right: this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight'),
      sprint: this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight')
    };
  }

  consumeCameraInput(): CameraInput {
    const input = {
      dragX: this.dragX,
      dragY: this.dragY,
      wheelPixels: this.wheelPixels
    };
    this.dragX = 0;
    this.dragY = 0;
    this.wheelPixels = 0;
    return input;
  }

  setGameplayEnabled(enabled: boolean): void {
    this.gameplayEnabled = enabled;
    this.clearHeldInput();
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.clearHeldInput);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerEnd);
    this.canvas.removeEventListener('pointercancel', this.handlePointerEnd);
    this.canvas.removeEventListener('lostpointercapture', this.handlePointerEnd);
    this.canvas.removeEventListener('wheel', this.handleWheel);
    this.canvas.style.touchAction = this.previousTouchAction;
    this.clearHeldInput();
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.gameplayEnabled || !BOUND_KEYS.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    event.preventDefault();
    this.heldKeys.add(event.code);
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    if (!this.gameplayEnabled || !BOUND_KEYS.has(event.code)) {
      return;
    }

    event.preventDefault();
    this.heldKeys.delete(event.code);
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInput();
    }
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (!this.gameplayEnabled || event.button !== 0 || !event.isPrimary || this.activePointerId !== null) {
      return;
    }

    this.activePointerId = event.pointerId;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.canvas.setPointerCapture(event.pointerId);
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.gameplayEnabled || event.pointerId !== this.activePointerId) {
      return;
    }

    this.dragX += event.clientX - this.lastPointerX;
    this.dragY += event.clientY - this.lastPointerY;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    if (event.pointerId === this.activePointerId) {
      this.activePointerId = null;
    }
  };

  private readonly handleWheel = (event: WheelEvent): void => {
    if (!this.gameplayEnabled) {
      return;
    }

    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    this.wheelPixels += event.deltaY * scale;
    event.preventDefault();
  };

  private readonly clearHeldInput = (): void => {
    this.heldKeys.clear();
    this.dragX = 0;
    this.dragY = 0;
    this.wheelPixels = 0;

    const pointerId = this.activePointerId;
    this.activePointerId = null;
    if (pointerId !== null && this.canvas.hasPointerCapture(pointerId)) {
      this.canvas.releasePointerCapture(pointerId);
    }
  };
}
