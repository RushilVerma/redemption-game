/**
 * The things the player can be. Pure data and selection, so it is unit-tested in Node. The models are built
 * in `src/office/avatar.ts` from the same prop builders the office uses.
 *
 * The collision circle stays 0.5 m for every avatar (the office's walkability guarantees depend on it), so
 * the small items (mug, notebook, monitor) are scaled up to fill roughly a 1 m footprint. The office chair
 * is the exception: it is shown at its real size so it matches the chairs in the scene.
 */
export type AvatarId = 'mug' | 'notebook' | 'chair' | 'monitor';

export interface AvatarDefinition {
  id: AvatarId;
  label: string;
  /** Uniform scale applied to the prop so it fills about the player's 1 m collision circle. */
  scale: number;
  /** Degrees added so the item's front faces the player's forward direction (-z at yaw 0). */
  frontYaw: number;
}

export const AVATARS: readonly AvatarDefinition[] = [
  { id: 'mug', label: 'Coffee mug', scale: 10, frontYaw: 0 },
  { id: 'notebook', label: 'Notebook', scale: 6, frontYaw: 0 },
  // The black ergonomic chair from the workstations at its real size (scale 1), so it matches the scene's chairs.
  // Its caster base is about 0.7 m across, a little inside the 1 m collision circle.
  { id: 'chair', label: 'Office chair', scale: 1, frontYaw: 0 },
  // A monitor's screen faces +z, so it is turned round to look where it is going.
  { id: 'monitor', label: 'Monitor', scale: 2, frontYaw: 180 }
];

/** Who the player is unless the URL asks for someone else. */
export const DEFAULT_AVATAR_ID: AvatarId = 'chair';

/** Looks up an avatar by id. Unknown, empty or missing ids return undefined. */
export function findAvatar(id: string | null | undefined): AvatarDefinition | undefined {
  return AVATARS.find((avatar) => avatar.id === id);
}

/**
 * The avatar for a `?avatar=` value: the requested one, or the default when the value is missing or unknown.
 * Never random, so reloading always gives the same character.
 */
export function resolveAvatar(requestedId: string | null | undefined): AvatarDefinition {
  return findAvatar(requestedId) ?? findAvatar(DEFAULT_AVATAR_ID) ?? AVATARS[0]!;
}
