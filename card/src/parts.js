// The model's walls and its furniture, told apart by name, as each is cut at its own height.
// The first word of a mesh's, a group's or a material's name: the walls and what is set in them or hangs over a window.
const WALL_WORDS = /^(walls?|ceilings?|doors?|doorways?|windows?|curtains?|blinds?|skirtings?|baseboards?|chimneys?|fireplaces?|firebox(es)?|mantels?)(?![a-z])/i;

/** Whether a mesh of the model is part of its walls: it, a group it is in (up to `root`) or its material says so. */
export function isWall(mesh, root) {
  for (let o = mesh; o && o !== root; o = o.parent) if (WALL_WORDS.test(o.name)) return true;
  const materials = [].concat(mesh.material);
  return materials.length > 0 && materials.every((m) => WALL_WORDS.test(m?.name ?? ''));
}

/** The meshes under root, each marked (userData.part) 'walls' or 'furniture'; a model that names no walls is all 'walls'. */
export function markParts(root) {
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const walls = new Set(meshes.filter((o) => isWall(o, root)));
  for (const o of meshes) o.userData.part = walls.size && !walls.has(o) ? 'furniture' : 'walls';
  return meshes;
}
