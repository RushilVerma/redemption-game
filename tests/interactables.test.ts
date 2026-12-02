import assert from 'node:assert/strict';
import test from 'node:test';
import { INTERACTION_PROMPTS, InteractableRegistry, findNearestInteractable } from '../src/office/interactables.ts';
import type { Interactable } from '../src/office/interactables.ts';

const coffee: Interactable<string> = { id: 'coffee', kind: 'coffee-machine', label: 'Espresso machine', x: 11, z: -4, radius: 1.5, target: 'coffee-entity' };
const fridge: Interactable<string> = { id: 'fridge', kind: 'refrigerator', label: 'Fridge', x: 8.5, z: -6, radius: 1.2, target: 'fridge-entity' };

test('the nearest interactable within its own radius is returned', () => {
  assert.equal(findNearestInteractable([coffee, fridge], { x: 11.5, z: -3.2 })?.id, 'coffee');
  assert.equal(findNearestInteractable([coffee, fridge], { x: 8.4, z: -5.0 })?.id, 'fridge');
});

test('nothing is returned when the player is out of range of every interactable', () => {
  assert.equal(findNearestInteractable([coffee, fridge], { x: 0, z: 0 }), null);
});

test('the registry rejects duplicate ids and finds items by kind', () => {
  const registry = new InteractableRegistry<string>();
  registry.add(coffee);
  registry.add(fridge);
  assert.throws(() => registry.add(coffee), /Duplicate interactable id/);
  assert.equal(registry.byKind('refrigerator').length, 1);
  assert.equal(registry.nearest({ x: 11, z: -3.5 })?.target, 'coffee-entity');
});

test('every interaction kind has a prompt describing its intended future behaviour', () => {
  assert.equal(Object.keys(INTERACTION_PROMPTS).length, 11);
  assert.equal(INTERACTION_PROMPTS['coffee-machine'], 'Prepare coffee');
});
