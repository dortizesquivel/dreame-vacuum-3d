import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { markParts } from '../src/parts.js';

/** A model with a mesh per entry: its name, or [its group's, its own, its material's]. */
function model(...names) {
  const root = new Group();
  root.name = 'walls and all';   // the file's own name says nothing
  for (const n of names) {
    const [group, name, material] = Array.isArray(n) ? n : ['', n, ''];
    const g = new Group(), m = new Mesh(undefined, Object.assign(new MeshBasicMaterial(), { name: material }));
    Object.assign(g, { name: group }).add(Object.assign(m, { name }));
    root.add(g);
  }
  return markParts(root).map((o) => o.userData.part);
}

test('walls, and what is set in them, are told from the furniture by the first word of a name', () => {
  assert.deepEqual(model('walls', 'Wall.001', 'wall_window', 'door_casing', 'Window frame', 'curtain-rod', 'ceiling', 'firebox'), Array(8).fill('walls'));
  assert.deepEqual(model('walls', 'sofa', 'wardrobe_door', 'wallet', 'doormat', 'floor', ''), ['walls', ...Array(6).fill('furniture')]);
});

test('the name can be the group\'s or the material\'s', () => {
  assert.deepEqual(model(['Walls', 'mesh_1', 'paint'], ['Kitchen', 'mesh_2', 'Wall'], ['Kitchen', 'mesh_3', 'oak']), ['walls', 'walls', 'furniture']);
});

test('a model that names no walls is all of a piece, cut as walls', () => {
  assert.deepEqual(model('house', 'sofa'), ['walls', 'walls']);
  assert.deepEqual(model('walls'), ['walls']);
});
