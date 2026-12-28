// The card in the demo, with its simulated robot: what a person would see, checked through the card's own state.
import { expect, test } from '@playwright/test';

/** Open the demo and wait for the card to have a map; collects the page's errors. */
async function open(page, query = '') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('favicon')) errors.push(m.text()); });
  // speed=0: the demo's own timer leaves the robot still; the tests move it.
  await page.goto(`/card/demo/?height=480&speed=0${query}`);
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  return errors;
}

/** Run the simulated robot for `seconds` of its time, sending each step to the card as the integration would. */
const run = (page, seconds, step = 0.5) => page.evaluate(async ([seconds, step]) => {
  const { sim, send } = window.demo;
  for (let t = 0; t < seconds; t += step) {
    sim.step(step);
    send();
    if (Math.round(t / step) % 20 === 0) await new Promise((r) => setTimeout(r, 5));
  }
}, [seconds, step]);

for (const house of ['living-room', 'flat']) {
  test(`the ${house} loads, with its rooms and no errors`, async ({ page }) => {
    const errors = await open(page, `&house=${house}`);
    const rooms = await page.evaluate(() => Object.values(window.demo.card._map.rooms).map((r) => r.name));
    expect(rooms.length).toBeGreaterThan(0);
    await expect(page.locator('dreame-vacuum-3d-card canvas')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test('the robot goes round the furniture, not through it', async ({ page }) => {
  test.setTimeout(300_000);   // 600 looks at the robot: about two minutes on a CI runner's software WebGL, sometimes more
  await open(page, '&start');
  // The living room's furniture (model metres) and how close the robot's centre may come (its radius is 0.175).
  const hits = await page.evaluate(async () => {
    const blocked = { hearth: [1.17, 0, 3.81, 0.82], sofa: [0.76, 3.64, 3.7, 4.64], table: [1.47, 2.11, 2.95, 3.11],
      bookcase: [5.41, 1.65, 5.69, 3.27], armchair: [3.59, 1.44, 4.71, 2.56] };
    const { sim, card, send } = window.demo, m = 0.1, hits = {};
    for (let i = 0; i < 150; i++) {
      sim.step(1.5);
      send();
      for (let k = 0; k < 4; k++) {   // let it glide there, looking at it on the way
        await new Promise((r) => setTimeout(r, 40));
        const p = card._scene.robot.position;
        for (const [name, [x0, z0, x1, z1]] of Object.entries(blocked)) {
          if (p.x > x0 - m && p.x < x1 + m && p.z > z0 - m && p.z < z1 + m) hits[name] = (hits[name] ?? 0) + 1;
        }
      }
    }
    return hits;
  });
  expect(hits).toEqual({});
});

test('the path sent in pieces is the path the robot drew', async ({ page }) => {
  await open(page, '&house=flat');
  await page.evaluate(() => { const { sim, send } = window.demo; sim.clean([1, 3, 2], { 1: 'both', 3: 'vacuum', 2: 'mop' }); send(); });
  await run(page, 900, 3);   // big steps: each message redraws the whole path on the card, slow on software WebGL
  const { same, strokes } = await page.evaluate(() => {
    const { sim, card } = window.demo, flat = (p) => JSON.stringify(p.map((s) => [s.mode, s.points]));
    return { same: flat(card._map.path) === flat(sim.path), strokes: sim.path.length };
  });
  expect(strokes).toBeGreaterThan(1);
  expect(same).toBe(true);
});

test('it says what the robot does: washing its mops, stuck, paused, going home', async ({ page }) => {
  await open(page, '&house=flat&lang=es');
  const card = page.locator('dreame-vacuum-3d-card');
  const chip = card.locator('.chip');
  const toggle = card.locator('[data-cmd="toggle"]');
  const look = () => page.evaluate(() => {
    const s = window.demo.card._scene;
    return { badge: s.badge.visible ? s.badge.element.textContent : null, stuck: s.stuckGroup.children.length };
  });
  await expect(chip).toContainText('En la base');
  await toggle.click();   // start: every room
  await expect(chip).toContainText('Limpiando');
  await page.evaluate(async () => {
    const { sim, send } = window.demo;
    for (let i = 0; i < 8000 && sim.robotState !== 'washing'; i++) { sim.step(0.5); send(); if (i % 50 === 0) await new Promise((r) => setTimeout(r, 5)); }
  });
  await expect(chip).toContainText('Lavando las mopas');
  expect((await look()).badge).toBe('🫧 Lavando las mopas');
  await run(page, 60);
  await page.evaluate(() => { window.demo.sim.stuck(); window.demo.send(); });
  await expect(chip).toContainText('Robot atascado');
  expect(await look()).toEqual({ badge: '⚠️ Robot atascado', stuck: 2 });
  await toggle.click();   // start again
  await expect(chip).toContainText('Limpiando');
  expect((await look()).stuck).toBe(2);   // where it got stuck stays marked
  await toggle.click();   // pause
  await expect(chip).toContainText('En pausa');
  await card.locator('[data-cmd="return_to_base"]').click();
  await expect(chip).toContainText('Volviendo a la base');
});

test('a routine cleans its rooms', async ({ page }) => {
  await open(page, '&house=flat');
  await page.locator('dreame-vacuum-3d-card .routines button', { hasText: 'After dinner' }).click();
  await expect(page.locator('dreame-vacuum-3d-card .panel .msg')).toHaveText('Cleaning After dinner');
  expect(await page.evaluate(() => window.demo.sim.active)).toEqual([2, 1]);
});

test('it lets go of WebGL when it leaves the page, and draws only while it shows', async ({ page }) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const card = window.demo.card, parent = card.parentNode;
    card.remove();
    const away = { scene: !!card._scene, canvases: card.shadowRoot.querySelectorAll('canvas').length };
    parent.append(card);
    await new Promise((r) => setTimeout(r, 300));
    const back = { scene: !!card._scene, canvases: card.shadowRoot.querySelectorAll('canvas').length };
    document.body.style.paddingTop = '4000px';
    await new Promise((r) => setTimeout(r, 400));
    const below = card._scene.running;
    document.body.style.paddingTop = '';
    await new Promise((r) => setTimeout(r, 400));
    return { away, back, below, shown: card._scene.running };
  });
  expect(result).toEqual({ away: { scene: false, canvases: 0 }, back: { scene: true, canvases: 1 }, below: false, shown: true });
});

test('a zone drawn on the floor gets cleaned', async ({ page }) => {
  await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-zone]').click();
  await expect(card.locator('.panel .msg')).toHaveText('Drag on the floor to draw a zone; draw more to clean them all');
  const box = await card.locator('canvas').boundingBox();
  const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(cx - 120, cy - 60);
  await page.mouse.down();
  await page.mouse.move(cx + 40, cy + 20, { steps: 8 });
  await page.mouse.move(cx + 120, cy + 60, { steps: 8 });
  await page.mouse.up();
  await expect(card.locator('.panel .msg')).toHaveText(/^Zone of [\d.]+ × [\d.]+ m$/);
  await card.locator('.panel .clean').click();
  await expect(card.locator('.panel .msg')).toHaveText('Cleaning the zone');
  const { state, active, lanes } = await page.evaluate(() => ({ ...window.demo.sim, lanes: window.demo.sim.route.length }));
  expect(state).toBe('cleaning');
  expect(active).toEqual([]);
  expect(lanes).toBeGreaterThan(2);
});

test('the dust and wet floor can be hidden, together or one of them', async ({ page }) => {
  await open(page, '&effects=0');
  await run(page, 20);
  const shown = () => page.evaluate(() => {
    const { layers, specks } = window.demo.card._scene.effects;
    return { dust: layers.dust.mesh.visible, glint: layers.glint.mesh.visible, wet: layers.wet.mesh.visible, specks: specks.visible };
  });
  expect(await shown()).toEqual({ dust: false, glint: false, wet: false, specks: false });
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, effects: { wet: false } }); });
  expect(await shown()).toMatchObject({ dust: true, glint: true, wet: false });
});

/** Wait for the house model to be in the scene. */
const modelLoaded = (page) => page.waitForFunction(() => window.demo.card._scene.modelGroup.children.length > 0);

test('the floor overlays sit above the rug, so they do not flicker into it as the camera turns', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await run(page, 20);
  const { rugTop, lowest } = await page.evaluate(() => {
    const s = window.demo.card._scene, floor = s.xf.floor;
    // What the model has flat on the floor (a rug, a mat): meshes no taller than 3 cm whose bottom is at the floor.
    let rugTop = floor;
    s.modelGroup.updateMatrixWorld(true);
    s.modelGroup.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (b.max.y - b.min.y < 0.03 && b.min.y < floor + 0.01) rugTop = Math.max(rugTop, b.max.y);
    });
    const ys = [];
    for (const l of Object.values(s.effects.layers)) ys.push(l.mesh.geometry.attributes.position.getY(0));
    s.overlayGroup.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); ys.push(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).min.y); } });
    return { rugTop, lowest: Math.min(...ys) };
  });
  expect(rugTop).toBeGreaterThan(0);   // the demo's living room has a rug
  expect(lowest).toBeGreaterThan(rugTop);
});

test('the path does not run ahead of the robot: it shows as the robot gets there', async ({ page }) => {
  await open(page);
  // Two frames a second, as a slow wall tablet (or a CI runner's software WebGL) draws: it must keep up all the same.
  await page.evaluate(() => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => setTimeout(() => raf(f), 500); });
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  await run(page, 10);
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; });
  await run(page, 15);   // a batch of poses arrives at once, as from the integration
  const drawn = () => page.evaluate(() => {
    const s = window.demo.card._scene;
    return { shown: s.path.geometry.drawRange.count, all: s.path.geometry.attributes.position.count, gliding: !!s.glide || s.queue.length > 0 };
  });
  const before = await drawn();
  expect(before.gliding).toBe(true);
  expect(before.shown).toBeLessThan(before.all);
  // It catches up with the batch within about two seconds, so it isn't drawn far from where the robot really is.
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; }, null, { timeout: 10_000 });
  const after = await drawn();
  expect(after.shown).toBeGreaterThanOrEqual(after.all);
});

test('the 3D, Plan and Follow buttons move the camera', async ({ page }) => {
  await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  const camera = () => page.evaluate(() => {
    const s = window.demo.card._scene, d = s.camera.position.clone().sub(s.controls.target).normalize();
    return { up: d.y, follow: s.follow, toRobot: s.controls.target.distanceTo(s.robot.position) };
  });
  await card.locator('[data-view="plan"]').click();
  await page.waitForTimeout(1200);   // the camera's 800 ms move
  expect((await camera()).up).toBeGreaterThan(0.999);
  await expect(card.locator('[data-view="plan"]')).toHaveAttribute('aria-pressed', 'true');
  await card.locator('[data-follow]').click();
  await expect(card.locator('[data-follow]')).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('[data-view="plan"]')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await camera()).toRobot).toBeLessThan(0.1);
  expect((await camera()).follow).toBe(true);
  await card.locator('[data-view="3d"]').click();
  await page.waitForTimeout(1200);
  const c = await camera();
  expect(c.follow).toBe(false);
  expect(c.up).toBeLessThan(0.95);   // tilted, not from straight above
});

test('the map comes back where the person left it, until 3D or Plan frames it again', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  const card = page.locator('dreame-vacuum-3d-card');
  const camera = () => page.evaluate(() => { const s = window.demo.card._scene; return [...s.camera.position.toArray(), ...s.controls.target.toArray()]; });
  const apart = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  await card.locator('[data-view="plan"]').click();
  await page.waitForTimeout(1200);   // the camera's 800 ms move
  // A drag across the map turns it, and + zooms in.
  const box = await page.locator('dreame-vacuum-3d-card canvas').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await card.locator('[data-zoom="in"]').click();
  const key = await page.evaluate(() => `dreame-vacuum-3d:camera:${window.demo.card._config.entity}`);
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k))?.view, key)).toBe('plan');
  await page.waitForFunction(() => !window.demo.card._scene.settling);   // the drag's glide has stopped, and it is kept
  const left = await camera();
  expect(apart(left, await page.evaluate((k) => { const k2 = JSON.parse(localStorage.getItem(k)); return [...k2.pos, ...k2.target]; }, key))).toBeLessThan(0.01);
  // A narrower card leaves it there.
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForTimeout(500);
  expect(apart(await camera(), left)).toBeLessThan(0.01);
  // Back on the page, it is there, in Plan.
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await modelLoaded(page);
  expect(apart(await camera(), left)).toBeLessThan(0.01);
  await expect(card.locator('[data-view="plan"]')).toHaveAttribute('aria-pressed', 'true');
  // 3D frames the house again, and the card forgets where it was left.
  await card.locator('[data-view="3d"]').click();
  await page.waitForTimeout(1200);
  expect(apart(await camera(), left)).toBeGreaterThan(0.5);
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

test('the slider under the views lowers the model\'s walls, and the card keeps it there', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  const slider = page.locator('dreame-vacuum-3d-card [data-height="walls"]');
  await expect(slider).toBeVisible();
  await expect(slider).toHaveValue('100');
  const cut = () => page.evaluate(() => {
    const s = window.demo.card._scene, box = s.modelBox;
    return { on: s.renderer.localClippingEnabled, top: s.cuts.walls.constant, floor: s.xf.floor, height: box.max.y - s.xf.floor };
  });
  expect((await cut()).on).toBe(false);   // whole walls: nothing cut
  await slider.fill('30');
  const low = await cut();
  expect(low.on).toBe(true);
  expect(low.top - low.floor).toBeCloseTo(low.height * 0.3, 3);
  // The robot's camera still sees whole walls, and the card's view is cut again after it.
  await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; window.demo.card._scene.drawEye(c.getContext('2d')); });
  expect((await cut()).top).toBeCloseTo(low.top, 6);
  // Back on the page: as it was left.
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await modelLoaded(page);
  await expect(slider).toHaveValue('30');
  await expect.poll(async () => (await cut()).on).toBe(true);
  // At the bottom the walls stay a little above the floor; at the top they are whole, and the card forgets it.
  await slider.fill('0');
  const lowest = await cut();
  expect(lowest.top - lowest.floor).toBeCloseTo(0.1, 3);
  await slider.fill('100');
  expect((await cut()).on).toBe(false);
  const kept = await page.evaluate(() => localStorage.getItem(`dreame-vacuum-3d:walls:${window.demo.card._config.entity}`));
  expect(kept).toBeNull();
  // The hologram is cut the same way.
  await slider.fill('50');
  await page.locator('#futuristic').click();
  await page.waitForFunction(() => window.demo.card._scene.holo);
  const holo = await page.evaluate(() => { const s = window.demo.card._scene; return [s.holo.parts.walls.uniforms.top.value, s.cuts.walls.constant]; });
  expect(holo[0]).toBeCloseTo(holo[1], 6);
  expect(holo[0]).toBeLessThan(100);
});

test('the walls and the furniture are lowered each with its slider, and each stays as it was left', async ({ page }) => {
  const errors = await open(page, '&house=flat');
  await modelLoaded(page);
  const card = page.locator('dreame-vacuum-3d-card'), walls = card.locator('[data-height="walls"]'), furniture = card.locator('[data-height="furniture"]');
  await expect(furniture).toBeVisible();
  await expect(furniture).toHaveAttribute('aria-label', 'Furniture height');
  /** How far over the floor each is cut, m. */
  const tall = () => page.evaluate(() => {
    const s = window.demo.card._scene, floor = s.xf.floor, out = {};
    s.modelGroup.traverse((o) => { if (o.isMesh && ['walls', 'furniture'].includes(o.name)) out[o.name] = o.material.clippingPlanes[0].constant - floor; });
    return out;
  });
  await walls.fill('20');
  let now = await tall();
  expect(now.walls).toBeCloseTo(0.2, 2);
  expect(now.furniture).toBeGreaterThan(100);   // whole
  await furniture.fill('50');
  now = await tall();
  expect(now.walls).toBeCloseTo(0.2, 2);
  expect(now.furniture).toBeCloseTo(0.5, 2);
  // Low walls hide no floor any more, and the furniture does as long as it stands: the best angles follow both.
  const seen = () => page.evaluate(() => { const s = window.demo.card._scene; s._look(true); return Math.min(...Object.values(s.sight.seen).flat()); });
  await furniture.fill('100');
  const some = await seen();
  await furniture.fill('0');
  expect((await tall()).furniture).toBeCloseTo(0.02, 3);   // gone
  expect(await seen()).toBeGreaterThan(some + 0.05);
  // As they were left, on the next visit; a hologram too.
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await modelLoaded(page);
  await expect(walls).toHaveValue('20');
  await expect(furniture).toHaveValue('0');
  await page.locator('#futuristic').click();
  await page.waitForFunction(() => window.demo.card._scene.holo);
  const holo = await page.evaluate(() => { const s = window.demo.card._scene, { parts } = s.holo; return [parts.walls, parts.furniture].map((p) => p.uniforms.top.value - s.xf.floor); });
  expect(holo[0]).toBeCloseTo(0.2, 2);
  expect(holo[1]).toBeCloseTo(0.02, 3);
  expect(errors).toEqual([]);
});

test('the pin saves where 3D shows the map, and the names of the rooms can be hidden', async ({ page }) => {
  const errors = await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  const pin = card.locator('[data-pin]'), names = card.locator('[data-labels]');
  const at = () => page.evaluate(() => window.demo.card._scene.cameraAt());
  const framed = await at();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await expect(pin).toHaveAttribute('aria-label', 'Show 3D like this');
  await expect(pin).toHaveAttribute('data-tip', 'Show 3D like this');
  // Turned and zoomed, then pinned: that is where 3D shows the map now.
  await page.evaluate(() => { const s = window.demo.card._scene; s.zoom(1.5); s.camera.position.x += 3; s.controls.update(); s.settling = true; });
  await expect.poll(async () => (await at()).pos[0]).not.toBeCloseTo(framed.pos[0], 1);
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(pin).toHaveAttribute('data-tip', '3D frames the whole house again');   // its tip says what a press does now
  await expect(pin).toHaveAttribute('aria-label', 'Show 3D like this');             // its name is one, on or off
  const pinned = await at();
  // Moved away: no longer there; 3D goes back to it.
  await page.evaluate(() => { const s = window.demo.card._scene; s.camera.position.z += 4; s.controls.update(); s.settling = true; });
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await card.locator('[data-view="3d"]').click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect((await at()).pos[0]).toBeCloseTo(pinned.pos[0], 2);
  // Plan still frames the whole house.
  await card.locator('[data-view="plan"]').click();
  await expect(pin).toHaveAttribute('aria-label', 'Show Plan like this');
  // The next time, as pinned: 3D included.
  await card.locator('[data-view="3d"]').click();
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect((await at()).pos[2]).toBeCloseTo(pinned.pos[2], 2);
  // Pressed there again: 3D frames the house again.
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await card.locator('[data-view="3d"]').click();
  await expect.poll(async () => (await at()).pos[1]).toBeCloseTo(framed.pos[1], 1);

  // The rooms' names: on as the config says, off with the button, and that browser remembers.
  await expect(names).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.room').first()).toBeVisible();
  await names.click();
  await expect(names).toHaveAttribute('aria-pressed', 'false');
  await expect(names).toHaveAttribute('data-tip', 'Show the rooms\' names');
  await expect(names).toHaveAttribute('aria-label', 'The rooms\' names');
  await expect(card.locator('.room').first()).toBeHidden();
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await expect(names).toHaveAttribute('aria-pressed', 'false');
  await expect(card.locator('.room').first()).toBeHidden();
  await names.click();
  await expect(card.locator('.room').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('3D and Plan stop a glide the hand left, and keep what the person chose: the turn in Plan, and pins per robot', async ({ page }) => {
  const errors = await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  const at = () => page.evaluate(() => window.demo.card._scene.cameraAt());
  const entity = await page.evaluate(() => window.demo.card._config.entity);
  const kept = (key) => page.evaluate((k) => localStorage.getItem(k), `dreame-vacuum-3d:${key}:${entity}`);
  await card.locator('[data-view="3d"]').click();
  await expect.poll(async () => !(await page.evaluate(() => window.demo.card._scene.tween))).toBe(true);
  const framed = await at();

  // A swipe let go while moving (the map glides on), then 3D at once: it ends framed, and nothing is kept.
  await page.evaluate(() => {
    const s = window.demo.card._scene;
    s.controls._sphericalDelta.theta = 0.3;
    s.controls._panOffset.set(0.5, 0, 0.5);
    s.settling = true;
  });
  await card.locator('[data-view="3d"]').click();
  await expect.poll(async () => !(await page.evaluate(() => window.demo.card._scene.tween)), { timeout: 30_000 }).toBe(true);
  await page.waitForTimeout(500);   // a glide left on would show by now
  const after = await at();
  expect(after.pos.map((n, i) => Math.abs(n - framed.pos[i])).every((d) => d < 0.01)).toBe(true);
  expect(Math.abs(after.az - framed.az)).toBeLessThan(0.001);
  expect(await kept('camera')).toBeNull();

  // Plan turned by hand: the pin keeps that turn, lit only there; Plan comes back to it, and so does the next visit.
  await card.locator('[data-view="plan"]').click();
  await expect.poll(async () => !(await page.evaluate(() => window.demo.card._scene.tween))).toBe(true);
  await page.evaluate(() => {
    const s = window.demo.card._scene, here = s.cameraAt();
    s.putCamera({ ...here, az: 1.1 });   // as a two-finger turn leaves it
  });
  const pin = card.locator('[data-pin]');
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect(JSON.parse(await kept('homes')).plan.az).toBeCloseTo(1.1, 3);
  await page.evaluate(() => {
    const s = window.demo.card._scene;
    s.putCamera({ ...s.cameraAt(), az: 1.9 });
    s.onCamera(s.cameraAt());
  });
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await card.locator('[data-view="plan"]').click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect((await at()).az).toBeCloseTo(1.1, 3);
  await page.reload();
  await page.waitForFunction(() => window.demo?.card?._map?.rooms && window.demo.card._scene?.robot.visible);
  await card.locator('[data-view="plan"]').click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect((await at()).az).toBeCloseTo(1.1, 3);
  await pin.click();   // there: Plan frames the house again
  expect(await kept('homes')).toBeNull();

  // The pin pressed while 3D still glides there: where the glide ends, not half-way.
  await card.locator('[data-view="3d"]').click();
  await pin.click();
  const home = JSON.parse(await kept('homes'))['3d'];
  expect(home.pos.map((n, i) => Math.abs(n - framed.pos[i])).every((d) => d < 0.01)).toBe(true);
  await expect(pin).toHaveAttribute('aria-pressed', 'true');

  // Another robot in the card: what this browser keeps for that one (here, nothing), not this one's.
  await page.evaluate(() => { const s = window.demo.card._scene; s.setHeight('walls', 0.3); s.setHeight('furniture', 0.6); });
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, entity: 'vacuum.another' }); });
  const other = await page.evaluate(() => {
    const s = window.demo.card._scene;
    return { heights: s.shares, homes: Object.keys(s.homes), slider: window.demo.card._els.walls.value };
  });
  expect(other).toEqual({ heights: { walls: 1, furniture: 1 }, homes: [], slider: '100' });
  expect(errors).toEqual([]);
});

test('without a model there are no height sliders', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined }); });
  await expect(page.locator('dreame-vacuum-3d-card .heights')).toBeHidden();
});

test('the futuristic style draws the house as a hologram', async ({ page }) => {
  const errors = await open(page, '&style=futuristic');
  await modelLoaded(page);
  const holo = await page.evaluate(() => {
    const s = window.demo.card._scene, kinds = new Set();
    s.modelGroup.traverse((o) => { if (o.material) kinds.add(o.material.type); });
    return { holo: !!s.holo, kinds: [...kinds] };
  });
  expect(holo).toEqual({ holo: true, kinds: ['ShaderMaterial'] });
  // No scan wave sweeps across it any more: only its colours, its opacity and where the sliders cut it.
  expect(await page.evaluate(() => Object.keys(window.demo.card._scene.holo.parts.walls.uniforms).sort())).toEqual(['base', 'color', 'opacity', 'top']);
  expect(errors).toEqual([]);
});

test('the cleaning settings change the robot\'s, and a room cleans with them', async ({ page }) => {
  await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  const mode = card.locator('.opts [data-key="cleaning_mode"]');
  await expect(mode.locator('[aria-checked="true"]')).toHaveText('Vacuum and mop');
  await mode.locator('[data-option="mopping"]').click();
  await expect(mode.locator('[aria-checked="true"]')).toHaveText('Mop');
  // Mopping only: suction doesn't apply.
  await expect(card.locator('.opts [data-key="suction_level"] button').first()).toBeDisabled();
  await card.locator('.opts [data-key="water_volume"] [data-option="high"]').click();
  expect(await page.evaluate(() => ({ ...window.demo.settings }))).toMatchObject({ cleaning_mode: 'mopping', water_volume: 'high' });
  // A room's offer says what it will clean with, and cleans with it.
  await page.evaluate(() => window.demo.card._pick(1));
  await expect(card.locator('.panel .tune')).toHaveText('Mop · High');
  await card.locator('.panel .clean').click();
  await run(page, 20);
  expect(await page.evaluate(() => [...new Set(window.demo.sim.path.map((s) => s.mode))])).toEqual(['mop']);
});

test('the cleaning settings while it cleans: the mode waits, the suction changes', async ({ page }) => {
  await open(page, '&lang=es');
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await expect(card.locator('.opts [data-key="cleaning_mode"] [data-option="mopping"]')).toHaveText('Fregar');
  await expect(card.locator('.opts [data-key="cleaning_mode"] button').first()).toBeDisabled();
  await expect(card.locator('.opts .note')).toHaveText('El modo cambia en la próxima limpieza');
  const strong = card.locator('.opts [data-key="suction_level"] [data-option="strong"]');
  await strong.click();
  await expect(strong).toHaveAttribute('aria-checked', 'true');
  await expect(strong).toHaveText('Fuerte');
});

test('the cleaning settings: no mopping without the pads, and none at all with controls: false', async ({ page }) => {
  await open(page, '&mop=0');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await expect(card.locator('.opts [data-option="mopping"]')).toBeDisabled();
  await expect(card.locator('.opts [data-option="mopping"]')).toHaveAttribute('title', 'Fit the mop pads to mop');
  await expect(card.locator('.opts [data-option="sweeping"]')).toBeEnabled();
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, controls: false }); card.hass = card._hass; });
  await expect(card.locator('[data-settings]')).toBeHidden();
});

test('the cleaning settings: passes go with the task, arrow keys move along a row, and a zone shows them too', async ({ page }) => {
  await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await card.locator('.opts [data-key="repeats"] [data-option="2"]').click();
  // Arrow keys: from Standard to Strong, which is the robot's setting only once Enter picks it.
  const sent = await page.evaluate(() => window.demo.calls.length);
  await card.locator('.opts [data-key="suction_level"] [data-option="standard"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(card.locator('.opts [data-key="suction_level"] [data-option="strong"]')).toBeFocused();
  await expect(card.locator('.opts [data-key="suction_level"] [aria-checked="true"]')).toHaveText('Standard');
  expect(await page.evaluate(() => window.demo.calls.length)).toBe(sent);
  await page.keyboard.press('Enter');
  await expect(card.locator('.opts [data-key="suction_level"] [aria-checked="true"]')).toHaveText('Strong');
  await expect(card.locator('.opts [data-key="suction_level"] [data-option="strong"]')).toBeFocused();
  // A zone's offer says what it will clean with.
  await card.locator('[data-zone]').click();
  const box = await card.locator('canvas').boundingBox();
  const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(cx - 100, cy - 50);
  await page.mouse.down();
  await page.mouse.move(cx + 100, cy + 50, { steps: 8 });
  await page.mouse.up();
  await expect(card.locator('.panel .tune')).toHaveText('Vacuum and mop · Strong · Medium · ×2');
  await card.locator('.panel .clean').click();
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call).toMatchObject({ service: 'vacuum_clean_zone', data: { repeats: 2 } });
});

test('the dock: empty the bin, wash or dry the mop, and stop while it washes or dries', async ({ page }) => {
  await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-station]').click();
  await expect(card.locator('[data-station]')).toHaveAttribute('aria-pressed', 'true');
  const actions = card.locator('.panel .list button');
  await expect(actions).toHaveText(['🗑️ Empty the dust bin', '🫧 Wash the mop', '💨 Dry the mop']);
  await actions.nth(2).click();
  expect(await page.evaluate(() => window.demo.calls.at(-1))).toMatchObject({
    domain: 'button', service: 'press', target: { entity_id: 'button.demo_dry_mop' },
  });
  await expect(card.locator('.panel .msg')).toHaveText('Dry the mop: sent to the dock');
  // While the dock dries the mop, its stop takes the place of its start.
  await page.evaluate(() => {
    const card = window.demo.card, hass = card._hass;
    card.hass = { ...hass, states: { ...hass.states, 'sensor.demo_state': { ...hass.states['sensor.demo_state'], state: 'drying' } } };
  });
  await expect(actions).toHaveText(['🗑️ Empty the dust bin', '🫧 Wash the mop', '💨 Stop drying the mop']);
  // And while it washes, washing's stop.
  await page.evaluate(() => {
    const card = window.demo.card, hass = card._hass;
    card.hass = { ...hass, states: { ...hass.states, 'sensor.demo_state': { ...hass.states['sensor.demo_state'], state: 'washing' } } };
  });
  await expect(actions).toHaveText(['🗑️ Empty the dust bin', '🫧 Stop washing the mop', '💨 Dry the mop']);
  await actions.nth(1).click();
  expect(await page.evaluate(() => window.demo.calls.at(-1).target)).toEqual({ entity_id: 'button.demo_stop_washing' });
  await card.locator('[data-station]').click();
  await expect(card.locator('.panel')).toBeHidden();
  // controls: false hides it, as the settings.
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, controls: false }); card.hass = card._hass; });
  await expect(card.locator('[data-station]')).toBeHidden();
});

test('the dock: a wash that does not start says so, in the user\'s language', async ({ page }) => {
  await open(page, '&lang=es');
  const card = page.locator('dreame-vacuum-3d-card'), msg = card.locator('.panel .msg');
  await page.evaluate(() => {
    const { card } = window.demo, hass = card._hass;
    card.hass = {
      ...hass,
      callService: () => new Promise((_, no) => { window.refuse = no; }),
      loadBackendTranslation: async (kind, domain) => (key) => (key === `component.${domain}.${kind}.wash_not_started.message` ? 'La base no ha empezado' : ''),
    };
  });
  await card.locator('[data-station]').click();
  const wash = card.locator('.panel .list button').nth(1);
  /** The robot refuses the wash with this error, and the panel says why. */
  const refused = async (error, text) => {
    await wash.click();
    await expect(msg).toHaveText('Lavar la mopa…');
    await expect(msg).toHaveAttribute('data-error', 'false');
    await expect(wash).toBeDisabled();
    await page.evaluate((e) => window.refuse(e), error);
    await expect(msg).toHaveText(`El robot no lo aceptó: ${text}`);
    await expect(msg).toHaveAttribute('data-error', 'true');
    await expect(wash).toBeEnabled();
  };
  const error = { message: 'The dock did not start', translation_domain: 'dreame_vacuum_3d', translation_key: 'wash_not_started' };
  await refused(error, 'La base no ha empezado');
  // A text Home Assistant has no translation of, or can't get, stays as it sent it.
  await refused({ ...error, translation_key: 'other' }, 'The dock did not start');
  await page.evaluate(() => { const { card } = window.demo; card.hass = { ...card._hass, loadBackendTranslation: undefined }; });
  await refused(error, 'The dock did not start');
});

test('several rooms: each tap adds a room or takes it off, and they clean in that order in one task', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  const ids = await page.evaluate(() => Object.keys(window.demo.card._map.rooms).slice(0, 3));
  const names = await page.evaluate((ids) => ids.map((r) => window.demo.card._map.rooms[r].name), ids);
  for (const id of ids) await page.evaluate((id) => window.demo.card._pick(id), id);
  await expect(card.locator('.panel .clean')).toHaveText('Clean 3 rooms');
  await expect(card.locator('.panel .msg')).toHaveText(`In this order: ${names.join(' → ')}`);
  expect(await page.evaluate(() => window.demo.card._scene.selected)).toEqual(ids);
  // A second tap on a room takes it off.
  await page.evaluate((id) => window.demo.card._pick(id), ids[1]);
  await expect(card.locator('.panel .clean')).toHaveText('Clean 2 rooms');
  await page.evaluate((id) => window.demo.card._pick(id), ids[1]);   // and back, now last
  await card.locator('.panel .clean').click();
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call).toMatchObject({ service: 'vacuum_clean_segment', data: { segments: [ids[0], ids[2], ids[1]].map(Number) } });
  // A tap off the rooms clears them.
  await page.evaluate(() => window.demo.card._pick(null));
  expect(await page.evaluate(() => window.demo.card._scene.selected)).toEqual([]);
});

test('several zones: each drag adds one, undo takes the last off, and they clean in one task', async ({ page }) => {
  await open(page, '&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-zone]').click();
  const box = await card.locator('canvas').boundingBox();
  const drag = async (dx, dy) => {
    const cx = box.x + box.width / 2 + dx, cy = box.y + box.height / 2 + dy;
    await page.mouse.move(cx - 40, cy - 30);
    await page.mouse.down();
    await page.mouse.move(cx + 40, cy + 30, { steps: 6 });
    await page.mouse.up();
  };
  await drag(-120, 0);
  await expect(card.locator('.panel .clean')).toHaveText('Clean the zone');
  await expect(card.locator('.panel .undo')).toBeVisible();
  await drag(0, 0);
  await drag(120, 0);
  await expect(card.locator('.panel .clean')).toHaveText('Clean 3 zones');
  await expect(card.locator('.panel .msg')).toContainText('3 zones:');
  expect(await page.evaluate(() => window.demo.card._scene.zones.length)).toBe(3);
  await card.locator('.panel .undo').click();
  await expect(card.locator('.panel .clean')).toHaveText('Clean 2 zones');
  expect(await page.evaluate(() => window.demo.card._scene.zones.length)).toBe(2);
  await card.locator('.panel .clean').click();
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call.service).toBe('vacuum_clean_zone');
  expect(call.data.zone).toHaveLength(2);
  // Undo down to none: back to drawing, nothing to clean.
  await page.evaluate(() => window.demo.card._pick(null));
  expect(await page.evaluate(() => window.demo.card._scene.zones)).toEqual([]);
});

test('"controls" must be true or false', async ({ page }) => {
  await open(page);
  const message = await page.evaluate(() => {
    try { window.demo.card.setConfig({ ...window.demo.card._config, controls: 'no' }); return null; } catch (e) { return e.message; }
  });
  expect(message).toBe('"controls" must be true or false');
});

test('past cleanings: replay one, and show the coverage of the last ones', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-history]').click();
  const items = card.locator('.panel .list button');
  await expect(items).toHaveCount(3);
  await expect(card.locator('.panel .clean')).toBeHidden();
  await expect(items.first()).toContainText('min');
  await items.first().click();
  await expect(card.locator('.panel .msg')).toContainText('Replaying');
  await page.waitForFunction(() => window.demo.card._scene.map.path.flatMap((s) => s.points).length > 50);
  expect(await page.evaluate(() => window.demo.sim.path.length)).toBe(0);   // the live robot hasn't moved
  await card.locator('.panel .cancel').click();   // Live
  expect(await page.evaluate(() => [window.demo.card._replaying, window.demo.card._scene.map.path.length])).toEqual([null, 0]);

  await card.locator('[data-history]').click();
  await card.locator('.panel .coverage').click();
  await expect(card.locator('.panel .coverage')).toHaveAttribute('aria-pressed', 'true');
  const coverage = await page.evaluate(() => {
    const fx = window.demo.card._scene.effects;
    return { paths: fx.coverage.length, shown: fx.layers.coverage.mesh.visible };
  });
  expect(coverage).toEqual({ paths: 3, shown: true });
});

/** Start cleaning every room, let the robot drawn catch up, then send a batch of poses at once so it lags behind. */
async function lagging(page) {
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  await run(page, 10);
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; });
  await run(page, 15);
}

/** Move the model's dock and turn it a quarter turn, as calibrating it again does. */
const recalibrate = (page) => page.evaluate(() => {
  const s = window.demo.card._scene, { position: [x, y, z], heading } = s.model.dock;
  s.setModel({ ...s.model, dock: { position: [x + 0.5, y, z - 0.3], heading: heading + 90 } });
});

test('the floor effects move with the model when its dock is calibrated again', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await run(page, 20);
  await recalibrate(page);
  const off = await page.evaluate(() => {
    const s = window.demo.card._scene, g = s.map.grid, [X, Z] = s.xf.point(g.left, g.top);
    return Object.values(s.effects.layers).map((l) => {
      const p = l.mesh.geometry.attributes.position;
      return Math.hypot(p.getX(0) - X, p.getZ(0) - Z);
    });
  });
  expect(Math.max(...off)).toBeLessThan(1e-6);
});

test('the stuck mark is where the robot really is, and moves with the model', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await lagging(page);
  const offset = () => page.evaluate(() => {
    const s = window.demo.card._scene, [X, Z] = s.xf.point(...s.map.robot), ring = s.stuckGroup.children[0].position;
    return { lag: s.queue.length, off: Math.hypot(ring.x - X, ring.z - Z) };
  });
  await page.evaluate(() => window.demo.card._scene.markStuck('Stuck'));
  const marked = await offset();
  expect(marked.lag).toBeGreaterThan(0);   // the robot drawn is still behind
  expect(marked.off).toBeLessThan(1e-6);
  await recalibrate(page);
  expect((await offset()).off).toBeLessThan(1e-6);
});

test('the path shown only grows while the robot catches up with a batch', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  await run(page, 10);
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; });
  const { shown, trails, overflowed } = await page.evaluate(async () => {
    const { sim, send, card } = window.demo, s = card._scene, shown = [], trails = new Set();
    const look = () => { shown.push(s.shownPoints); trails.add(s.effects.trail); };
    look();
    for (let i = 0; i < 30; i++) { sim.step(0.5); send(); look(); }   // a batch of poses at once, as from the integration
    const overflowed = s.queue.length >= 8;
    while (s.glide || s.queue.length) { await new Promise((r) => setTimeout(r, 20)); look(); }
    return { shown, trails: trails.size, overflowed };
  });
  expect(overflowed).toBe(true);   // more poses came than it queues: it catches up through the skipped ones
  expect(shown).toEqual([...shown].sort((a, b) => a - b));
  expect(trails).toBe(1);   // the floor effects' trail only grew, it didn't start over
});

test('a new cleaning shows at once, not after the last one\'s poses', async ({ page }) => {
  await open(page);
  await lagging(page);
  const after = await page.evaluate(() => {
    const { sim, send, card } = window.demo, s = card._scene;
    sim.clean([Number(Object.keys(card._map.rooms)[0])]);
    send();
    for (let i = 0; i < 2; i++) { sim.step(0.5); send(); }
    return { queued: s.queue.length, ahead: s._pathAhead(), points: s.map.path.flatMap((st) => st.points).length };
  });
  expect(after.queued).toBeLessThanOrEqual(3);   // only the new cleaning's poses
  expect(after.ahead).toBeLessThanOrEqual(after.points);
});

test('a wet floor that is only drying is drawn about once a second, not every frame', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  await run(page, 20);
  // Home, so the demo stops sending poses (each one draws the scene).
  await page.evaluate(() => { const { sim, send } = window.demo; sim.goHome(); while (sim.state !== 'docked') { sim.step(0.5); send(); } });
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; });
  // The dust fades out and the camera settles.
  await page.waitForFunction(() => window.demo.card._scene.effects.layers.dust.mesh.material.opacity < 0.006);
  await page.waitForFunction(() => window.demo.card._scene.sight.done);   // and the rooms' best angles are looked for, once
  await page.waitForTimeout(500);
  const { renders, wet } = await page.evaluate(async () => {
    const s = window.demo.card._scene, render = s.renderer.render.bind(s.renderer);
    let renders = 0;
    s.renderer.render = (...a) => { renders++; return render(...a); };
    await new Promise((r) => setTimeout(r, 3000));
    s.renderer.render = render;
    const now = performance.now();
    return { renders, wet: s.effects.trail.pieces.some((p) => p.mode !== 'vacuum' && now - p.t < s.effects.dryMs) };
  });
  expect(wet).toBe(true);
  expect(renders).toBeLessThanOrEqual(6);   // 3 s: about once a second, with room for a slow runner (every frame: well over 100)
});

test('the scene comes back after the WebGL context is lost and restored', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(1500);   // nothing moves: the scene draws only when something changes
  const after = await page.evaluate(async () => {
    const s = window.demo.card._scene, gl = s.renderer.getContext(), render = s.renderer.render.bind(s.renderer), env = s.effects.env;
    // What each drawing leaves on the canvas: how many pixels show something.
    const drawn = [];
    s.renderer.render = (...a) => {
      render(...a);
      const px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let n = 0;
      for (let i = 3; i < px.length; i += 4) if (px[i]) n++;
      drawn.push(n);
    };
    const ext = gl.getExtension('WEBGL_lose_context');
    ext.loseContext();
    await new Promise((r) => setTimeout(r, 300));
    drawn.length = 0;
    ext.restoreContext();
    await new Promise((r) => setTimeout(r, 1000));
    s.renderer.render = render;
    return { drawn: drawn.at(-1) ?? 0, env: s.effects.env !== env };
  });
  expect(after.drawn).toBeGreaterThan(1000);
  expect(after.env).toBe(true);   // the wet floor's reflections are made again: a lost context loses what was drawn into them
});

test('the camera frames the house again when the card resizes', async ({ page }) => {
  await open(page);
  const camera = () => page.evaluate(() => window.demo.card._scene.camera.position.toArray());
  const before = await camera();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.waitForTimeout(500);
  const after = await camera();
  const fitted = await page.evaluate(() => { const s = window.demo.card._scene; s.setView(s.view, true); return s.camera.position.toArray(); });
  expect(Math.hypot(...fitted.map((v, i) => v - before[i]))).toBeGreaterThan(0.1);   // the narrower card needs another fit
  expect(Math.hypot(...fitted.map((v, i) => v - after[i]))).toBeLessThan(1e-6);
});

/** The size of the window, and whether the card covers all of it: at the four corners and in the middle, what shows is the card. */
const covers = (page) => page.evaluate(() => {
  const w = window.innerWidth, h = window.innerHeight;
  return [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3], [w / 2, h / 2]]
    .every(([x, y]) => document.elementFromPoint(x, y) === window.demo.card);
});

test('full screen: the card over the whole page with all its buttons, and back in its place', async ({ page }) => {
  const errors = await open(page, '&camera');
  const card = page.locator('dreame-vacuum-3d-card'), full = card.locator('[data-full-screen]');
  const note = page.locator('p.note'), canvas = card.locator('.viewport > canvas');
  const before = { card: await card.boundingBox(), note: await note.boundingBox(), canvas: await canvas.boundingBox() };
  await expect(full).toHaveAttribute('aria-label', 'Full screen');
  expect(await covers(page)).toBe(false);

  await full.click();
  await expect(full).toHaveAttribute('aria-label', 'Leave full screen');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true);
  await expect.poll(() => covers(page)).toBe(true);
  const size = await page.evaluate(() => [window.innerWidth, window.innerHeight]);
  await expect.poll(async () => (await canvas.boundingBox()).width).toBe(size[0]);
  // The map has all the height but the header's and the routines'.
  const rest = (await card.locator('.head').boundingBox()).height + (await card.locator('.routines').boundingBox()).height;
  expect(Math.abs((await canvas.boundingBox()).height - (size[1] - rest))).toBeLessThanOrEqual(2);
  // Everything works from there: the drawer opens under the map.
  await card.locator('[data-settings]').click();
  await card.locator('.panel').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const [view, panel] = [await card.locator('.viewport').boundingBox(), await card.locator('.panel').boundingBox()];
  expect(panel.y).toBeGreaterThanOrEqual(view.y + view.height - 1);
  expect(panel.y + panel.height).toBeLessThanOrEqual(size[1] + 1);
  await card.locator('.panel .cancel').click();
  // As solid as the card, in the theme's colour.
  const colour = await page.evaluate(() => {
    document.documentElement.style.setProperty('--card-background-color', 'rgb(28, 28, 28)');
    return getComputedStyle(window.demo.card.shadowRoot.querySelector('ha-card')).backgroundColor;
  });
  expect(colour).toBe('rgb(28, 28, 28)');
  // Its place on the dashboard stays, so nothing there moves.
  expect(await page.evaluate(() => window.demo.card.offsetHeight)).toBe(Math.round(before.card.height));

  await full.click();
  await expect(full).toHaveAttribute('aria-label', 'Full screen');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBe(null);
  await expect.poll(async () => ({ card: await card.boundingBox(), note: await note.boundingBox(), canvas: await canvas.boundingBox() })).toEqual(before);
  expect(await page.evaluate(() => window.demo.card.style.minHeight)).toBe('');

  // The browser's own way out (its Esc, or a phone's back) puts the card back too.
  await full.click();
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement && window.demo.card._full?.page)).toBe(true);
  await page.evaluate(() => document.exitFullscreen());
  await expect(full).toHaveAttribute('aria-label', 'Full screen');
  await expect.poll(async () => canvas.boundingBox()).toEqual(before.canvas);
  expect(errors).toEqual([]);
});

test('full screen where the browser has none for a page (an iPhone): the card fills the window, Esc closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), full = card.locator('[data-full-screen]');
  // A dashboard around it with a bar on top and a transform, which a fixed box alone wouldn't get out of.
  await page.evaluate(() => {
    document.documentElement.requestFullscreen = undefined;
    document.querySelector('#cards').style.transform = 'translateX(0)';
    document.querySelector('header').style.cssText += 'position: sticky; top: 0; z-index: 99;';
  });
  await full.click();
  expect(await covers(page)).toBe(true);
  expect(await page.evaluate(() => document.fullscreenElement)).toBe(null);
  // One finger turns the map and the wheel zooms: there is no page to scroll.
  const hands = () => page.evaluate(() => {
    const { controls, renderer, _onWheel } = window.demo.card._scene;
    _onWheel({ ctrlKey: false, metaKey: false });
    return [renderer.domElement.style.touchAction, window.demo.card._scene.fingers.on.one(), controls.enableZoom];
  });
  expect(await hands()).toEqual(['none', true, true]);
  // Lying down, with the drawer open, the map keeps a low card's height.
  await page.setViewportSize({ width: 844, height: 390 });
  await card.locator('[data-settings]').click();
  await card.locator('.panel').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const view = await card.locator('.viewport').boundingBox(), walls = await card.locator('.heights').boundingBox();
  expect(view.height).toBeGreaterThanOrEqual(200);
  expect(walls.y + walls.height).toBeLessThanOrEqual(view.y + view.height);
  const panel = await card.locator('.panel').boundingBox();
  expect(panel.y + panel.height).toBeLessThanOrEqual(391);
  const three = card.locator('.opts [data-key="repeats"] [data-option="3"]');
  await three.click();   // scrolled to, inside the drawer
  await expect(three).toHaveAttribute('aria-checked', 'true');

  await page.keyboard.press('Escape');   // the drawer first
  await expect(card.locator('.panel')).toBeHidden();
  await expect(full).toHaveAttribute('aria-label', 'Leave full screen');
  await page.keyboard.press('Escape');
  await expect(full).toHaveAttribute('aria-label', 'Full screen');
  expect(await covers(page)).toBe(false);
  expect(await hands()).toEqual(['pan-y', false, false]);
  expect(errors).toEqual([]);
});

test('full screen keeps the place the person chose, seeing as much across, and the pin', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '&house=flat');
  await page.evaluate(() => { document.documentElement.requestFullscreen = undefined; });
  const card = page.locator('dreame-vacuum-3d-card'), full = card.locator('[data-full-screen]'), pin = card.locator('[data-pin]');
  await page.evaluate(() => window.demo.card._scene.zoom(1.2));
  await expect.poll(() => page.evaluate(() => !!window.demo.card._scene.kept)).toBe(true);
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  // How much the camera sees to each side, a metre away.
  const see = () => page.evaluate(() => {
    const { camera } = window.demo.card._scene;
    return { at: window.demo.card._scene.cameraAt(), across: (Math.tan((camera.fov / 2) * Math.PI / 180) * camera.aspect) / camera.zoom };
  });
  const before = await see();
  await full.click();
  await expect.poll(() => page.evaluate(() => window.demo.card._scene.camera.aspect)).toBeLessThan(0.6);
  const during = await see();
  expect(during.at).toEqual(before.at);
  expect(during.across).toBeCloseTo(before.across, 5);
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await full.click();
  await expect.poll(see).toEqual(before);
  // A house framed whole is framed for the screen: no wider than it needs.
  await pin.click();
  await card.locator('[data-view="3d"]').click();
  await full.click();
  expect(await page.evaluate(() => { const s = window.demo.card._scene; return [s.camera.zoom, s.kept]; })).toEqual([1, null]);
});

test('full screen holds while the dashboard moves the card, and ends when the card leaves the page', async ({ page }) => {
  const errors = await open(page);
  const full = page.locator('dreame-vacuum-3d-card [data-full-screen]');
  await full.click();
  await expect.poll(() => page.evaluate(() => window.demo.card._full?.page)).toBe(true);
  await page.evaluate(() => { const { card } = window.demo; card.remove(); document.querySelector('#cards').append(card); });
  expect(await covers(page)).toBe(true);
  await page.waitForTimeout(1200);
  expect(await covers(page)).toBe(true);
  expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.demo.card._scene?.cardAspect > 1)).toBe(true);
  await page.evaluate(() => window.demo.card.remove());
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBe(null);
  await page.evaluate(() => document.querySelector('#cards').append(window.demo.card));
  await expect(full).toHaveAttribute('aria-label', 'Full screen');
  expect(await covers(page)).toBe(false);
  expect(errors).toEqual([]);
});

test.describe('fingers', () => {
  test.use({ hasTouch: true, viewport: { width: 800, height: 600 } });

  /** Real touches: each of `steps` is where the fingers are ([x, y] from the map's middle), then they lift. */
  async function touch(page, steps) {
    const box = await page.locator('dreame-vacuum-3d-card .viewport > canvas').boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const at = (points) => points.map(([x, y], id) => ({ id, x: Math.round(box.x + box.width / 2 + x), y: Math.round(box.y + box.height / 2 + y) }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(steps[0]) });
    for (const points of steps.slice(1)) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(points) });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // the card takes it once a frame
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => !window.demo.card._scene.settling && !window.demo.card._scene.handling);
  }
  /** Fingers going from `from` to `to` in some steps. */
  const path = (from, to, n = 5) => Array.from({ length: n + 1 }, (_, i) => from.map((p, k) => p.map((v, j) => v + ((to[k][j] - v) * i) / n)));
  /** The floor under a point from the map's middle, and how the camera looks at the house. */
  const floor = (page, [x, y]) => page.evaluate(([x, y]) => {
    const s = window.demo.card._scene, r = s.renderer.domElement.getBoundingClientRect();
    return s._groundAt([Math.round(r.left + r.width / 2 + x), Math.round(r.top + r.height / 2 + y)]).toArray();
  }, [x, y]);
  const camera = (page) => page.evaluate(() => {
    const s = window.demo.card._scene, off = s.camera.position.clone().sub(s.controls.target), d = off.length();
    return { d, az: Math.atan2(off.x, off.z), up: off.y / d, target: s.controls.target.toArray(), picked: s.selected.length };
  });
  const apart = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

  test('full screen the map sticks to the fingers: one moves it, two pinch and turn it, two side by side tilt it', async ({ page }) => {
    const errors = await open(page, '&house=flat');
    await page.locator('dreame-vacuum-3d-card [data-full-screen]').tap();
    await expect.poll(() => page.evaluate(() => window.demo.card._scene.cardAspect > 0)).toBe(true);
    const start = await camera(page);

    // One finger: what was under it goes with it, and the house keeps its size and its turn.
    let steps = path([[0, 0]], [[90, 60]]);
    let held = await floor(page, steps[1][0]);   // from where it is more than a tap
    await touch(page, steps);
    expect(apart(await floor(page, [90, 60]), held)).toBeLessThan(0.05);
    let now = await camera(page);
    expect(now.d).toBeCloseTo(start.d, 3);
    expect(now.az).toBeCloseTo(start.az, 3);

    // Pinched open round a point off the middle: that point stays under the fingers, nearer.
    steps = path([[80, 40], [160, 40]], [[40, 40], [200, 40]]);
    held = await floor(page, [120, 40]);
    await touch(page, steps);
    expect(apart(await floor(page, [120, 40]), held)).toBeLessThan(0.08);
    expect((await camera(page)).d).toBeLessThan(now.d * 0.8);

    // Turned: the floor goes round with them, the way they go.
    now = await camera(page);
    const ring = (deg, r = 100) => [[-r, 0], [r, 0]].map(([x]) => [x * Math.cos((deg * Math.PI) / 180), x * Math.sin((deg * Math.PI) / 180)]);
    const ends = await floor(page, ring(15)[1]);
    await touch(page, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45].map((deg) => ring(deg)));
    expect((await camera(page)).az - now.az).toBeCloseTo((30 * Math.PI) / 180, 0);
    expect(apart(await floor(page, ring(45)[1]), ends)).toBeLessThan(0.35 * now.d);

    // Side by side, up: seen from lower; across: turned. The house stays where it is.
    now = await camera(page);
    await touch(page, path([[-40, 60], [40, 60]], [[-40, -20], [40, -20]]));
    let after = await camera(page);
    expect(after.up).toBeLessThan(now.up - 0.05);
    expect(apart(after.target, now.target)).toBeLessThan(0.01);
    now = after;
    await touch(page, path([[-90, 0], [-10, 0]], [[10, 0], [90, 0]]));
    after = await camera(page);
    expect(Math.abs(after.az - now.az)).toBeGreaterThan(0.2);
    expect(after.d).toBeCloseTo(now.d, 3);

    // None of it was a tap, and where they left it is kept.
    expect(after.picked).toBe(0);
    expect(await page.evaluate(() => { const s = window.demo.card._scene; return s.isAt(s.kept); })).toBe(true);
    // However far they fling it, some of the house stays in the middle.
    for (let i = 0; i < 3; i++) await touch(page, path([[-300, 0]], [[300, 0]], 2));
    expect(await page.evaluate(() => { const s = window.demo.card._scene; return s._bounds().expandByScalar(1.1).containsPoint(s.controls.target); })).toBe(true);
    expect(errors).toEqual([]);
  });

  test('on the card one finger is the page\'s and two move the map; a tap still picks a room', async ({ page }) => {
    await open(page, '&house=flat');
    const start = await camera(page);
    await touch(page, path([[0, 0]], [[90, 0]]));
    expect(await camera(page)).toEqual(start);
    const held = await floor(page, [0, 0]);
    await touch(page, path([[-40, 0], [40, 0]], [[20, 40], [100, 40]]));
    const now = await camera(page);
    expect(apart(now.target, start.target)).toBeGreaterThan(0.3);
    expect(now.az).toBeCloseTo(start.az, 2);
    expect(now.up).toBeCloseTo(start.up, 2);
    expect(apart(await floor(page, [60, 40]), held)).toBeLessThan(0.6);
    expect(now.picked).toBe(0);
    // Drawing a zone, two fingers move the map and draw nothing; one draws.
    const card = page.locator('dreame-vacuum-3d-card');
    await card.locator('[data-zone]').tap();
    await touch(page, path([[-40, 0], [40, 0]], [[-60, 0], [60, 0]]));
    expect(await page.evaluate(() => window.demo.card._zones?.length ?? 0)).toBe(0);
    await touch(page, path([[-60, -40]], [[60, 40]]));
    expect(await page.evaluate(() => window.demo.card._zones.length)).toBe(1);
    await card.locator('[data-zone]').tap();
    await card.locator('.room').first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      window.at = [r.x + r.width / 2, r.y + r.height / 2];
    });
    const [x, y] = await page.evaluate(() => window.at);
    await page.touchscreen.tap(x, y);
    await expect.poll(async () => (await camera(page)).picked).toBe(1);
  });
});

/** How the camera looks at the house: turned, how high, how far, and where. */
const looks = (page) => page.evaluate(() => {
  const s = window.demo.card._scene, off = s.camera.position.clone().sub(s.controls.target), d = off.length();
  return { az: Math.atan2(off.x, off.z), el: Math.asin(off.y / d), d, target: s.controls.target.toArray(), follow: s.follow, done: s.sight.done };
});

test('what each angle sees of a room\'s floor is what the furniture and walls leave in sight', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await expect.poll(async () => (await looks(page)).done, { timeout: 60_000 }).toBe(true);   // looked for on its own
  const { agree, total, best, mean } = await page.evaluate(async () => {
    const s = window.demo.card._scene, rc = s.raycaster, V = s.camera.position.constructor;
    const [id, points] = Object.entries(s.sight.points)[0], seen = s.sight.seen[id];
    // The same, one straight line at a time: from the robot's top towards the camera, past what faces it.
    const some = points.filter((_, i) => i % 6 === 0), share = [];
    for (let k = 0; k < 8; k++) {
      const az = (k * Math.PI) / 4, el = (50 * Math.PI) / 180, to = new V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
      let n = 0;
      for (const [x, z] of some) {
        const p = new V(x, s.xf.floor + 0.09, z), from = p.clone().addScaledVector(to, 12);
        rc.set(from, to.clone().negate());
        rc.far = 11.92;
        if (!rc.intersectObject(s.modelGroup, true).length) n += 1;
      }
      share.push(n / some.length);
      await new Promise((r) => setTimeout(r));
    }
    rc.far = Infinity;
    const off = share.map((v, k) => Math.abs(v - seen[k]));
    return { agree: off.filter((d) => d < 0.12).length, total: off.length, best: Math.max(...seen), mean: seen.reduce((a, b) => a + b) / seen.length };
  });
  expect(agree).toBe(total);
  expect(best).toBeGreaterThan(mean);   // so there is something to choose
  // The robot retouching its map doesn't make it look again; a room that changes for real does, and till then it knows what it knew.
  const again = await page.evaluate(() => {
    const { card } = window.demo, s = card._scene, map = structuredClone(card._map), id = Object.keys(map.rooms)[0];
    const change = (f) => { f(map); s.setMap(structuredClone(map)); return [s.sight.done, !!s.sight.best(id)]; };
    return [change((m) => { m.cells[id][2] -= 1; }), change((m) => { m.cells[id].length = 3 * Math.floor(m.cells[id].length / 6); })];
  });
  expect(again).toEqual([[true, true], [false, true]]);
});

test('Follow sees the robot from its room\'s best side, turns once it settles in another, and lets go to a hand', async ({ page }) => {
  const errors = await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), follow = card.locator('[data-follow]');
  // Put in the rooms, each seen well from one side only.
  const rooms = await page.evaluate(() => {
    const { card } = window.demo, s = card._scene;
    s._look(true);   // all the angles
    const ids = Object.keys(card._map.rooms).slice(0, 2);
    ids.forEach((id, i) => { s.sight.seen[id] = s.sight.seen[id].map((_, k) => (k === [2, 6][i] ? 1 : 0.2)); });
    window.put = (id) => {
      const { grid, cells } = card._map, runs = cells[id], i = 3 * Math.floor(runs.length / 6);   // on its floor, half-way in
      const [x, z] = s.xf.point(grid.left + (runs[i] + runs[i + 2] / 2) * grid.size, grid.top + (runs[i + 1] + 0.5) * grid.size);
      s.queue = []; s.glide = null;
      s._placeRobot({ x, z, h: 0 });
      return s._robotRoom();
    };
    return ids.map((id) => [Number(id), window.put(id)]);
  });
  for (const [id, at] of rooms) expect(at).toBe(id);
  await page.evaluate((id) => window.put(id), rooms[0][0]);
  await follow.click();
  await expect.poll(async () => (await looks(page)).az).toBeCloseTo(Math.PI / 2, 1);
  await expect.poll(async () => (await looks(page)).d).toBeCloseTo(4.5, 1);
  // Only passing by the other room, it stays; settled there, it turns.
  await page.evaluate((id) => window.put(id), rooms[1][0]);
  await page.waitForTimeout(1000);
  expect((await looks(page)).az).toBeCloseTo(Math.PI / 2, 1);
  await expect.poll(async () => (await looks(page)).az, { timeout: 40_000 }).toBeCloseTo(-Math.PI / 2, 1);
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  // + and − keep following; a drag is the person's, until Follow is pressed again.
  await card.locator('[data-zoom="in"]').click();
  expect((await looks(page)).follow).toBe(true);
  const box = await card.locator('.viewport > canvas').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(follow).toHaveAttribute('aria-pressed', 'false');
  expect((await looks(page)).follow).toBe(false);
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await looks(page)).az).toBeCloseTo(-Math.PI / 2, 1);
  // From Plan, from above.
  await card.locator('[data-view="plan"]').click();
  await page.waitForFunction(() => !window.demo.card._scene.tween);
  await follow.click();
  await page.waitForFunction(() => !window.demo.card._scene.tween);
  expect((await looks(page)).el).toBeGreaterThan(1.5);
  expect(errors).toEqual([]);
});

test('Look closer: the room picked fills the map, whole, on the card and full screen', async ({ page }) => {
  const errors = await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), look = card.locator('.panel .look');
  /** Of the room's floor, how far its corners are from the middle: 1 is the edge of the map. */
  const reach = (id) => page.evaluate((id) => {
    const s = window.demo.card._scene, { grid, cells } = s.map, runs = cells[id], V = s.camera.position.constructor;
    s.camera.updateMatrixWorld();
    let far = 0;
    for (let i = 0; i + 2 < runs.length; i += 3) {
      for (const x of [runs[i], runs[i] + runs[i + 2]]) {
        const [X, Z] = s.xf.point(grid.left + x * grid.size, grid.top + runs[i + 1] * grid.size), p = new V(X, s.xf.floor, Z).project(s.camera);
        far = Math.max(far, Math.abs(p.x), Math.abs(p.y));
      }
    }
    return far;
  }, id);
  const settled = () => page.waitForFunction(() => { const s = window.demo.card._scene; return !s.tween && !s.settling; });
  const [a, b] = await page.evaluate(() => Object.keys(window.demo.card._map.rooms));
  await page.evaluate((id) => window.demo.card._pick(id), a);
  await expect(look).toBeVisible();
  await expect(look).toHaveText('Look closer');
  await page.evaluate((id) => window.demo.card._pick(id), b);
  await expect(look).toBeHidden();   // two rooms: which?
  await page.evaluate((id) => window.demo.card._pick(id), b);
  await look.click();
  await expect(card.locator('.panel')).toBeHidden();
  await settled();
  expect(await reach(a)).toBeLessThan(1);
  expect(await reach(a)).toBeGreaterThan(0.4);
  expect(await page.evaluate(() => window.demo.card._scene.kept?.view)).toBe('3d');
  // Full screen, the other one; from Plan it stays seen from above.
  await card.locator('[data-full-screen]').click();
  await card.locator('[data-view="plan"]').click();
  await settled();
  await page.evaluate((id) => window.demo.card._pick(id), b);
  await look.click();
  await settled();
  expect(await reach(b)).toBeLessThan(1);
  expect(await reach(b)).toBeGreaterThan(0.4);
  expect((await looks(page)).el).toBeGreaterThan(1.5);
  // 3D frames the whole house again.
  await card.locator('[data-view="3d"]').click();
  await settled();
  expect(await page.evaluate(() => window.demo.card._scene.kept)).toBe(null);
  expect(errors).toEqual([]);
});

test('the floor effects redraw only around what changed, the same as drawing it all', async ({ page }) => {
  await open(page, '&house=flat&dry=30');
  await page.evaluate(() => { const { sim, send, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); send(); });
  await run(page, 900, 3);
  await page.waitForFunction(() => { const s = window.demo.card._scene; return !s.glide && !s.queue.length; }, null, { timeout: 60_000 });
  const result = await page.evaluate(() => {
    const s = window.demo.card._scene, fx = s.effects, map = s.map;
    const all = map.path.flatMap((st) => st.points).length;
    const cut = (n) => { let left = n; return map.path.map((st) => { const p = st.points.slice(0, left); left -= p.length; return { ...st, points: p }; }).filter((st) => st.points.length); };
    const layers = ['dust', 'wet', 'glint'].map((k) => fx.layers[k]);
    const now = performance.now();
    fx.setMap({ ...map, path: cut(all - 5) }, s.xf);
    fx.frame(now);
    // The robot gets to the path's next points: count the pieces drawn for them.
    let lines = 0;
    const lineTo = CanvasRenderingContext2D.prototype.lineTo;
    CanvasRenderingContext2D.prototype.lineTo = function (...a) { if (layers.some((l) => l.ctx === this)) lines++; return lineTo.apply(this, a); };
    for (let k = all - 4; k <= all; k++) { fx.setMap({ ...map, path: cut(k) }, s.xf); fx.frame(now); }
    CanvasRenderingContext2D.prototype.lineTo = lineTo;
    const pixels = () => layers.map(({ ctx, canvas }) => ctx.getImageData(0, 0, canvas.width, canvas.height).data);
    const step = pixels();
    // Everything drawn again from scratch, at the same time.
    fx.setTheme(fx.theme);
    fx.setMap({ ...map, path: cut(all) }, s.xf);
    fx.frame(now);
    const whole = pixels();
    // Premultiplied, so the colour of a pixel next to transparent doesn't count.
    const diff = step.map((a, i) => {
      let d = 0;
      for (let j = 0; j < a.length; j++) if (j % 4 !== 3) d = Math.max(d, Math.abs(a[j] * a[j - j % 4 + 3] - whole[i][j] * whole[i][j - j % 4 + 3]) / 255);
      return d;
    });
    return { pieces: fx.trail.pieces.length, lines, diff };
  });
  expect(result.pieces).toBeGreaterThan(300);
  expect(result.lines).toBeLessThan(result.pieces);   // not the whole trail again for each point
  // The same but for anti-aliasing where the pieces meet (out of 255).
  expect(Math.max(...result.diff)).toBeLessThan(12);
});

test('at phone width the header keeps its buttons in the card, the status shortened', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  const box = await card.locator('ha-card').boundingBox();
  for (const cmd of ['toggle', 'return_to_base']) {
    const b = await card.locator(`[data-cmd="${cmd}"]`).boundingBox();
    expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width);
  }
});

/** A locator's box once it has stopped moving (two frames apart, the same). */
async function steadyBox(locator) {
  let last = null;
  for (;;) {
    const b = await locator.boundingBox();
    if (last && b && ['x', 'y', 'width', 'height'].every((k) => b[k] === last[k])) return b;
    last = b;
    await locator.page().waitForTimeout(50);
  }
}

test('a click in the settings sheet counts though the robot sends an update in the middle of it', async ({ page }) => {
  await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  const strong = card.locator('.opts [data-key="suction_level"] [data-option="strong"]');
  await strong.scrollIntoViewIfNeeded();   // it opens at the window's foot: a press past the edge goes nowhere
  const b = await steadyBox(strong);   // the sheet slides in: press where the button ends up
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.evaluate(() => window.demo.send());   // a state update between the press and the release
  await page.mouse.up();
  await expect(strong).toHaveAttribute('aria-checked', 'true');
  await expect(strong).toBeFocused();
});

/** Make the card's history calls answer only after `ms`, as from a slow robot; window.demo.paths counts the path calls. */
const slowHistory = (page, ms) => page.evaluate((ms) => {
  const card = window.demo.card, ws = card._hass.callWS;
  window.demo.paths = 0;
  card._hass = { ...card._hass, callWS: async (msg) => {
    if (msg.type.endsWith('/path')) window.demo.paths++;
    await new Promise((r) => setTimeout(r, ms));
    return ws(msg);
  } };
}, ms);

test('a replay that arrives after Close is not played', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-history]').click();
  await card.locator('.panel .list button').first().waitFor();
  await slowHistory(page, 600);
  await card.locator('.panel .list button').first().click();
  await card.locator('.panel .cancel').click();   // Close, before the cleaning comes
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => { const c = window.demo.card; return [c._replaying ?? null, c._scene.map === c._map]; })).toEqual([null, true]);
});

test('past cleanings that arrive after another panel opened leave that panel alone', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await slowHistory(page, 600);
  await card.locator('[data-history]').click();
  await card.locator('[data-settings]').click();   // before the list comes
  await page.waitForTimeout(1000);
  await expect(card.locator('.panel .msg')).toHaveText('Cleaning settings');
  await expect(card.locator('.panel .list')).toBeHidden();
  await expect(card.locator('.panel .coverage')).toBeHidden();
});

test('another entity starts from nothing: no map, nothing of the old robot', async ({ page }) => {
  await open(page);
  const left = await page.evaluate(() => {
    const { card } = window.demo;
    card.setConfig({ ...card._config, model: undefined, entity: 'vacuum.other' });
    return { map: card._map ?? null, state: card._related('state') };
  });
  expect(left).toEqual({ map: null, state: null });
  await expect(page.locator('dreame-vacuum-3d-card .status')).toHaveText('Waiting for the map…');
});

test('on a low card the settings open under the map, leaving the map and its buttons in view', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, height: 240 }); });
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await card.locator('.panel').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));   // opened
  const [view, panel] = [await card.locator('.viewport').boundingBox(), await card.locator('.panel').boundingBox()];
  expect(panel.y).toBeGreaterThanOrEqual(view.y + view.height - 1);
  await expect(card.locator('[data-settings]')).toHaveAttribute('aria-pressed', 'true');
  const three = card.locator('.opts [data-key="repeats"] [data-option="3"]');
  await three.click();
  await expect(three).toHaveAttribute('aria-checked', 'true');
});

test('a change of language relabels the buttons', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { card } = window.demo; card.hass = { ...card._hass, locale: { language: 'es' }, language: 'es' }; });
  const card = page.locator('dreame-vacuum-3d-card');
  await expect(card.locator('[data-view="plan"]')).toHaveText('Plano');
  await expect(card.locator('[data-zoom="in"]')).toHaveAttribute('aria-label', 'Acercar');
});

test('a double click on Coverage fetches the cleanings once', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-history]').click();
  await card.locator('.panel .list button').first().waitFor();
  await slowHistory(page, 300);
  await card.locator('.panel .coverage').dblclick();
  await expect(card.locator('.panel .coverage')).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => [window.demo.paths, window.demo.card._scene.effects.coverage.length])).toEqual([3, 3]);
  await expect(card.locator('.panel .coverage')).toHaveAttribute('aria-pressed', 'true');
});

test('the passes go back to one once a cleaning starts', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  const room = await page.evaluate(() => Number(Object.keys(window.demo.card._map.rooms)[0]));
  await card.locator('[data-settings]').click();
  await card.locator('.opts [data-key="repeats"] [data-option="2"]').click();
  await page.evaluate((id) => window.demo.card._scene.onRoomTap(id), room);   // a tap on the room
  await card.locator('.panel .clean').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1).data)).toMatchObject({ repeats: 2 });
  await page.evaluate((id) => window.demo.card._scene.onRoomTap(id), room);
  await card.locator('.panel .clean').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1).data)).not.toHaveProperty('repeats');
});

test('every settings row with something to pick can be reached with Tab', async ({ page }) => {
  await open(page, '&mop=0');   // the mode the robot has is one it can't pick now: the row starts on another
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await card.locator('[data-settings]').focus();
  const reached = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    reached.push(await page.evaluate(() => {
      const at = window.demo.card.shadowRoot.activeElement;
      return at?.closest('[data-key]')?.dataset.key ?? at?.closest('canvas, .places')?.nodeName;
    }));
  }
  // The map and its list are on the way, one stop each.
  expect(reached).toEqual(['CANVAS', 'DIV', 'cleaning_mode', 'suction_level', 'water_volume', 'repeats']);
});

test('Close stays Close when the view changes behind the panel', async ({ page }) => {
  await open(page, '&lang=es');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await expect(card.locator('.panel .cancel')).toHaveText('Cerrar');
  await card.locator('[data-view="plan"]').click();
  await expect(card.locator('.panel .cancel')).toHaveText('Cerrar');
});

test('a setting that failed stops showing its error once one goes through', async ({ page }) => {
  await open(page);
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-settings]').click();
  await page.evaluate(() => {   // the next call fails, the ones after it work
    const { card } = window.demo, real = card._hass;
    card._hass = { ...real, callService: async () => { card._hass = real; throw new Error('no answer'); } };
  });
  const msg = card.locator('.panel .msg'), strong = card.locator('.opts [data-key="suction_level"] [data-option="strong"]');
  await strong.click();
  await expect(msg).toHaveText('The robot did not take it: no answer');
  await expect(msg).toHaveAttribute('data-error', 'true');
  await strong.click();
  await expect(strong).toHaveAttribute('aria-checked', 'true');
  await expect(msg).toHaveText('Cleaning settings');
  await expect(msg).toHaveAttribute('data-error', 'false');
});

test('the coverage comes back when the card goes back on the page', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-history]').click();
  await card.locator('.panel .coverage').click();
  await expect(card.locator('.panel .coverage')).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => { const { card } = window.demo, parent = card.parentNode; card.remove(); parent.append(card); });
  await page.waitForFunction(() => window.demo.card._scene?.effects.layers);
  expect(await page.evaluate(() => {
    const fx = window.demo.card._scene.effects;
    return { paths: fx.coverage?.length, shown: fx.layers.coverage.mesh.visible };
  })).toEqual({ paths: 3, shown: true });
});

test('a change of config leaves the view and the camera where they were', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-view="plan"]').click();
  await page.waitForTimeout(1200);   // the camera's 800 ms move
  await card.locator('[data-zoom="in"]').click();
  await page.waitForTimeout(300);
  const camera = () => page.evaluate(() => window.demo.card._scene.camera.position.toArray());
  const before = await camera();
  const moved = async () => Math.hypot(...(await camera()).map((v, i) => v - before[i]));
  await page.locator('#effects').click();
  expect(await moved()).toBeLessThan(1e-3);
  await page.locator('#futuristic').click();   // the same house in another style
  await page.waitForFunction(() => window.demo.card._scene.holo);
  expect(await moved()).toBeLessThan(1e-3);
  await expect(card.locator('[data-view="plan"]')).toHaveAttribute('aria-pressed', 'true');
});

test('a config that names another view shows it, and without the model the camera frames the map', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, view: 'plan' }); });
  await expect(page.locator('dreame-vacuum-3d-card [data-view="plan"]')).toHaveAttribute('aria-pressed', 'true');
  const off = await page.evaluate(() => {
    const s = window.demo.card._scene, was = s.camera.position.clone();
    s.setView(s.view, true);
    return was.distanceTo(s.camera.position);
  });
  expect(off).toBeLessThan(1e-3);
});

test('the settings button closes the sheet it opened', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, height: 640 }); });
  const card = page.locator('dreame-vacuum-3d-card'), button = card.locator('[data-settings]');
  await button.click();
  await expect(card.locator('.panel')).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  await expect(card.locator('.panel')).toBeHidden();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('at the lowest height the left column fits the card, and the settings open from it', async ({ page }) => {
  await open(page, '&camera');   // with the camera's button too
  const card = page.locator('dreame-vacuum-3d-card');
  expect((await card.locator('[data-settings]').boundingBox()).height).toBe(40);   // at a normal height, as ever
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined, height: 200 }); });
  const view = await card.locator('.viewport').boundingBox();
  for (const b of await card.locator('.viewport .seg button:not([hidden])').all()) {
    const box = await b.boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(view.y);
    expect(box.y + box.height).toBeLessThanOrEqual(view.y + view.height);
  }
  await card.locator('[data-settings]').click();
  await card.locator('.panel').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));   // opened
  const panel = await card.locator('.panel').boundingBox();
  expect(panel.y).toBeGreaterThanOrEqual(view.y + view.height - 1);   // under the map, not over it
  const three = card.locator('.opts [data-key="repeats"] [data-option="3"]');
  await three.click();
  await expect(three).toHaveAttribute('aria-checked', 'true');
});

test('renaming a room renames its label', async ({ page }) => {
  await open(page, '&house=flat');
  await page.evaluate(() => {
    const { card } = window.demo, rooms = structuredClone(card._map.rooms);
    rooms[Object.keys(rooms)[0]].name = 'Pantry';
    card._onMap({ rooms });
  });
  await expect(page.locator('dreame-vacuum-3d-card .room', { hasText: 'Pantry' })).toHaveCount(1);
});

for (const view of ['3d', 'plan']) {
  test(`a tap on a room's name picks that room, in every room (${view})`, async ({ page }) => {
    await open(page, `&house=flat&view=${view}`);
    await page.waitForTimeout(1500);   // the first frames place the labels
    const labels = await page.evaluate(() => [...window.demo.card.shadowRoot.querySelectorAll('.room')].map((el) => {
      const r = el.getBoundingClientRect();
      return { name: el.textContent, x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }));
    expect(labels.length).toBe(6);
    for (const { name, x, y } of labels) {
      await page.evaluate(() => window.demo.card._pick(null));
      await page.mouse.click(x, y);
      expect(await page.evaluate(() => { const c = window.demo.card; return c._map.rooms[c._picked.at(-1)]?.name; })).toBe(name);
    }
  });
}

test('a zone gets dust in the zone, not over the whole house', async ({ page }) => {
  await open(page, '&house=flat');
  const { box, zone } = await page.evaluate(async () => {
    const { card } = window.demo, r = Object.values(card._map.rooms)[0];
    const zone = [r.x - 500, r.y - 500, r.x + 500, r.y + 500];
    await card._hass.callService('dreame_vacuum_3d', 'vacuum_clean_zone', { zone });
    const fx = card._scene.effects, { ctx, canvas } = fx.layers.dust, px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    // Where the dust is, on the canvas.
    const box = [Infinity, Infinity, -1, -1];
    for (let i = 3, n = 0; i < px.length; i += 4, n++) {
      if (!px[i]) continue;
      const x = n % canvas.width, y = Math.floor(n / canvas.width);
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    }
    return { box, zone: [...fx._px([zone[0], zone[1]]), ...fx._px([zone[2], zone[3]])] };
  });
  expect(box[2]).toBeGreaterThan(0);   // there is dust
  expect(box[0]).toBeGreaterThanOrEqual(Math.floor(zone[0]));
  expect(box[1]).toBeGreaterThanOrEqual(Math.floor(zone[1]));
  expect(box[2]).toBeLessThanOrEqual(Math.ceil(zone[2]));
  expect(box[3]).toBeLessThanOrEqual(Math.ceil(zone[3]));
});

test('a map too big for the effects\' canvases keeps its shape on them', async ({ page }) => {
  await open(page);
  const fit = await page.evaluate(() => {
    const s = window.demo.card._scene, fx = s.effects, grid = { ...s.map.grid, width: 3000, height: 1000 };
    fx.setMap({ ...s.map, grid }, s.xf);
    const { canvas } = fx.layers.dust, mm = (n) => n * grid.size * fx.scale;
    return { across: mm(grid.width) / canvas.width, down: mm(grid.height) / canvas.height, widest: canvas.width };
  });
  expect(fit.widest).toBe(2048);
  expect(fit.across).toBeCloseTo(1, 2);   // the grid fills the canvas both ways, as the texture lays it on the floor
  expect(fit.down).toBeCloseTo(1, 2);
});

test('rebuilding the map lets go of the walls\' instance buffer', async ({ page }) => {
  await open(page, '&model=0');
  expect(await page.evaluate(() => {
    const s = window.demo.card._scene, walls = s.mapGroup.children.find((o) => o.isInstancedMesh);
    let freed = false;
    walls.addEventListener('dispose', () => { freed = true; });
    s.mapSig = '';
    s.setMap(s.map);
    return freed;
  })).toBe(true);
});

test('after a calibration the robot is at its new place at once, it does not glide there', async ({ page }) => {
  await open(page);
  await modelLoaded(page);
  await lagging(page);
  await recalibrate(page);
  expect(await page.evaluate(() => {
    const s = window.demo.card._scene, [x, z] = s.xf.point(...s.map.robot), p = s.robot.position;
    return { gliding: !!s.glide, queued: s.queue.length, off: Math.hypot(p.x - x, p.z - z) < 1e-6 };
  })).toEqual({ gliding: false, queued: 0, off: true });
});

test('a spot: tap the floor, then clean around it or send the robot there', async ({ page }) => {
  await open(page, '&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-point]').click();
  await expect(card.locator('[data-point]')).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.panel .msg')).toHaveText('Tap the floor to pick a spot');
  await expect(card.locator('.panel .clean')).toBeHidden();
  const box = await card.locator('canvas').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(card.locator('.panel .msg')).toHaveText(/^A spot (in .+|on the floor)$/);
  await expect(card.locator('.panel .clean')).toHaveText('Clean around it');
  await expect(card.locator('.panel .second')).toHaveText('Go here');
  const point = await page.evaluate(() => window.demo.card._scene.point);
  expect(point).toHaveLength(2);

  await card.locator('.panel .second').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1))).toMatchObject({
    domain: 'dreame_vacuum_3d', service: 'vacuum_goto', data: { x: point[0], y: point[1] },
  });
  await expect(card.locator('.panel .msg')).toHaveText('On its way to the spot');

  await card.locator('.panel .clean').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1))).toMatchObject({
    service: 'vacuum_clean_spot', data: { points: [point] },
  });
  await expect(card.locator('.panel .msg')).toHaveText('Cleaning around the spot');
  // Cancel leaves point mode: a tap picks rooms again.
  await card.locator('.panel .cancel').click();
  await expect(card.locator('[data-point]')).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => window.demo.card._scene.point)).toBeNull();
});

test('an obstacle: tap its tag to have the robot ignore it, and again to avoid it', async ({ page }) => {
  await open(page, '&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  // Let the robot find what is on the floor.
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 600);
  const tag = card.locator('.thing').first();
  await expect(tag).toBeVisible();
  const name = await tag.textContent();
  const r = await tag.boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  // What to do about it, and how close the robot went, measured on its path.
  await expect(card.locator('.panel .msg')).toHaveText(new RegExp(`^${name}: the robot avoids it\\. It went by \\d+ cm from it\\.$`));
  await expect(card.locator('.panel .clean')).toHaveText('Ignore it');
  await card.locator('.panel .clean').click();
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call).toMatchObject({ service: 'vacuum_set_obstacle_ignore', data: { obstacle_ignored: true } });
  await expect(card.locator('.panel .msg')).toHaveText(`${name}: the robot goes over it`);   // nothing else since
  await expect(card.locator('.panel .clean')).toHaveText('Avoid it again');
  await expect(card.locator('.thing[data-ignored="true"]')).toHaveCount(1);
  await card.locator('.panel .clean').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1).data.obstacle_ignored)).toBe(false);
});

test('the live camera opens in a corner, says why it has no picture, and closes', async ({ page }) => {
  const errors = await open(page, '&camera=none');
  const button = page.locator('dreame-vacuum-3d-card [data-camera]');
  await expect(button).toBeVisible();
  await button.click();
  const cam = page.locator('dreame-vacuum-3d-card .cam');
  await expect(cam).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  // The demo has no camera: the relay's 404 is what a robot without Valetudo gets.
  await expect(cam.locator('.cam-msg')).toHaveText(/Valetudo/);
  await expect(cam).toHaveAttribute('data-state', 'error');
  await cam.locator('[data-cam="expand"]').click();
  await expect(cam).toHaveAttribute('data-expanded', 'true');
  await cam.locator('[data-cam="close"]').click();
  await expect(cam).toBeHidden();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(errors.filter((e) => !e.includes('404'))).toEqual([]);
});

test('in the demo the camera shows the house from the robot', async ({ page }) => {
  const errors = await open(page, '&camera&start');
  await page.locator('dreame-vacuum-3d-card [data-camera]').click();
  const cam = page.locator('dreame-vacuum-3d-card .cam');
  await expect(cam).toHaveAttribute('data-state', 'live');
  await expect(cam.locator('.cam-msg')).toBeHidden();
  // Something drawn: the picture isn't one flat colour.
  const colours = await cam.locator('canvas').first().evaluate((c) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
    return seen.size;
  });
  expect(colours).toBeGreaterThan(20);
  expect(errors).toEqual([]);
});

test('over the camera\'s picture, what the robot knows; and in 3D, the wedge its camera sees', async ({ page }) => {
  const errors = await open(page, '&camera&start');
  await run(page, 300);   // a path, and what it found on the way
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-camera]').click();
  const cam = card.locator('.cam');
  await expect(cam).toHaveAttribute('data-state', 'live');
  const cone = () => page.evaluate(() => window.demo.card._scene.robot.userData.cone.visible);
  expect(await cone()).toBe(true);
  const drawn = () => cam.locator('canvas.cam-marks').evaluate((c) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
    return n;
  });
  await expect.poll(drawn).toBeGreaterThan(500);
  const marks = cam.locator('[data-cam="marks"]');
  await expect(marks).toHaveAttribute('aria-pressed', 'true');
  await marks.click();
  await expect(marks).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(drawn).toBe(0);
  await cam.locator('[data-cam="close"]').click();
  expect(await cone()).toBe(false);
  expect(errors).toEqual([]);
});

test('camera options: how its camera sees, and the marks off at first; wrong ones say what is wrong', async ({ page }) => {
  await open(page);
  const result = await page.evaluate(() => {
    const { card } = window.demo;
    const config = card._config;
    card.setConfig({ ...config, camera: { fov: 90, tilt: 0, marks: false } });
    const ok = card._config.camera;
    const shown = card._camera.showMarks;
    const errors = [{ fov: 5 }, { height: 'low' }, { marks: 'yes' }, 'on'].map((camera) => {
      try { card.setConfig({ ...config, camera }); return null; } catch (e) { return e.message; }
    });
    return { ok, shown, errors };
  });
  expect(result.ok).toEqual({ fov: 90, height: 0.09, tilt: 0, marks: false, margins: false });
  expect(result.shown).toBe(false);
  expect(result.errors).toEqual([
    '"camera.fov" must be a number from 20 to 170',
    '"camera.height" must be a number from 0 to 0.5',
    '"camera.marks" must be true or false',
    '"camera" must be true, false, or the camera\'s options: { fov, height, tilt, marks, margins }',
  ]);
});

test('without camera: true there is no camera button', async ({ page }) => {
  await open(page);
  await expect(page.locator('dreame-vacuum-3d-card [data-camera]')).toBeHidden();
  await expect(page.locator('dreame-vacuum-3d-card .cam')).toHaveCount(0);   // nor its panel
});

test('no-go zones, no-mop zones and virtual walls are drawn, over the video too, and the robot keeps to them', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = await open(page, '&house=flat');
  const drawn = () => page.evaluate(() => window.demo.card._scene.restrictGroup.children.map((o) => o.userData.restriction).sort());
  // Each is a face and its edge.
  expect(await drawn()).toEqual(['no_go', 'no_go', 'no_mop', 'no_mop', 'wall', 'wall']);

  // The robot cleans the room with the no-go zone without going into it (its centre stays a radius out).
  await page.evaluate(() => { const { sim, send } = window.demo; sim.clean([6], { 6: 'vacuum' }); send(); });
  await page.evaluate(async () => {
    const { sim, send } = window.demo;
    for (let i = 0; i < 20000 && sim.state !== 'docked'; i++) { sim.step(0.5); send(); if (i % 100 === 0) await new Promise((r) => setTimeout(r, 0)); }
  });
  const inside = await page.evaluate(() => {
    const [[x0, y0], , [x1, y1]] = window.demo.card._map.restrictions.no_go[0];
    return window.demo.sim.path.flatMap((s) => s.points).filter(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1).length;
  });
  expect(inside).toBe(0);

  // Over the video: the camera's picture of the marks has the zones' colours when the robot looks at them.
  const seen = await page.evaluate(() => {
    const { card } = window.demo, scene = card._scene, canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 240;
    const [[x0], , [x1, y1]] = card._map.restrictions.no_go[0];
    // Stand the robot in the room, a little in front of the no-go zone, facing its middle.
    const [X, Z] = scene.xf.point((x0 + x1) / 2, y1 + 700), [TX, TZ] = scene.xf.point((x0 + x1) / 2, y1 - 300);
    scene.queue = []; scene.glide = null;
    scene.robot.position.set(X, scene.xf.floor, Z);
    scene.robot.rotation.y = Math.atan2(TX - X, TZ - Z);
    const ctx = canvas.getContext('2d');
    if (!scene.drawEye(ctx)) return -1;
    const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let red = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 0 && px[i] > px[i + 1] + 40 && px[i] > px[i + 2] + 40) red++;
    return red;
  });
  expect(seen).toBeGreaterThan(50);

  // ?restrictions=0: a robot without any draws none.
  await open(page, '&house=flat&restrictions=0');
  expect(await drawn()).toEqual([]);
  expect(errors).toEqual([]);
});

test('editing them in the card: draw a zone and a wall, delete one by tapping it, undo, and save them all', async ({ page }) => {
  const errors = await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  const button = card.locator('[data-restrict]');
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.panel .kinds button')).toHaveText(['No-go zone', 'No-mop zone', 'Virtual wall']);
  await expect(card.locator('.panel .msg')).toContainText('1 no-go, 1 no-mop, 1 wall');
  await expect(card.locator('.panel .clean')).toBeHidden();   // nothing changed yet

  // A drag in the middle of the floor draws a no-go zone (the kind picked first).
  const box = await card.locator('canvas').boundingBox();
  const drag = async (dx, dy, ex = 40, ey = 30) => {
    const cx = box.x + box.width / 2 + dx, cy = box.y + box.height / 2 + dy;
    await page.mouse.move(cx - ex, cy - ey);
    await page.mouse.down();
    await page.mouse.move(cx + ex, cy + ey, { steps: 6 });
    await page.mouse.up();
  };
  await drag(0, 0);
  await expect(card.locator('.panel .msg')).toContainText('2 no-go, 1 no-mop, 1 wall');
  await expect(card.locator('.panel .clean')).toHaveText('Save to the robot');

  // A wall: a drag draws a line from where it starts to where it ends.
  await card.locator('.panel .kinds button[data-kind="wall"]').click();
  await expect(card.locator('.panel .kinds button[data-kind="wall"]')).toHaveAttribute('aria-pressed', 'true');
  await drag(-150, 60, 60, 0);
  await expect(card.locator('.panel .msg')).toContainText('2 no-go, 1 no-mop, 2 walls');
  const wall = await page.evaluate(() => window.demo.card._restrict.draft.walls.at(-1));
  expect(Math.abs(wall[2] - wall[0])).toBeGreaterThan(Math.abs(wall[3] - wall[1]));   // drawn across: a line, not a box

  // A tap on the no-go zone just drawn picks it; Delete takes it off; Undo puts it back.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(card.locator('.panel .msg')).toHaveText('No-go zone picked');
  await card.locator('.panel .second').click();
  await expect(card.locator('.panel .msg')).toContainText('1 no-go, 1 no-mop, 2 walls');
  await card.locator('.panel .undo').click();
  await expect(card.locator('.panel .msg')).toContainText('2 no-go, 1 no-mop, 2 walls');
  // What the scene draws while editing is the draft: two of each face and edge per zone and wall.
  expect(await page.evaluate(() => window.demo.card._scene.restrictGroup.children.length)).toBe(2 * 5);

  // Save: one call with all of them; the map then has them.
  await card.locator('.panel .clean').click();
  await expect(card.locator('.panel .msg')).toHaveText('Saved: the robot keeps to them now');
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call.service).toBe('vacuum_set_restricted_zone');
  expect(call.data.zones).toHaveLength(2);
  expect(call.data.no_mops).toHaveLength(1);
  expect(call.data.walls).toHaveLength(2);
  expect(await page.evaluate(() => window.demo.card._map.restrictions.walls.length)).toBe(2);

  // Close: the map's own restrictions again, and the floor turns again.
  await card.locator('.panel .cancel').click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => [window.demo.card._scene.restrictMode, window.demo.card._scene.restrictDraft])).toEqual([null, null]);
  expect(errors).toEqual([]);
});

test('Cancel drops what was drawn, and a robot without them has no button', async ({ page }) => {
  await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-restrict]').click();
  await page.evaluate(() => window.demo.card._addRestriction('no_mop', [0, 0, 1000, 1000]));
  await expect(card.locator('.panel .msg')).toContainText('1 no-go, 2 no-mop, 1 wall');
  await card.locator('.panel .cancel').click();
  expect(await page.evaluate(() => window.demo.card._map.restrictions.no_mop.length)).toBe(1);
  expect(await page.evaluate(() => window.demo.calls.filter((c) => c.service === 'vacuum_set_restricted_zone'))).toEqual([]);
  await open(page, '&house=flat&restrictions=0');
  await expect(card.locator('[data-restrict]')).toBeHidden();
});

test('an obstacle\'s photo: a tap on its tag shows the picture the robot took, and it goes with the drawer', async ({ page }) => {
  const errors = await open(page, '&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 600);
  const tag = card.locator('.thing').first();
  await expect(tag).toBeVisible();
  const name = await tag.textContent();
  const r = await tag.boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  const photo = card.locator('.panel .photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('alt', `The robot's photo of the ${name.replace(/^\S+ /, '')}`);
  // A picture, not one flat colour: the demo draws the house from in front of the obstacle.
  const colours = await photo.evaluate(async (img) => {
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
    return { seen: seen.size, w: c.width };
  });
  expect(colours.w).toBe(672);
  expect(colours.seen).toBeGreaterThan(20);
  await card.locator('.panel .cancel').click();
  await expect(photo).toBeHidden();
  // On Valetudo the robot can't be told to ignore one: a tap on its tag shows its photo, without that offer.
  await page.evaluate(() => {
    const { sim, send } = window.demo;
    sim.found.forEach((t) => { t.code = null; });   // as Valetudo sends them
    send();
  });
  const tagAgain = card.locator('.thing', { hasText: name }).first();
  await expect(tagAgain).toBeVisible();
  const again = await tagAgain.boundingBox();
  await page.mouse.click(again.x + again.width / 2, again.y + again.height / 2);
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('alt', `The robot's photo of the ${name.replace(/^\S+ /, '')}`);
  await expect(card.locator('.panel .clean')).toBeHidden();
  await card.locator('.panel .cancel').click();
  // Each obstacle shows its own photo.
  const two = await page.evaluate(async () => {
    const { card } = window.demo, srcs = [];
    for (const o of card._map.obstacles.slice(0, 2)) {
      card._offerObstacle(o);
      await new Promise((r) => setTimeout(r, 300));
      srcs.push(card.shadowRoot.querySelector('.panel .photo').getAttribute('src'));
    }
    return srcs;
  });
  expect(two[0]).not.toEqual(two[1]);
  // An obstacle with no photo: the drawer without one.
  await page.evaluate(() => { const { card } = window.demo; card._offerObstacle({ ...card._map.obstacles[0], photo: null }); });
  await expect(card.locator('.panel .msg')).toBeVisible();
  await expect(photo).toBeHidden();
  expect(errors).toEqual([]);
});

test('rooms: two picked can be merged, and one split along a line drawn across it', async ({ page }) => {
  const errors = await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  const ids = await page.evaluate(() => Object.keys(window.demo.card._map.rooms).map(Number));
  const [a, b] = ids;

  // Two rooms picked: Merge them; the second is gone from the map, its floor is the first's.
  await page.evaluate(([a, b]) => { window.demo.card._pick(a); window.demo.card._pick(b); }, [a, b]);
  await expect(card.locator('.panel .second')).toHaveText('Merge them');
  await card.locator('.panel .second').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1))).toMatchObject({ service: 'vacuum_merge_segments', data: { segments: [a, b] } });
  await expect(card.locator('.panel')).toBeHidden();
  await expect.poll(() => page.evaluate((b) => String(b) in window.demo.card._map.rooms, b)).toBe(false);

  // One room: Split it, draw a line across it, then Split; a new room appears.
  const c = ids.find((id) => id !== a && id !== b);
  await page.evaluate((c) => window.demo.card._pick(c), c);
  await expect(card.locator('.panel .second')).toHaveText('Split it');
  await card.locator('.panel .second').click();
  await expect(card.locator('.panel .msg')).toContainText('Draw a line across');
  const splitButton = card.locator('.panel .clean');
  await expect(splitButton).toBeDisabled();
  // Where the room's label is (map mm), on the screen: a line through it, top to bottom.
  const [x, y] = await page.evaluate((c) => {
    const s = window.demo.card._scene, r = window.demo.card._map.rooms[c];
    const [X, Z] = s.xf.point(r.x, r.y), v = s.robot.position.clone().set(X, s.xf.floor, Z).project(s.camera);
    const box = s.renderer.domElement.getBoundingClientRect();
    return [box.left + ((v.x + 1) / 2) * box.width, box.top + ((1 - v.y) / 2) * box.height];
  }, c);
  await page.mouse.move(x - 2, y - 60);
  await page.mouse.down();
  await page.mouse.move(x + 2, y + 60, { steps: 8 });
  await page.mouse.up();
  await expect(splitButton).toBeEnabled();
  const before = ids.length - 1;
  await splitButton.click();
  const call = await page.evaluate(() => window.demo.calls.at(-1));
  expect(call).toMatchObject({ service: 'vacuum_split_segments', data: { segment: c } });
  expect(call.data.line).toHaveLength(4);
  await expect(card.locator('.panel')).toBeHidden();
  await expect.poll(() => page.evaluate(() => Object.keys(window.demo.card._map.rooms).length)).toBe(before + 1);

  // Cancel while splitting: nothing sent.
  await page.evaluate((c) => window.demo.card._pick(c), c);
  await card.locator('.panel .second').click();
  await card.locator('.panel .cancel').click();
  expect(await page.evaluate(() => window.demo.calls.at(-1).service)).toBe('vacuum_split_segments');
  expect(errors).toEqual([]);
});

test('without room edits (the cloud), a room picked has no merge or split', async ({ page }) => {
  await open(page, '&house=flat&room_edits=0');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => window.demo.card._pick(Number(Object.keys(window.demo.card._map.rooms)[0])));
  await expect(card.locator('.panel .clean')).toBeVisible();
  await expect(card.locator('.panel .second')).toBeHidden();
});

test('with the AI on, an obstacle\'s drawer says what the AI makes of its photo; a room\'s, what was seen there', async ({ page }) => {
  const errors = await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 600);
  const ai = card.locator('.panel .ai');
  // The shoes: what they are, and that they're to pick up.
  await page.evaluate(() => {
    const { card } = window.demo;
    card._offerObstacle(card._map.obstacles.find((o) => o.type === 'shoes'));
  });
  await expect(ai).toContainText('Trainers — A pair of trainers by the sofa');
  await expect(ai.locator('.chip')).toHaveText(['to pick up']);
  await card.locator('.panel .cancel').click();
  await expect(ai).toBeHidden();

  // The room the shoes are in: what the robot saw there, and the frame it saw it in.
  const room = await page.evaluate(() => {
    const { card } = window.demo, shoes = card._map.obstacles.find((o) => o.type === 'shoes');
    const [id] = Object.entries(card._map.rooms).sort(([, a], [, b]) => Math.hypot(a.x - shoes.x, a.y - shoes.y) - Math.hypot(b.x - shoes.x, b.y - shoes.y))[0];
    card._pick(id);
    return card._map.rooms[id].name;
  });
  await expect(ai).toContainText('Seen here');
  await expect(ai.locator('li').first()).toContainText('Trainers');
  await expect(card.locator('.panel .photo')).toHaveAttribute('alt', `What the robot saw in ${room}`);
  await expect(card.locator('.panel .photo')).toBeVisible();
  expect(errors).toEqual([]);
});

test('without the AI, the drawers have none of it', async ({ page }) => {
  await open(page, '&house=flat&view=plan&ai=0');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 600);
  await page.evaluate(() => { const { card } = window.demo; card._offerObstacle(card._map.obstacles[0]); });
  await expect(card.locator('.panel .photo')).toBeVisible();
  await expect(card.locator('.panel .ai')).toBeHidden();
  await page.evaluate(() => { const { card } = window.demo; card._pick(Object.keys(card._map.rooms)[0]); });
  await expect(card.locator('.panel .ai')).toBeHidden();
});

test('the room the robot left around each obstacle: a ring and its size, toggled from the camera', async ({ page }) => {
  const errors = await open(page, '&house=flat&camera');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 600);
  const margins = card.locator('.thing.margin');
  await expect(margins).toHaveCount(0);   // off at first
  await card.locator('[data-camera]').click();
  const button = card.locator('[data-cam="margins"]');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const sizes = await margins.allTextContents();
  expect(sizes.length).toBeGreaterThan(0);
  for (const s of sizes) expect(s).toMatch(/^\d+ cm$/);
  // With the marks off there's nothing to show them over: the button goes, the rings stay in 3D.
  await card.locator('[data-cam="marks"]').click();
  await expect(button).toBeHidden();
  await card.locator('[data-cam="marks"]').click();
  await button.click();
  await expect(margins).toHaveCount(0);
  // camera: { margins: true } shows them at first.
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, camera: { margins: true } }); });
  await expect(margins).toHaveCount(sizes.length);
  expect(errors).toEqual([]);
});


test('⤓ downloads the floor plan, and with the camera\'s frames kept, a zip of both from the integration', async ({ page }) => {
  await open(page, '&camera');
  const button = page.locator('dreame-vacuum-3d-card [data-download]');
  await expect(button).toHaveAttribute('aria-label', /floor plan \(JSON\)/);
  const got = await page.evaluate(async () => {
    const { card } = window.demo, asked = [], saved = [];
    HTMLAnchorElement.prototype.click = function () { saved.push([this.getAttribute('href'), this.download]); };
    const hass = card.hass;
    card.hass = { ...hass, callWS: async (msg) => { asked.push(msg); return { path: `${msg.path}&authSig=x` }; } };
    await card._download();
    // The integration says it keeps frames, in a message with the rooms; one without says it no longer does.
    card._onMap({ ...card._map, views: 1700000000 });
    const label = card.shadowRoot.querySelector('[data-download]').getAttribute('aria-label');
    await card._download();
    card._onMap({ ...Object.fromEntries(Object.entries(card._map).filter(([k]) => k !== 'views')) });
    const after = card.shadowRoot.querySelector('[data-download]').getAttribute('aria-label');
    card.hass = hass;
    return { asked, saved, label, after };
  });
  expect(got.saved[0][1]).toMatch(/^floor-plan-.*\.json$/);
  expect(got.label).toMatch(/frames, for a 3D model \(zip\)/);
  expect(got.asked).toEqual([{ type: 'auth/sign_path', path: '/api/dreame_vacuum_3d/house/vacuum.demo?fov=100&height=0.09&tilt=-8', expires: 60 }]);
  expect(got.saved[1]).toEqual(['/api/dreame_vacuum_3d/house/vacuum.demo?fov=100&height=0.09&tilt=-8&authSig=x', expect.stringMatching(/^house-.*\.zip$/)]);
  expect(got.after).toMatch(/floor plan \(JSON\)/);
});

test('on small cards the buttons, the sliders and the camera leave each other in sight', async ({ page }) => {
  const errors = await open(page, '&house=living-room&camera&lang=es');
  await page.waitForFunction(() => window.demo.card._scene.modelBox);
  await page.evaluate(() => window.demo.card._camera.toggle(true));
  // The window's size and the map's height: a dashboard's wide card, a column, phones, and the lowest cards.
  for (const [width, height] of [[1100, 420], [1100, 300], [1100, 200], [500, 420], [390, 420], [390, 300], [360, 800], [320, 420], [340, 200]]) {
    await page.setViewportSize({ width, height: 900 });
    const got = await page.evaluate(async (height) => {
      const root = window.demo.card.shadowRoot, map = root.querySelector('.viewport'), q = (s) => root.querySelector(s);
      map.style.height = `${height}px`;
      root.querySelectorAll('.tools button').forEach((b) => { b.hidden = false; });   // a robot that has them all
      // The camera's window glides to its new size: measured once it is there, however slow the machine.
      map.getBoundingClientRect();
      await Promise.all(q('.cam').getAnimations().map((a) => a.finished));
      const m = map.getBoundingClientRect(), names = ['.views', '.heights', '.tools', '.zoom', '.cam'], wrong = [];
      const box = Object.fromEntries(names.map((n) => [n, q(n).getBoundingClientRect()]));
      const inside = (a, b) => a.left >= b.left && a.top >= b.top && a.right <= b.right && a.bottom <= b.bottom;
      const whole = box['.cam'].width > m.width - 30 && box['.cam'].height > m.height - 30;   // it took the map: only its own buttons count
      for (const n of names) if (!inside(box[n], m)) wrong.push(`${n} leaves the map`);
      names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
        const [p, r] = [box[a], box[b]];
        if (whole && b === '.cam') return;
        if (p.left < r.right && r.left < p.right && p.top < r.bottom && r.top < p.bottom) wrong.push(`${a} under ${b}`);
      }));
      for (const b of root.querySelectorAll('.tools button, .zoom button, .views button, .cam-bar button')) {
        const r = b.getBoundingClientRect(), bar = b.closest('.seg, .cam');
        if (!b.offsetParent) continue;
        if (r.width < 28 || r.height < 28 || !inside(r, bar.getBoundingClientRect())) wrong.push(`${b.getAttribute('aria-label')} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      if (q('.heights input').getBoundingClientRect().height < 20) wrong.push('no slider left');
      return { whole, wrong };
    }, height);
    expect(got.wrong, `${width}x${height}`).toEqual([]);
    expect(got.whole, `${width}x${height}`).toBe(height < 260 || (width < 500 && height < 360));
  }
  expect(errors).toEqual([]);
});

test('the tips of the zoom\'s buttons fit in a narrow card', async ({ page }) => {
  await open(page, '&house=flat&lang=es&camera');
  await page.evaluate(() => window.demo.card._camera.toggle(true));
  for (const width of [1100, 400, 340]) {
    await page.setViewportSize({ width, height: 900 });
    const off = await page.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 100));
      const root = window.demo.card.shadowRoot, map = root.querySelector('.viewport').getBoundingClientRect();
      return [...root.querySelectorAll('.zoom button')].flatMap((b) => {
        const tip = getComputedStyle(b, '::after'), from = getComputedStyle(b).position === 'static' ? b.parentElement : b;
        const left = from.getBoundingClientRect().left + from.clientLeft + parseFloat(tip.left);
        const right = left + parseFloat(tip.width) + parseFloat(tip.paddingLeft) + parseFloat(tip.paddingRight);
        return left >= map.left && right <= map.right ? [] : [`${b.getAttribute('aria-label')}: ${Math.round(left - map.left)} to ${Math.round(right - map.left)} of ${Math.round(map.width)}`];
      });
    });
    expect(off, String(width)).toEqual([]);
  }
  // And over the camera's window, which opens just above the bar there.
  const above = await page.evaluate(() => {
    const root = window.demo.card.shadowRoot, z = (s) => Number(getComputedStyle(root.querySelector(s)).zIndex);
    root.querySelector('[data-zoom="in"]').focus({ focusVisible: true });
    return z('.zoom') > z('.cam');
  });
  expect(above).toBe(true);
});

test('a model that does not load leaves the robot\'s own map, where the model would be, and says why', async ({ page }) => {
  await page.route('**/*.glb', (route) => route.fulfill({ status: 404, body: 'gone' }));
  await open(page, '&house=living-room');
  const card = page.locator('dreame-vacuum-3d-card'), note = card.locator('.note');
  await expect(note).toHaveText(/^Could not load the 3D model, so this is the robot's own map\. .*404/);
  await run(page, 3);   // the next maps don't wipe it, nor does it cover the map
  await expect(note).toBeVisible();
  await expect(card.locator('.status')).toBeHidden();
  await expect(card.locator('.heights')).toBeHidden();
  const drawn = () => page.evaluate(() => {
    const { _scene: s, _config: c } = window.demo.card, dock = s.xf.point(...s.map.dock);
    s.camera.updateMatrixWorld();
    const seen = s._bounds().getCenter(s.controls.target.clone()).project(s.camera);
    return { map: s.mapGroup.children.length, off: Math.hypot(dock[0] - c.model.dock.position[0], dock[1] - c.model.dock.position[2]),
      centred: Math.abs(seen.x) < 0.5 && Math.abs(seen.y) < 0.5 };
  });
  await expect.poll(async () => (await drawn()).centred).toBe(true);
  const got = await drawn();
  expect(got.map).toBeGreaterThan(1);
  expect(got.off).toBeLessThan(0.001);   // so the camera's place and the pins kept with the model still show the same
  // The file is back, at another address: the model, its sliders, and no line under the map.
  await page.unroute('**/*.glb');
  await page.evaluate(() => { const { card } = window.demo, s = card._scene; s.setModel({ ...card._config.model, url: `${card._config.model.url}?again` }); });
  await page.waitForFunction(() => window.demo.card._scene.modelBox);
  await expect(note).toBeHidden();
  await expect(card.locator('.heights')).toBeVisible();
  expect((await page.evaluate(() => window.demo.card._scene.mapGroup.children.length))).toBe(0);
});

/**
 * From now on services answer only when `answer` says so, or fail then. The demo gives the card a new hass after each
 * one: that one waits too. What they were asked, as it was then, is in demo.held.
 */
const holdServices = (page) => page.evaluate(() => {
  const { card } = window.demo, held = window.demo.held = [], { set } = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(card), 'hass');
  const slow = (hass) => ({ ...hass, callService: (...args) => new Promise((yes, no) => {
    held.push({ data: structuredClone(args[2]), yes: () => yes(hass.callService(...args)), no });
  }) });
  Object.defineProperty(card, 'hass', { configurable: true, get: () => card._hass, set: (h) => { set.call(card, slow(h)); } });
  card._hass = slow(card._hass);
});
const answer = (page, error = null) => page.evaluate(async (error) => {
  for (const h of window.demo.held.splice(0)) if (error) h.no(new Error(error)); else h.yes();
  await new Promise((r) => setTimeout(r, 50));
}, error);

/** A message of the map as it is now, but for `change`. */
const sendMap = (page, change) => page.evaluate((change) => {
  const { path, ...map } = window.demo.sim.message();
  window.demo.card._onMap({ ...map, path, ...change });
}, change);

test('a cleaning whose path was not kept says so, and the list stays', async ({ page }) => {
  const errors = await open(page, '&house=flat&lang=es');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-history]').click();
  await card.locator('.panel .list button').first().waitFor();
  for (const path of [[], [{ mode: 'vacuum', points: [[0, 0]] }]]) {   // called off at the dock
    await page.evaluate((path) => {
      const { card } = window.demo, ws = card._hass.callWS;
      card._hass = { ...card._hass, callWS: async (m) => (m.type.endsWith('/path') ? { path, map_id: card._map.map_id, rooms: [] } : ws(m)) };
    }, path);
    await card.locator('.panel .list button').first().click();
    await expect(card.locator('.panel .msg')).toHaveText('El robot no guardó el recorrido de esa limpieza');
    await expect(card.locator('.panel .list')).toBeVisible();
    expect(await page.evaluate(() => window.demo.card._replaying ?? null)).toBeNull();
  }
  await page.waitForTimeout(400);
  expect(errors).toEqual([]);
});

test('another theme of the same kind recolours the scene too', async ({ page }) => {
  await open(page);
  const accent = () => page.evaluate(() => {
    const s = window.demo.card._scene;
    return [s.theme.accent, `#${s.robot.userData.ring.material.color.getHexString()}`];
  });
  expect(await accent()).toEqual(['#03a9f4', '#03a9f4']);
  await page.evaluate(() => {   // Home Assistant says so first, and paints the page right after
    const { card } = window.demo;
    card.hass = { ...card._hass, themes: { darkMode: false, theme: 'red' } };
    document.documentElement.style.setProperty('--primary-color', '#d81b60');
  });
  await expect.poll(accent).toEqual(['#d81b60', '#d81b60']);
  // The same colours again draw nothing anew.
  const same = await page.evaluate(() => {
    const { card } = window.demo, before = card._scene.thingGroup.children[0];
    card.hass = { ...card._hass, themes: { darkMode: false, theme: 'red' } };
    return card._scene.thingGroup.children[0] === before;
  });
  expect(same).toBe(true);
});

test('a browser that keeps nothing: the pin, the names and the sliders work while the page is open', async ({ page }) => {
  await page.addInitScript(() => {
    for (const f of ['getItem', 'setItem', 'removeItem']) Storage.prototype[f] = () => { throw new DOMException('no', 'SecurityError'); };
  });
  const errors = await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  const names = card.locator('[data-labels]'), pin = card.locator('[data-pin]');
  await names.click();
  expect(await page.evaluate(() => window.demo.card._scene.showLabels)).toBe(false);
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => {   // another page of the dashboard, and back
    const { card } = window.demo, at = card.parentElement;
    card.remove();
    at.append(card);
  });
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.demo.card._scene.showLabels)).toBe(false);
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await names.click();
  expect(await page.evaluate(() => window.demo.card._scene.showLabels)).toBe(true);
  expect(errors).toEqual([]);
});

test('a room that goes from the map while it is picked is no longer to clean', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), clean = card.locator('.panel .clean');
  const { ids, rooms } = await page.evaluate(() => ({ ids: Object.keys(window.demo.card._map.rooms), rooms: window.demo.card._map.rooms }));
  for (const id of ids.slice(0, 2)) await page.evaluate((id) => window.demo.card._scene.onRoomTap(id), id);
  await expect(clean).toHaveText('Clean 2 rooms');
  const { [ids[0]]: gone, ...left } = rooms;
  await sendMap(page, { rooms: left });
  await expect(clean).toHaveText(`Clean ${rooms[ids[1]].name}`);
  expect(await page.evaluate(() => window.demo.card._scene.selected)).toEqual([ids[1]]);
  const { [ids[1]]: gone2, ...rest } = left;
  await sendMap(page, { rooms: rest });
  await expect(card.locator('.panel')).toBeHidden();
  expect([gone.name, gone2.name].every(Boolean)).toBe(true);
});

test('an answer that comes late leaves alone what the panel shows by then', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), msg = card.locator('.panel .msg'), clean = card.locator('.panel .clean');
  const rooms = await page.evaluate(() => Object.keys(window.demo.card._map.rooms));
  const tap = (id) => page.evaluate((id) => window.demo.card._scene.onRoomTap(id), id);
  await holdServices(page);
  await card.locator('[data-station]').click();
  await card.locator('.panel .list button').first().click();
  await card.locator('[data-settings]').click();
  await answer(page);
  await expect(msg).toHaveText('Cleaning settings');
  await expect(msg).toHaveAttribute('data-error', 'false');

  // Clean, and another room tapped before the robot says yes: that one is what is left to clean.
  await card.locator('.panel .cancel').click();
  await tap(rooms[0]);
  await clean.click();
  await tap(rooms[1]);
  await expect(clean).toHaveText('Clean 2 rooms');
  expect(await page.evaluate(() => window.demo.held.map((h) => h.data.segments))).toEqual([[Number(rooms[0])]]);
  await answer(page);
  const name = await page.evaluate((id) => window.demo.card._map.rooms[id].name, rooms[1]);
  await expect(clean).toHaveText(`Clean ${name}`);
  await expect(clean).toBeEnabled();

  // A failure too: Home Assistant shows it by itself.
  await card.locator('.panel .cancel').click();
  await tap(rooms[0]);
  await clean.click();
  await card.locator('[data-settings]').click();
  await answer(page, 'no answer');
  await expect(msg).toHaveText('Cleaning settings');
});

test('a wall drawn while the others are being saved is still to save', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), clean = card.locator('.panel .clean');
  await card.locator('[data-restrict]').click();
  const draw = (y) => page.evaluate((y) => window.demo.card._scene.onRestriction('wall', [0, y, 1000, y]), y);
  await draw(0);
  await holdServices(page);
  await clean.click();
  await draw(500);
  const walls = await page.evaluate(() => [window.demo.held[0].data.walls.length, window.demo.card._restrict.draft.walls.length]);
  expect(walls[1] - walls[0]).toBe(1);
  await answer(page);
  await expect(clean).toHaveText('Save to the robot');
  await expect(clean).toBeEnabled();
  await card.locator('.panel .undo').click();   // back to what the robot has
  await expect(clean).toBeHidden();
});

test('a map without its dock: drawn by itself, or the model waits for it; lost for a while, it is where it was', async ({ page }) => {
  const errors = await open(page);
  const card = page.locator('dreame-vacuum-3d-card'), status = card.locator('.status');
  const drawn = () => page.evaluate(() => { const s = window.demo.card._scene; return [s.mapGroup.children.length > 0, s.robot.visible]; });
  await sendMap(page, { dock: null });
  await expect(status).toBeHidden();   // the same map: the dock is where it was
  expect(await page.evaluate(() => window.demo.card._map.dock?.length)).toBe(3);
  await sendMap(page, { dock: null, map_id: 77 });
  await expect(status).toHaveText('Waiting for the robot to say where its dock is: the 3D model is placed by it…');
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, model: undefined }); });
  await expect(status).toBeHidden();
  expect(await drawn()).toEqual([true, true]);
  await sendMap(page, { dock: null, robot: null, map_id: 78 });
  expect((await drawn())[0]).toBe(true);
  expect(errors).toEqual([]);
});

test('view: "" is 3D, and another language closes the drawer that was in the last one', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await page.evaluate(() => { const { card } = window.demo; card.setConfig({ ...card._config, view: '' }); });
  await expect(card.locator('[data-view="3d"]')).toHaveAttribute('aria-pressed', 'true');
  await card.locator('[data-settings]').click();
  await page.evaluate(() => { const { card } = window.demo; card.hass = { ...card._hass, locale: { language: 'es' }, language: 'es' }; });
  await expect(card.locator('.panel')).toBeHidden();
  await card.locator('[data-settings]').click();
  await expect(card.locator('.panel .msg')).toHaveText('Ajustes de limpieza');
});

// ---------- by keyboard, and for a screen reader ----------

/** What the card has the keyboard on, by a selector it matches, or null. */
const focused = (page, selector) => page.evaluate((sel) => !!window.demo.card.shadowRoot.activeElement?.matches(sel), selector);
const press = async (page, ...keys) => { for (const k of keys) await page.keyboard.press(k); };
const times = (n, key) => Array(n).fill(key);

test('by keyboard: the arrows move the map, with Shift they turn it, + zooms, and it is kept where it is left', async ({ page }) => {
  const errors = await open(page);
  const card = page.locator('dreame-vacuum-3d-card'), map = card.locator('canvas');
  const at = () => page.evaluate(() => { const { pos, target } = window.demo.card._scene.cameraAt(); return { pos, target, far: Math.hypot(...pos.map((v, i) => v - target[i])) }; });
  await expect(map).toHaveAttribute('role', 'application');
  await expect(map).toHaveAttribute('aria-label', /^Map of the house\. The arrows move it/);
  await expect(card.locator('.keys')).toBeHidden();
  await card.locator('[data-camera], [data-settings]').first().focus();
  await press(page, 'Tab');
  await expect(map).toBeFocused();   // after its tools
  await expect(card.locator('.keys')).toBeVisible();
  const first = await at();
  await press(page, 'ArrowRight');
  const moved = await at();
  expect(moved.target[0]).toBeGreaterThan(first.target[0] + 0.1);
  expect(moved.far).toBeCloseTo(first.far, 1);
  await press(page, 'Shift+ArrowRight');
  const turned = await at();
  expect(turned.target).toEqual(moved.target);
  expect(turned.pos[0]).toBeGreaterThan(moved.pos[0] + 0.1);
  await press(page, '+');
  expect((await at()).far).toBeLessThan(first.far * 0.9);
  // As when a hand moves it: the next time the card shows it from there.
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('dreame-vacuum-3d:camera:')))).toBe(true);
  // Following the robot, the arrows take the map from it.
  await card.locator('[data-follow]').click();
  await page.evaluate(() => window.demo.card._scene.focus());
  await press(page, 'ArrowLeft');
  await expect(card.locator('[data-follow]')).toHaveAttribute('aria-pressed', 'false');
  // A mouse on the map asks for no help with the keys.
  await map.click({ position: { x: 5, y: 200 } });
  await expect(card.locator('.keys')).toBeHidden();
  expect(errors).toEqual([]);
});

test('by keyboard: a zone from corner to corner, and a spot, on the floor under a cursor', async ({ page }) => {
  const errors = await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card'), said = card.locator('.said');
  const cursor = () => page.evaluate(() => { const s = window.demo.card._scene; return { cursor: s.cursor, corner: s.corner, drawn: s.cursorGroup.children.length }; });
  await card.locator('[data-zone]').focus();
  await press(page, 'Enter');
  expect(await focused(page, 'canvas')).toBe(true);   // on to the map, to draw
  await expect(card.locator('canvas')).toHaveAttribute('aria-label', /Enter sets one corner, then the other\.$/);
  await expect(card.locator('.places')).toBeHidden();
  const start = await cursor();
  expect(start.drawn).toBe(3);
  await press(page, 'Enter');
  await expect(said).toHaveText(/^From here: /);
  await press(page, ...times(4, 'ArrowRight'), ...times(3, 'ArrowUp'), 'Shift+ArrowUp');
  await expect(said).toHaveText(/^1 × 0\.8 m, /);
  expect((await cursor()).cursor).toEqual([start.cursor[0] + 1000, start.cursor[1] + 800]);   // in Plan, the map's own axes
  // Escape lets the corner go, and only then closes the drawer.
  await press(page, 'Escape');
  expect((await cursor()).corner).toBeNull();
  await expect(card.locator('.panel')).toBeVisible();
  await press(page, 'Enter', ...times(4, 'ArrowLeft'));
  await press(page, 'Enter');   // no zone yet: it is a line
  expect((await cursor()).corner).not.toBeNull();
  await press(page, ...times(2, 'ArrowDown'), 'Enter');
  await expect(card.locator('.panel .msg')).toHaveText('Zone of 1 × 0.5 m');
  await expect(said).toHaveText('Zone of 1 × 0.5 m');
  await press(page, 'Tab');   // the map, then the drawer
  expect(await focused(page, '.panel button')).toBe(true);
  await card.locator('.panel .clean').focus();
  await press(page, 'Enter');
  const { service, data } = await page.evaluate(() => window.demo.calls.at(-1));
  expect(service).toBe('vacuum_clean_zone');
  expect([data.zone[0][2] - data.zone[0][0], data.zone[0][3] - data.zone[0][1]]).toEqual([1000, 500]);
  await press(page, 'Escape');
  await expect(card.locator('.panel')).toBeHidden();
  expect((await cursor()).drawn).toBe(0);
  // A spot.
  await card.locator('[data-point]').focus();
  await press(page, 'Enter', 'ArrowUp', 'Enter');
  await expect(card.locator('.panel .clean')).toHaveText('Clean around it');
  expect(await page.evaluate(() => window.demo.card._point)).toEqual((await cursor()).cursor);
  expect(errors).toEqual([]);
});

test('by keyboard: the cursor goes where the arrows point from any side, and the map goes after it', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card');
  await card.locator('[data-zone]').focus();
  await press(page, 'Enter');
  // From four sides and between them: on the screen, right is to the right and up is up.
  const ways = await page.evaluate(async () => {
    const s = window.demo.card._scene, out = [];
    const at = () => { s.camera.updateMatrixWorld(); return s._spot(s.cursor).project(s.camera); };
    for (let turn = 0; turn < 8; turn++) {
      const { target } = s.controls, a = 0.1 + (turn * Math.PI) / 4;
      s.camera.position.set(target.x + 9 * Math.sin(a), target.y + 12, target.z + 9 * Math.cos(a));
      s.controls.update();
      s._centreCursor();
      const from = at();
      s._moveCursor([1, 0], 250);
      const right = at();
      s._moveCursor([0, 1], 250);
      const up = at();
      out.push([right.x > from.x, up.y > right.y]);
    }
    return out;
  });
  expect(ways).toEqual(Array(8).fill([true, true]));
  // Off the screen, the map follows; at the map's edge it stops.
  await page.evaluate(() => { const s = window.demo.card._scene; s.zoom(4); s._centreCursor(); });
  const before = await page.evaluate(() => window.demo.card._scene.cameraAt().target);
  await press(page, ...times(14, 'Shift+ArrowRight'), ...times(14, 'ArrowRight'));
  await expect.poll(() => page.evaluate(([x, , z]) => { const { target } = window.demo.card._scene.cameraAt(); return Math.hypot(target[0] - x, target[2] - z); }, before)).toBeGreaterThan(1);
  const [cursor, grid] = await page.evaluate(() => { const s = window.demo.card._scene; for (let i = 0; i < 100; i++) s._moveCursor([1, 0], 250); return [s.cursor, s.map.grid]; });
  expect(cursor[0]).toBeGreaterThanOrEqual(grid.left);
  expect(cursor[0]).toBeLessThanOrEqual(grid.left + grid.width * grid.size);
});

test('by keyboard: a virtual wall from end to end, and what is there picked with two Enters', async ({ page }) => {
  const errors = await open(page, '&house=flat&view=plan');
  const card = page.locator('dreame-vacuum-3d-card'), msg = card.locator('.panel .msg');
  await card.locator('[data-restrict]').focus();
  await press(page, 'Enter');
  expect(await focused(page, 'canvas')).toBe(true);
  const wall = card.locator('.panel [data-kind="wall"]');
  await wall.focus();
  await press(page, 'Enter');
  await expect(wall).toBeFocused();   // the same button still, pressed
  await expect(wall).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('canvas')).toHaveAttribute('aria-label', /one end, then the other\. Enter twice on the same spot/);
  await page.evaluate(() => window.demo.card._scene.focus());
  await press(page, 'Enter', ...times(4, 'ArrowRight'), 'Enter');
  const last = await page.evaluate(() => window.demo.card._restrict.draft.walls.at(-1));
  expect([Math.abs(last[2] - last[0]), last[3] - last[1]]).toEqual([1000, 0]);
  await press(page, 'Enter', 'Enter');   // on the wall's end: that wall
  await expect(msg).toHaveText('Virtual wall picked');
  expect(errors).toEqual([]);
});

test('the rooms and what the robot found, as a list: one Tab stop after the map, picked with Enter', async ({ page }) => {
  const errors = await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), places = card.locator('.places');
  await sendMap(page, { obstacles: [{ x: 1000, y: 1000, type: 'shoes', confidence: 90, photo: 'one', source: 'camera' }, { x: 1500, y: 1000, type: 'sock' }] });
  const rooms = await page.evaluate(() => Object.values(window.demo.card._map.rooms).map((r) => r.name));
  await expect(places.locator('button')).toHaveCount(rooms.length + 1);   // the sock has nothing to offer
  await expect(places).toHaveAttribute('aria-label', 'Rooms, and what the robot found');
  await expect(places.locator('button').last()).toHaveText(/^👟Shoes/);
  await page.evaluate(() => window.demo.card._scene.focus());
  await press(page, 'Tab');
  await expect(places.locator('button').first()).toBeFocused();
  await press(page, 'ArrowRight', 'Enter');
  await expect(places.locator('button').nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('.panel .clean')).toHaveText(`Clean ${rooms[1]}`);
  await expect(places.locator('button').nth(1)).toBeFocused();
  // A new map leaves the focus where it was, and a map without that room sends it to the first.
  await sendMap(page, { obstacles: [] });
  await expect(places.locator('button')).toHaveCount(rooms.length);
  await expect(places.locator('button').nth(1)).toBeFocused();
  await press(page, 'End');
  await expect(places.locator('button').last()).toBeFocused();
  await press(page, 'Enter', 'Tab');
  expect(await focused(page, '.panel button')).toBe(true);
  await press(page, 'Escape');   // closes the drawer, and back to the room it came from
  await expect(card.locator('.panel')).toBeHidden();
  await expect(places.locator('button').last()).toBeFocused();
  await expect(places.locator('[aria-pressed="true"]')).toHaveCount(0);
  await press(page, 'Shift+Tab', 'Tab');
  await expect(places.locator('button').last()).toBeFocused();   // its one Tab stop is where it was left
  expect(errors).toEqual([]);
});

test('the focus stays in the card when what had it goes: a replay, Close, the camera, an answer on its way', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), history = card.locator('[data-history]');
  await history.focus();
  await press(page, 'Enter');
  await expect(card.locator('.panel')).toBeFocused();   // chosen with the keyboard: on to the drawer
  await card.locator('.panel .list button:enabled').first().focus();
  await press(page, 'Enter');
  await expect(card.locator('.panel .cancel')).toHaveText('Live');
  await expect(card.locator('.panel .cancel')).toBeFocused();
  await press(page, 'Enter');
  await expect(history).toBeFocused();
  // The dock's button is off until the dock answers, and has the focus again then.
  await card.locator('[data-station]').focus();
  await press(page, 'Enter');
  const empty = card.locator('.panel .list button').first();
  await empty.focus();
  await holdServices(page);
  await press(page, 'Enter');
  await expect(empty).toBeDisabled();
  await page.waitForTimeout(200);
  await answer(page);
  await expect(empty).toBeFocused();
  // Cleaning a room: the button that started it goes, Close is there.
  await press(page, 'Escape');
  await expect(card.locator('[data-station]')).toBeFocused();
  // A click elsewhere on the page meanwhile keeps its place.
  await card.locator('.places button').first().focus();
  await press(page, 'Enter');
  await card.locator('.panel .clean').focus();
  await press(page, 'Enter');   // held too
  await page.locator('.controls button').first().focus();
  await answer(page);
  await expect(card.locator('.panel .clean')).toBeHidden();
  await expect(page.locator('.controls button').first()).toBeFocused();
});

test('the camera by keyboard: Escape makes it small, then closes it, and the focus goes back to its button', async ({ page }) => {
  await open(page, '&camera');
  const card = page.locator('dreame-vacuum-3d-card'), button = card.locator('[data-camera]'), cam = card.locator('.cam');
  await button.focus();
  await press(page, 'Enter');
  await expect(cam).toBeVisible();
  await expect(cam.locator('canvas').first()).toHaveAttribute('role', 'img');
  await expect(cam.locator('[data-cam="close"]')).toHaveAttribute('title', 'Close');
  await cam.locator('[data-cam="expand"]').focus();
  await press(page, 'Enter');
  await expect(cam).toHaveAttribute('data-expanded', 'true');
  await press(page, 'Escape');
  await expect(cam).toHaveAttribute('data-expanded', 'false');
  await press(page, 'Escape');
  await expect(cam).toBeHidden();
  await expect(button).toBeFocused();
  await press(page, 'Enter');
  await cam.locator('[data-cam="close"]').focus();
  await press(page, 'Enter');
  await expect(button).toBeFocused();
});

test('what the drawer says is read out: a region that is always there, and empty with nothing open', async ({ page }) => {
  await open(page, '&house=flat');
  const card = page.locator('dreame-vacuum-3d-card'), said = card.locator('.said');
  await expect(said).toHaveAttribute('role', 'status');
  await expect(said).toHaveText('');
  await card.locator('[data-history]').click();
  await expect(said).toHaveText('Last cleanings: tap one to watch it again');
  await card.locator('.panel .cancel').click();
  await expect(said).toHaveText('');
  // What the AI makes of a photo, once it has looked.
  await page.evaluate(() => {
    const { card } = window.demo, ws = card._hass.callWS;
    card._hass = { ...card._hass, callWS: async (m) => (m.type.endsWith('/ai/obstacle') ? { thing: 'Slippers', description: 'by the sofa', pick_up: true } : ws(m)) };
  });
  await sendMap(page, { obstacles: [{ x: 1000, y: 1000, type: 'shoes', photo: 'one' }] });
  await card.locator('.places button').last().evaluate((b) => b.click());
  await expect(said).toHaveText('Slippers — by the sofa. to pick up');
});

for (const theme of ['light', 'dark']) {
  test(`every word of the card can be read on what is under it, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });   // no colour half-way to another
    await open(page, `&house=flat&theme=${theme}`);
    const card = page.locator('dreame-vacuum-3d-card');
    await sendMap(page, { obstacles: [{ x: 1000, y: 1000, type: 'pet_waste' }, { x: 2500, y: 1500, type: 'shoes' }] });
    for (const tag of [0, 1]) await expect(card.locator('.thing').nth(tag)).toBeVisible();   // the next frame puts them there
    /** Those of `selectors` that show and stand out less than WCAG AA asks (4.5 to 1; 3 the icons), over what is painted under them. */
    const faint = (selectors) => page.evaluate((selectors) => {
      const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const paint = (color) => { c.fillStyle = color; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
      const light = (p) => p.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((l, v, i) => l + v * [0.2126, 0.7152, 0.0722][i], 0);
      const root = window.demo.card.shadowRoot, out = [];
      for (const sel of selectors) {
        const all = [...root.querySelectorAll(sel)].filter((el) => el.getClientRects().length && !el.closest(':disabled'));
        if (!all.length) out.push(`${sel}: none`);
        for (const el of all) {
          const under = [];
          for (let e = el; e && e !== root; e = e.parentElement) under.unshift(getComputedStyle(e).backgroundColor);
          paint(getComputedStyle(document.documentElement).getPropertyValue('--card-background-color'));
          let bg;
          for (const color of under) bg = paint(color);
          const fg = paint(getComputedStyle(el).color), [a, b] = [light(bg), light(fg)].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05), need = el.querySelector('svg') && !el.textContent.trim() ? 3 : 4.5;
          if (ratio < need) out.push(`${sel} "${el.textContent.trim().slice(0, 20)}": ${ratio.toFixed(2)}`);
        }
      }
      return out;
    }, selectors);
    expect(await faint(['.title', '.head .chip', '.ctl button', '.views button', '.zoom button', '.tools button', '.room', '.room[data-current="true"]', '.thing', '.thing[data-warn="true"]', '.routines button'])).toEqual([]);
    await card.locator('[data-history]').click();
    await expect(card.locator('.panel .list button').first()).toBeVisible();
    await card.locator('.coverage').click();
    await expect(card.locator('.coverage')).toHaveAttribute('aria-pressed', 'true');
    expect(await faint(['.panel .msg', '.panel .list button:enabled .when', '.panel .list .what', '.coverage', '.cancel'])).toEqual([]);
    await card.locator('[data-settings]').click();
    expect(await faint(['.opts .name', '.opts .row button:enabled'])).toEqual([]);
    await page.evaluate(() => { const { card } = window.demo; card._pick(Object.keys(card._map.rooms)[0]); });
    await page.evaluate(() => { const { msg } = window.demo.card._els; msg.dataset.error = 'true'; msg.textContent = 'It did not go'; });
    expect(await faint(['.panel .msg', '.panel .primary', '.panel .second', '.panel .tune'])).toEqual([]);
  });
}

test('less motion: the map does not glide on, and nothing on it moves for show', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '&house=flat');
  await page.evaluate(() => { const { sim, card } = window.demo; sim.clean(Object.keys(card._map.rooms).map(Number)); });
  await run(page, 20);
  const seen = () => page.evaluate(() => {
    const s = window.demo.card._scene, { ring, brushes } = s.robot.userData;
    return { damping: s.controls.enableDamping, specks: s.effects.specks.visible, ring: ring.scale.x, brush: brushes[0].rotation.y, cleaning: ring.visible };
  });
  await expect.poll(async () => (await seen()).cleaning).toBe(true);
  const first = await seen();
  expect(first).toMatchObject({ damping: false, specks: false, ring: 1 });
  await page.waitForTimeout(400);
  expect(await seen()).toEqual(first);
  // Follow goes there at once.
  await page.locator('dreame-vacuum-3d-card [data-follow]').click();
  await expect.poll(() => page.evaluate(() => window.demo.card._scene.tween)).toBeNull();
});

test('in Spanish: one wall, two walls; the plan and the 3D by their names; a photo without its icon', async ({ page }) => {
  await open(page, '&house=flat&view=plan&lang=es');
  const card = page.locator('dreame-vacuum-3d-card'), msg = card.locator('.panel .msg');
  await expect(card.locator('[data-pin]')).toHaveAttribute('aria-label', 'Que el plano se vea así');
  await card.locator('[data-restrict]').click();
  await expect(msg).toContainText('1 prohibida, 1 sin fregar, 1 pared');
  await page.evaluate(() => { const { card } = window.demo; card._addRestriction('wall', [0, 0, 1000, 0]); card._addRestriction('no_go', [0, 0, 1000, 1000]); });
  await expect(msg).toContainText('2 prohibidas, 1 sin fregar, 2 paredes');
  // A routine with a room the map doesn't have.
  const title = (rooms) => page.evaluate((rooms) => {
    const { card } = window.demo;
    card.setConfig({ ...card._config, model: undefined, routines: [{ rooms }] });
    return card.shadowRoot.querySelector('[data-routine]').title;
  }, rooms);
  expect(await title(['Nada'])).toBe('No está en el mapa: Nada');
  expect(await title(['Nada', 'Tampoco'])).toBe('No están en el mapa: Nada, Tampoco');
  await page.evaluate(() => {
    const { card } = window.demo, ws = card._hass.callWS, dot = document.createElement('canvas').toDataURL();
    card._hass = { ...card._hass, callWS: async (m) => (m.path?.includes('/obstacle_photo/') ? { path: dot } : ws(m)) };
  });
  await sendMap(page, { obstacles: [{ x: 1000, y: 1000, type: 'pet_waste', photo: 'one' }] });
  await card.locator('.panel .cancel').click();
  await card.locator('.places button').last().evaluate((b) => b.click());
  await expect(msg).toHaveText('💩 Caca de mascota: el robot lo evita');
  await expect(card.locator('.panel .photo')).toHaveAttribute('alt', 'La foto que hizo el robot: Caca de mascota');
});
