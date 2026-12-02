import assert from 'node:assert/strict';
import test from 'node:test';
import { AVATARS, DEFAULT_AVATAR_ID, findAvatar, resolveAvatar } from '../src/avatars.ts';

test('there are four avatars with unique ids and positive scales', () => {
  assert.equal(AVATARS.length, 4);
  assert.equal(new Set(AVATARS.map((avatar) => avatar.id)).size, 4);
  for (const avatar of AVATARS) {
    assert.ok(avatar.scale > 0, `${avatar.id} needs a positive scale`);
    assert.ok(avatar.label.length > 0);
  }
});

test('the default avatar is the office chair and it is one of the avatars', () => {
  assert.equal(DEFAULT_AVATAR_ID, 'chair');
  assert.equal(findAvatar(DEFAULT_AVATAR_ID)?.label, 'Office chair');
});

test('the office chair avatar is shown at real size so it matches the scene chairs', () => {
  assert.equal(findAvatar('chair')?.scale, 1);
});

test('with no request, or an unusable one, the player is the default chair', () => {
  for (const request of [null, undefined, '', 'capsule', 'MUG', ' chair', 'random', '1']) {
    assert.equal(resolveAvatar(request).id, 'chair', `request ${JSON.stringify(request)} should fall back to the chair`);
  }
});

test('each avatar id selects exactly that avatar', () => {
  for (const avatar of AVATARS) {
    assert.equal(resolveAvatar(avatar.id), avatar);
  }
});

test('resolveAvatar never varies: the same request always gives the same avatar', () => {
  for (const request of [null, 'monitor', 'nonsense']) {
    const first = resolveAvatar(request);
    for (let repeat = 0; repeat < 50; repeat += 1) {
      assert.equal(resolveAvatar(request), first);
    }
  }
});

test('findAvatar resolves known ids and rejects anything else', () => {
  assert.equal(findAvatar('chair')?.label, 'Office chair');
  assert.equal(findAvatar('monitor')?.frontYaw, 180);
  assert.equal(findAvatar('capsule'), undefined);
  assert.equal(findAvatar(''), undefined);
  assert.equal(findAvatar(null), undefined);
  assert.equal(findAvatar(undefined), undefined);
});
