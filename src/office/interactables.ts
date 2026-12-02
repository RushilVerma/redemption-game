import type { Position2 } from '../movement.ts';

/**
 * Props that will become gameplay interactions. This is only a tagging registry and a proximity query:
 * no interaction behaviour exists yet. The project had no interaction system when this was added.
 */
export type InteractionKind =
  | 'coffee-machine'
  | 'developer-pc'
  | 'gpu-bench'
  | 'monitor'
  | 'whiteboard'
  | 'refrigerator'
  | 'gaming-console'
  | 'meeting-display'
  | 'printer'
  | 'server-rack'
  | 'door';

/** What each kind is intended to do once implemented. */
export const INTERACTION_PROMPTS: Readonly<Record<InteractionKind, string>> = {
  'coffee-machine': 'Prepare coffee',
  'developer-pc': 'Debug software',
  'gpu-bench': 'Diagnose GPU issues',
  monitor: 'Open workstation UI',
  whiteboard: 'View mission objectives',
  refrigerator: 'Collect snacks',
  'gaming-console': 'Play mini-games',
  'meeting-display': 'Start presentation',
  printer: 'Print documents',
  'server-rack': 'Diagnose server failures',
  door: 'Open / close door'
};

export interface Interactable<T = unknown> {
  id: string;
  kind: InteractionKind;
  label: string;
  /** Ground position the player must be near. */
  x: number;
  z: number;
  /** How close the player must be, in metres. */
  radius: number;
  /** The scene object this interaction belongs to. */
  target: T;
}

export class InteractableRegistry<T = unknown> {
  private readonly items: Interactable<T>[] = [];

  add(item: Interactable<T>): void {
    if (this.items.some((existing) => existing.id === item.id)) {
      throw new Error(`Duplicate interactable id: ${item.id}`);
    }
    this.items.push(item);
  }

  all(): readonly Interactable<T>[] {
    return this.items;
  }

  byKind(kind: InteractionKind): Interactable<T>[] {
    return this.items.filter((item) => item.kind === kind);
  }

  nearest(position: Position2): Interactable<T> | null {
    return findNearestInteractable(this.items, position);
  }
}

/** Returns the closest interactable whose own radius contains the position, or null. */
export function findNearestInteractable<T>(
  items: readonly Interactable<T>[],
  position: Position2
): Interactable<T> | null {
  let best: Interactable<T> | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const item of items) {
    const distance = Math.hypot(item.x - position.x, item.z - position.z);
    if (distance <= item.radius && distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }

  return best;
}
