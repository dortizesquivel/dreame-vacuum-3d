import { LiveCamera } from './camera.js';
import { margins } from './margins.js';
import { appendPath, normalizeModel, roomAt, routineRooms } from './model.js';
import { EYE, VacuumScene, rectCorners } from './scene.js';
import { readTheme, readableColors } from './theme.js';
import { thingIcon, thingLabel, thingName } from './things.js';

const DOMAIN = 'dreame_vacuum_3d';
// What a robot offers, in the map's messages with the rooms: room edits, the AI, camera frames for a 3D model.
const FLAGS = ['room_edits', 'ai', 'views'];
const ZOOM_STEP = 1.4;
// Where the person left the camera, per robot and per browser: the card shows the map from there when it comes back.
const cameraKey = (entity) => `dreame-vacuum-3d:camera:${entity}`;
// How tall the model's walls and its furniture are drawn (%), per robot and per browser, as the sliders under the views left them.
const heightKeys = { walls: (entity) => `dreame-vacuum-3d:walls:${entity}`, furniture: (entity) => `dreame-vacuum-3d:furniture:${entity}` };
// Where 3D and Plan show the map, as saved with the pin: { '3d': { view, pos, target }, plan: … }; without one, framed.
const homesKey = (entity) => `dreame-vacuum-3d:homes:${entity}`;
// Whether the rooms' names show, as the button left them; without it, as the card's `labels` says.
const labelsKey = (entity) => `dreame-vacuum-3d:labels:${entity}`;
const REPLAY_SPEED = 20;     // a past cleaning plays this many times faster than the robot went
const COVERAGE = 5;          // the coverage shows this many past cleanings
const MAX_ZONES = 10;        // the robot cleans at most this many zones in one task
// What the robot does that gets a tag over it, by its state sensor's value (the integration's DreameVacuumState).
const BADGES = {
  charging: '⚡', smart_charging: '⚡',
  washing: '🫧', washing_paused: '🫧', clean_add_water: '🫧', returning_to_wash: '🫧',
  drying: '💨', auto_emptying: '🗑️', emptying: '🗑️', returning_auto_empty: '🗑️',
  paused: '⏸️', error: '⚠️',
};
const ICONS = {   // Material Design Icons
  start: 'M8,5.14V19.14L19,12.14L8,5.14Z',
  pause: 'M14,19H18V5H14M6,19H10V5H6V19Z',
  dock: 'M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z',
  zone: 'M3,3H9V5H5V9H3V3M15,3H21V9H19V5H15V3M3,15H5V19H9V21H3V15M19,15H21V21H15V19H19V15M8,8H16V16H8V8Z',
  point: 'M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z',
  settings: 'M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z',
  station: 'M8,2H16A2,2 0 0,1 18,4V11.5H6V4A2,2 0 0,1 8,2M10,5V7H14V5H10M12,13A4.5,4.5 0 0,1 16.5,17.5A4.5,4.5 0 0,1 12,22A4.5,4.5 0 0,1 7.5,17.5A4.5,4.5 0 0,1 12,13Z',   // the dock's tower, the robot at its foot
  camera: 'M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z',
  // mdi:cancel, a no-entry sign: the no-go zones and walls
  restrict: 'M12 2C17.5 2 22 6.5 22 12S17.5 22 12 22 2 17.5 2 12 6.5 2 12 2M12 4C10.1 4 8.4 4.6 7.1 5.7L18.3 16.9C19.3 15.5 20 13.8 20 12C20 7.6 16.4 4 12 4M16.9 18.3L5.7 7.1C4.6 8.4 4 10.1 4 12C4 16.4 7.6 20 12 20C13.9 20 15.6 19.4 16.9 18.3Z',
  plus: 'M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z',
  minus: 'M19,13H5V11H19V13Z',
  walls: 'M3,16H12V21H3V16M2,10H8V15H2V10M9,10H15V15H9V10M16,10H22V15H16V10M13,16H21V21H13V16M3,4H11V9H3V4M12,4H21V9H12V4Z',
  furniture: 'M21 9V7C21 5.35 19.65 4 18 4H14C13.23 4 12.53 4.3 12 4.78C11.47 4.3 10.77 4 10 4H6C4.35 4 3 5.35 3 7V9C1.35 9 0 10.35 0 12V17C0 18.65 1.35 20 3 20V22H5V20H19V22H21V20C22.65 20 24 18.65 24 17V12C24 10.35 22.65 9 21 9M14 6H18C18.55 6 19 6.45 19 7V9.78C18.39 10.33 18 11.12 18 12V14H13V7C13 6.45 13.45 6 14 6M5 7C5 6.45 5.45 6 6 6H10C10.55 6 11 6.45 11 7V14H6V12C6 11.12 5.61 10.33 5 9.78V7M22 17C22 17.55 21.55 18 21 18H3C2.45 18 2 17.55 2 17V12C2 11.45 2.45 11 3 11S4 11.45 4 12V16H20V12C20 11.45 20.45 11 21 11S22 11.45 22 12V17Z',
  look: 'M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z',
  full: 'M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z',
  unfull: 'M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z',
  download: 'M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z',
  pin: 'M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12M8.8,14L10,12.8V4H14V12.8L15.2,14H8.8Z',
  label: 'M16,17H5V7H16L19.55,12M17.63,5.84C17.27,5.33 16.67,5 16,5H5A2,2 0 0,0 3,7V17A2,2 0 0,0 5,19H16C16.67,19 17.27,18.66 17.63,18.15L22,12L17.63,5.84Z',
  history: 'M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3',
};
const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"></path></svg>`;
// A disc with a play triangle cut out of it, as a CSS mask: the disc takes the theme's accent.
const PLAY = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M12,2A10,10 0 1,0 12,22A10,10 0 1,0 12,2ZM10,8V16L16,12Z'/%3E%3C/svg%3E")`;

// The cleaning settings: the robot's select entities by translation key. A level row draws a meter, its options in order.
const SETTINGS = [
  { key: 'cleaning_mode', label: 'mode' },
  { key: 'suction_level', label: 'suction', level: true, off: ['mopping'] },
  { key: 'water_volume', label: 'water', level: true, off: ['sweeping'] },
];
const MOPPING = ['mopping', 'sweeping_and_mopping', 'mopping_after_sweeping'];
// The dock's actions: the integration's buttons by translation key. While the dock washes or dries, its stop takes the place
// of its start (by the robot's state sensor's value).
const STATION = [
  { key: 'empty', label: 'empty', icon: '🗑️' },
  { key: 'wash_mop', label: 'wash', icon: '🫧', stop: 'stop_washing', stopLabel: 'stopWash',
    busy: ['washing', 'washing_paused', 'clean_add_water'] },
  { key: 'dry_mop', label: 'dry', icon: '💨', stop: 'stop_drying', stopLabel: 'stopDry', busy: ['drying'] },
];

const STRINGS = {
  en: {
    noEntity: 'Set "entity" to a vacuum from Dreame Vacuum 3D.',
    waiting: 'Waiting for the map…',
    noMap: 'This version of the integration does not send the map yet.',
    noDock: "Waiting for the robot to say where its dock is: the 3D model is placed by it…",
    noWebgl: 'This browser cannot draw 3D (WebGL).',
    modelError: "Could not load the 3D model, so this is the robot's own map. {error}",
    view3d: '3D', plan: 'Plan', follow: 'Follow', look: 'Look closer', download: "Download the robot's floor plan (JSON)",
    downloadFrames: "Download the robot's floor plan and its camera's frames, for a 3D model (zip)",
    clean: 'Clean {room}', cancel: 'Cancel', close: 'Close', started: 'Cleaning {room}', failed: 'Could not start: {error}',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', full: 'Full screen', unfull: 'Leave full screen', walls: 'Wall height', furniture: 'Furniture height',
    pin3d: 'Show 3D like this', pinPlan: 'Show Plan like this',
    unpin3d: '3D frames the whole house again', unpinPlan: 'Plan frames the whole house again', labelsOn: 'Show the rooms\' names', labelsOff: 'Hide the rooms\' names', missing: 'Not on the map: {rooms}',
    start: 'Start', pause: 'Pause', dock: 'Back to the dock', commandFailed: 'The robot did not take it: {error}',
    zone: 'Draw zones to clean', drawZone: 'Drag on the floor to draw a zone; draw more to clean them all', zoneSize: 'Zone of {w} × {h} m',
    cleanZone: 'Clean the zone', theZone: 'the zone', zones: '{n} zones: {sizes}', cleanZones: 'Clean {n} zones', theZones: '{n} zones',
    photoOf: 'The robot\'s photo of the {thing}',
    cameraMargins: 'The room it left around obstacles', passedAt: 'It went by {cm} cm from it.',
    aiLooking: 'Looking at the photo…', aiPickUp: 'to pick up', aiPetWaste: 'a pet\'s mess', aiGoOver: 'it can go over it',
    aiSeenHere: 'Seen here {when}', aiUnder: 'under furniture', aiFrameOf: 'What the robot saw in {room}',
    restrict: 'No-go zones and virtual walls', no_go: 'No-go zone', no_mop: 'No-mop zone', wall: 'Virtual wall',
    drawRestrict: 'Drag on the floor to draw a {kind}; tap one to delete it',
    count_no_go: ['{n} no-go', '{n} no-go'], count_no_mop: ['{n} no-mop', '{n} no-mop'], count_walls: ['{n} wall', '{n} walls'], restrictPicked: '{kind} picked',
    deleteIt: 'Delete', save: 'Save to the robot', saved: 'Saved: the robot keeps to them now', undoChange: 'Undo',
    saveFailed: 'Could not save them: {error}',
    merge: 'Merge them', mergeHow: '{a} and {b} become one room, {a}', split: 'Split it',
    splitHow: 'Draw a line across {room}, from wall to wall', splitHere: 'Split {room}', editFailed: 'The robot could not do it: {error}',
    undo: 'Undo the last zone', maxZones: 'At most {n} zones', rooms: 'In this order: {rooms}', cleanRooms: 'Clean {n} rooms',
    history: 'Past cleanings', noHistory: 'No cleanings yet', lastCleanings: 'Last cleanings: tap one to watch it again',
    coverage: 'Coverage', live: 'Live', replaying: 'Replaying {when}, ×{speed}', replayed: 'Replayed {when}',
    otherMap: 'That cleaning was on another map', noReplay: 'Could not get that cleaning: {error}', emptyReplay: 'The robot kept no path of that cleaning', whole: 'the whole house',
    settings: 'Cleaning settings', mode: 'Mode', suction: 'Suction', water: 'Water', repeats: 'Passes',
    nextCleaning: 'The mode changes on the next cleaning', fitMop: 'Fit the mop pads to mop', noSettings: 'This robot has no cleaning settings to change',
    station: 'Dock: empty the bin, wash or dry the mop', stationTitle: 'The dock', empty: 'Empty the dust bin', wash: 'Wash the mop',
    stopWash: 'Stop washing the mop', dry: 'Dry the mop', stopDry: 'Stop drying the mop', sending: '{action}…', sent: '{action}: sent to the dock',
    point: 'Pick a spot: clean around it or send the robot there', pickPoint: 'Tap the floor to pick a spot',
    spotPicked: 'A spot in {room}', spotFloor: 'A spot on the floor', spot: 'Clean around it', goHere: 'Go here',
    theSpot: 'around the spot', going: 'On its way to the spot',
    ignore: 'Ignore it', avoid: 'Avoid it again', ignored: '{thing}: the robot goes over it', avoided: '{thing}: the robot avoids it',
    camera: "The robot's camera, live", cameraLive: 'Live', cameraExpand: 'Enlarge', cameraShrink: 'Make smaller',
    cameraMarks: 'What the robot knows, over the picture',
    cameraConnecting: 'Connecting to the camera…', cameraLost: 'The camera stopped; trying again…',
    cameraOff: "Turn on the live camera in the integration's options.",
    cameraNoStream: "The robot's camera isn't streaming: turn it on in Valetudo (Robot settings → Misc → Camera).",
    cameraNotValetudo: 'Only a robot on Valetudo has a live camera.',
    roomNames: 'The rooms\' names', places: 'Rooms, and what the robot found',
    mapKeys: 'Map of the house. The arrows move it, with Shift they turn it; + and − zoom.',
    pointKeys: 'The arrows move the cursor over the floor, with Shift in small steps. Enter picks the spot.',
    zoneKeys: 'The arrows move the cursor over the floor, with Shift in small steps. Enter sets one corner, then the other.',
    wallKeys: 'The arrows move the cursor over the floor, with Shift in small steps. Enter sets one end, then the other.',
    tapKeys: 'Enter twice on the same spot picks what is there.', fromHere: 'From here: {place}',
  },
  es: {
    noEntity: 'Pon en "entity" una aspiradora de Dreame Vacuum 3D.',
    waiting: 'Esperando al mapa…',
    noMap: 'Esta versión de la integración aún no envía el mapa.',
    noDock: 'Esperando a que el robot diga dónde está su base: el modelo 3D se coloca con ella…',
    noWebgl: 'Este navegador no puede dibujar en 3D (WebGL).',
    modelError: 'No se pudo cargar el modelo 3D: se ve el plano del robot. {error}',
    view3d: '3D', plan: 'Plano', follow: 'Seguir', look: 'Ver de cerca', download: 'Descargar el plano del robot (JSON)',
    downloadFrames: 'Descargar el plano del robot y las fotos de su cámara, para un modelo 3D (zip)',
    clean: 'Limpiar {room}', cancel: 'Cancelar', close: 'Cerrar', started: 'Limpiando {room}', failed: 'No se pudo empezar: {error}',
    zoomIn: 'Acercar', zoomOut: 'Alejar', full: 'Pantalla completa', unfull: 'Salir de pantalla completa', walls: 'Altura de las paredes', furniture: 'Altura de los muebles',
    pin3d: 'Que el 3D se vea así', pinPlan: 'Que el plano se vea así',
    unpin3d: 'Que el 3D vuelva a mostrar toda la casa', unpinPlan: 'Que el plano vuelva a mostrar toda la casa', labelsOn: 'Mostrar los nombres de los cuartos', labelsOff: 'Ocultar los nombres de los cuartos', missing: ['No está en el mapa: {rooms}', 'No están en el mapa: {rooms}'],
    start: 'Empezar', pause: 'Pausar', dock: 'Volver a la base', commandFailed: 'El robot no lo aceptó: {error}',
    zone: 'Dibujar zonas para limpiar', drawZone: 'Arrastra sobre el suelo para dibujar una zona; dibuja más para limpiarlas todas', zoneSize: 'Zona de {w} × {h} m',
    cleanZone: 'Limpiar la zona', theZone: 'la zona', zones: '{n} zonas: {sizes}', cleanZones: 'Limpiar {n} zonas', theZones: '{n} zonas',
    photoOf: 'La foto que hizo el robot: {thing}',
    cameraMargins: 'El espacio que deja alrededor de los obstáculos', passedAt: 'Pasó a {cm} cm.',
    aiLooking: 'Mirando la foto…', aiPickUp: 'para recoger', aiPetWaste: 'caca de mascota', aiGoOver: 'puede pasar por encima',
    aiSeenHere: 'Visto aquí {when}', aiUnder: 'bajo un mueble', aiFrameOf: 'Lo que vio el robot en {room}',
    restrict: 'Zonas prohibidas y paredes virtuales', no_go: 'Zona prohibida', no_mop: 'Zona sin fregar', wall: 'Pared virtual',
    drawRestrict: 'Arrastra en el suelo para dibujar: {kind}; toca una para borrarla',
    count_no_go: ['{n} prohibida', '{n} prohibidas'], count_no_mop: ['{n} sin fregar', '{n} sin fregar'], count_walls: ['{n} pared', '{n} paredes'], restrictPicked: '{kind} seleccionada',
    deleteIt: 'Borrar', save: 'Guardar en el robot', saved: 'Guardado: el robot ya las respeta', undoChange: 'Deshacer',
    saveFailed: 'No se han podido guardar: {error}',
    merge: 'Unirlas', mergeHow: '{a} y {b} pasan a ser una sola habitación, {a}', split: 'Dividirla',
    splitHow: 'Dibuja una línea que cruce {room} de pared a pared', splitHere: 'Dividir {room}', editFailed: 'El robot no ha podido: {error}',
    undo: 'Deshacer la última zona', maxZones: 'Como mucho {n} zonas', rooms: 'En este orden: {rooms}', cleanRooms: 'Limpiar {n} habitaciones',
    history: 'Limpiezas anteriores', noHistory: 'Aún no hay limpiezas', lastCleanings: 'Últimas limpiezas: toca una para verla otra vez',
    coverage: 'Cobertura', live: 'En directo', replaying: 'Repitiendo {when}, ×{speed}', replayed: 'Repetida {when}',
    otherMap: 'Esa limpieza fue en otro mapa', noReplay: 'No se pudo traer esa limpieza: {error}', emptyReplay: 'El robot no guardó el recorrido de esa limpieza', whole: 'toda la casa',
    settings: 'Ajustes de limpieza', mode: 'Modo', suction: 'Succión', water: 'Agua', repeats: 'Pasadas',
    nextCleaning: 'El modo cambia en la próxima limpieza', fitMop: 'Pon las mopas para fregar', noSettings: 'Este robot no tiene ajustes de limpieza que cambiar',
    station: 'Base: vaciar el depósito, lavar o secar la mopa', stationTitle: 'La base', empty: 'Vaciar el depósito', wash: 'Lavar la mopa',
    stopWash: 'Parar el lavado de la mopa', dry: 'Secar la mopa', stopDry: 'Parar el secado de la mopa', sending: '{action}…', sent: '{action}: enviado a la base',
    point: 'Elegir un punto: limpiar alrededor o mandar el robot allí', pickPoint: 'Toca el suelo para elegir un punto',
    spotPicked: 'Un punto en {room}', spotFloor: 'Un punto del suelo', spot: 'Limpiar alrededor', goHere: 'Ir aquí',
    theSpot: 'alrededor del punto', going: 'De camino al punto',
    ignore: 'Ignorarlo', avoid: 'Volver a evitarlo', ignored: '{thing}: el robot pasa por encima', avoided: '{thing}: el robot lo evita',
    camera: 'La cámara del robot, en directo', cameraLive: 'En directo', cameraExpand: 'Agrandar', cameraShrink: 'Reducir',
    cameraMarks: 'Lo que sabe el robot, sobre la imagen',
    cameraConnecting: 'Conectando con la cámara…', cameraLost: 'La cámara se ha cortado; reintentando…',
    cameraOff: 'Activa la cámara en directo en las opciones de la integración.',
    cameraNoStream: 'La cámara del robot no está emitiendo: actívala en Valetudo (Ajustes del robot → Varios → Cámara).',
    cameraNotValetudo: 'Solo un robot con Valetudo tiene cámara en directo.',
    roomNames: 'Los nombres de los cuartos', places: 'Cuartos, y lo que ha encontrado el robot',
    mapKeys: 'Mapa de la casa. Las flechas lo mueven, con Mayús lo giran; + y − acercan y alejan.',
    pointKeys: 'Las flechas mueven el cursor por el suelo, con Mayús a pasos cortos. Intro elige el punto.',
    zoneKeys: 'Las flechas mueven el cursor por el suelo, con Mayús a pasos cortos. Intro marca una esquina y después la otra.',
    wallKeys: 'Las flechas mueven el cursor por el suelo, con Mayús a pasos cortos. Intro marca un extremo y después el otro.',
    tapKeys: 'Intro dos veces en el mismo sitio elige lo que haya ahí.', fromHere: 'Desde aquí: {place}',
  },
};

const STYLE = `
  /* Every colour comes from the Home Assistant theme: a surface, two neutral fills, a tint of the accent and a glass for
     what floats over the map. */
  :host { display: block;
    --dv-surface: var(--ha-card-background, var(--card-background-color, #fff));
    --dv-fill: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    --dv-fill-hover: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    --dv-tonal: color-mix(in srgb, var(--primary-color) 16%, transparent);
    --dv-glass: color-mix(in srgb, var(--dv-surface) 80%, transparent);
    /* The accent, the red and the softer text as they can be read: the card works them out from the theme (readableColors). */
    --dv-accent: var(--primary-color); --dv-accent-text: var(--primary-color); --dv-soft: var(--secondary-text-color);
    --dv-error: var(--error-color, #db4437); --dv-error-text: var(--error-color, #db4437);
    --dv-ease: cubic-bezier(.2, .8, .2, 1); --dv-play: ${PLAY}; }
  ha-card { overflow: hidden; }
  /* Full screen: a popover over the whole page, whatever the dashboard puts around the card. The map takes the height the
     header, the drawer and the routines leave, and never less than a low card's. */
  ha-card[data-full] { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; box-sizing: border-box;
    width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0; border-radius: 0; transition: none;
    color: var(--primary-text-color); background: var(--dv-surface); touch-action: none;
    padding: var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) var(--safe-area-inset-right, env(safe-area-inset-right, 0px))
      var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) var(--safe-area-inset-left, env(safe-area-inset-left, 0px)); }
  ha-card[data-full]::backdrop { background: var(--primary-background-color, #fff); }   /* under a see-through card */
  ha-card[data-full] > :is(.head, .note) { flex: none; }
  ha-card[data-full] > .viewport { flex: 1 0 200px; height: auto !important; }
  ha-card[data-full] > :is(.panel, .routines) { flex: 0 1 auto; max-height: 50%; box-sizing: border-box; overflow-y: auto;
    overscroll-behavior: contain; touch-action: pan-y; }
  /* A phone lying down: an open drawer needs the routines' height. */
  @media (max-height: 500px) { ha-card[data-full] > .panel:not([hidden]) ~ .routines { display: none; } }
  button { -webkit-tap-highlight-color: transparent; }
  :is(button, input, canvas, .panel):focus-visible { outline: 2px solid var(--dv-accent-text); outline-offset: 2px; }
  :is(canvas, .panel):focus-visible { outline-offset: -3px; }
  :is(canvas, .panel):focus:not(:focus-visible) { outline: none; }
  [hidden] { display: none !important; }
  .said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }   /* for screen readers */

  /* The header: who and how it is on the left, what to tell it on the right. */
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 12px 12px 16px; min-height: 40px; }
  .about { display: grid; gap: 2px; min-width: 0; }
  .title { font-size: 16px; font-weight: 500; line-height: 1.3; color: var(--primary-text-color); min-width: 0; overflow: hidden;
    text-overflow: ellipsis; white-space: nowrap; }
  /* On a narrow card what it is doing ends in an ellipsis; the battery always shows. */
  .chip { display: flex; align-items: center; min-width: 0; white-space: nowrap; font-size: 13px; line-height: 1.4;
    color: var(--dv-soft); font-variant-numeric: tabular-nums; }
  .chip[hidden] { display: none; }
  .chip .what { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .chip .bat { flex: none; }
  .chip .bat:empty { display: none; }
  .chip .what:not(:empty) + .bat::before { content: "·"; margin: 0 .4em; }
  .chip::before { content: ""; flex: none; margin-right: 7px; width: 8px; height: 8px; border-radius: 50%;
    background: var(--dv-soft); opacity: .6; }
  .chip[data-active="true"]::before { background: var(--primary-color); opacity: 1; animation: dv-pulse 2s ease-out infinite; }
  .chip[data-warn="true"] { color: var(--dv-error-text); }
  .chip[data-warn="true"]::before { background: var(--error-color, #db4437); opacity: 1; animation: none; }
  @keyframes dv-pulse { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary-color) 55%, transparent); }
    70%, to { box-shadow: 0 0 0 6px transparent; } }
  .ctl { display: flex; gap: 8px; flex: none; }
  .ctl button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
    color: var(--primary-text-color); background: var(--dv-fill); transition: background-color .15s, transform .15s var(--dv-ease); }
  .ctl button:hover { background: var(--dv-fill-hover); }
  /* Start or pause is the one thing most people come for: the filled button. */
  .ctl [data-cmd="toggle"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .ctl [data-cmd="toggle"]:hover { background: color-mix(in srgb, var(--dv-accent) 88%, #000); }
  .ctl button:active { transform: scale(.94); }
  .ctl button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; background: var(--dv-fill); transform: none; }
  .ctl svg { width: 22px; height: 22px; fill: currentColor; }

  /* The map, and what floats over it. */
  .viewport { position: relative; border-top: 1px solid var(--divider-color); overflow: hidden;
    container: dv-map / size; --cam-bottom: 10px; --cam-width: 44cqw; }
  .viewport canvas { display: block; }
  .labels { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
  .room { font-size: 11px; font-weight: 500; line-height: 1.3; padding: 3px 8px; border-radius: 999px; white-space: nowrap;
    color: var(--primary-text-color); background: var(--dv-glass); box-shadow: 0 1px 3px rgba(0, 0, 0, .18); }
  .room[data-current="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .thing { font-size: 11px; font-weight: 500; line-height: 1.3; padding: 3px 8px; border-radius: 999px; white-space: nowrap; color: #1a1a1a;
    background: color-mix(in srgb, var(--warning-color, #ffa600) 85%, white); box-shadow: 0 1px 3px rgba(0, 0, 0, .3); }
  .thing[data-warn="true"] { color: #fff; background: var(--dv-error); }
  .thing[data-ignored="true"] { opacity: .55; text-decoration: line-through; }
  /* How close the robot went (camera.margins): under the obstacle's own tag, in the ring's colour. */
  .thing.margin { margin-top: 24px; padding: 1px 7px; color: var(--dv-accent-text); background: var(--card-background-color, #fff);
    border: 1.5px solid currentColor; box-shadow: none; pointer-events: none; }
  .badge[data-warn="false"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--dv-surface) 92%, transparent); }
  .status { position: absolute; inset: 0; z-index: 3; display: grid; place-content: center; justify-items: center; gap: 12px; padding: 24px;
    text-align: center; font-size: 14px; line-height: 1.4; color: var(--dv-soft);
    background: color-mix(in srgb, var(--dv-surface) 86%, transparent); }
  .status[data-wait="true"]::before { content: ""; width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--dv-fill-hover);
    border-top-color: var(--primary-color); animation: dv-spin .9s linear infinite; }
  @keyframes dv-spin { to { transform: rotate(1turn); } }
  .seg { position: absolute; z-index: 2; display: flex; gap: 2px; padding: 4px; border-radius: 14px; box-sizing: border-box;
    border: 1px solid var(--divider-color); background: var(--dv-glass); backdrop-filter: blur(12px) saturate(1.4);
    -webkit-backdrop-filter: blur(12px) saturate(1.4); box-shadow: 0 2px 8px rgba(0, 0, 0, .12); }
  .seg button { position: relative; display: grid; place-items: center; font: inherit; font-size: 13px; font-weight: 500; line-height: 1;
    color: var(--primary-text-color); background: none; border: 0; border-radius: 10px; padding: 0 12px; min-height: 36px; min-width: 36px;
    cursor: pointer; transition: background-color .15s, color .15s; }
  .seg button:hover { background: var(--dv-fill-hover); }
  .seg button[aria-pressed="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .seg svg { width: 20px; height: 20px; fill: currentColor; }
  .views { top: 10px; right: 10px; }
  /* The model's walls and its furniture, lowered from full height down to the floor: sliders standing under the views, up is taller. */
  .heights { top: 64px; right: 10px; padding: 10px 4px 8px; height: min(186px, calc(100% - 74px)); }
  .heights label { display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; color: var(--dv-soft); }
  .heights label[hidden] { display: none; }
  .heights svg { width: 18px; height: 18px; flex: none; }
  .heights input { writing-mode: vertical-lr; direction: rtl; width: 28px; flex: 1; min-height: 0; margin: 0;
    accent-color: var(--primary-color); cursor: pointer; }
  /* The tools, down the left: what to do on the map. On a low card they go on in another column, over the zoom's bar. */
  .tools { --tool: 40px; top: 10px; left: 10px; display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fit, var(--tool));
    max-height: calc(100% - 76px); }
  .tools button { padding: 0; width: 40px; min-height: 0; }
  /* Moving about the map: small, under the tools, away from the dock (most docks sit by a wall, not under the tools). */
  .zoom { bottom: 10px; left: 10px; }
  .zoom button { padding: 0; width: 36px; color: var(--dv-soft); }
  .zoom button:hover { color: var(--primary-text-color); }
  /* The pin and the names: on, coloured, and their tip still says what a press does. */
  .zoom button[aria-pressed="true"] { color: var(--dv-accent-text); background: var(--dv-tonal); }
  /* What a tool is for, beside it: for a mouse over it or the keyboard on it. */
  .tools button::after, .zoom button::after { content: attr(aria-label); position: absolute; top: 50%; z-index: 1; width: max-content;
    max-width: 200px; padding: 6px 10px; border-radius: 8px; font-size: 12px; font-weight: 500; line-height: 1.35; text-align: left;
    color: var(--dv-surface); background: var(--primary-text-color); box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    pointer-events: none; opacity: 0; visibility: hidden; transform: translateY(-50%); transition: opacity .12s .25s, visibility 0s .25s; }
  .tools button::after { left: calc(100% + 12px); }
  .zoom button::after { top: auto; bottom: calc(100% + 12px); left: 0; transform: none; }
  .seg button[aria-pressed="true"]::after { display: none; }   /* its drawer says it now */
  .zoom button[aria-pressed]::after { display: block; content: attr(data-tip); }
  .tools button:focus-visible::after, .zoom button:focus-visible::after { opacity: 1; visibility: visible; }
  @media (hover: hover) { .tools button:hover::after, .zoom button:hover::after { opacity: 1; visibility: visible; } }
  :is(.tools, .zoom):is(:hover, :has(:focus-visible)) { z-index: 5; }   /* over the camera's window */

  /* The robot's camera: a window in the corner the other buttons leave free, never up to the views, or the whole map when enlarged. */
  .cam { position: absolute; right: 10px; bottom: var(--cam-bottom); z-index: 4; box-sizing: border-box; aspect-ratio: 4 / 3; overflow: hidden;
    width: min(44%, 340px); width: min(var(--cam-width), 340px, (100cqh - 64px - var(--cam-bottom)) * 4 / 3);
    border-radius: 12px; border: 1px solid var(--divider-color); background: #000; box-shadow: 0 4px 16px rgba(0, 0, 0, .3);
    transition: width .2s var(--dv-ease); }
  .cam[data-expanded="true"] { inset: 10px; width: auto; aspect-ratio: auto; }
  .viewport .cam canvas { width: 100%; height: 100%; object-fit: contain; }
  .viewport .cam canvas.cam-marks { position: absolute; inset: 0; pointer-events: none; }
  .cam-msg { position: absolute; inset: 0; display: grid; place-content: center; padding: 12px; text-align: center; font-size: 12px;
    line-height: 1.4; color: #fff; background: rgba(0, 0, 0, .55); }
  .cam-bar { position: absolute; top: 6px; left: 6px; right: 6px; display: flex; align-items: center; gap: 4px; }
  .cam-live { margin-right: auto; min-width: 0; overflow: hidden; display: flex; white-space: nowrap; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; font-size: 11px;
    font-weight: 600; color: #fff; background: rgba(0, 0, 0, .5); }
  .cam-live::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: #9e9e9e; }
  .cam[data-state="live"] .cam-live::before { background: #e53935; animation: dv-blink 1.6s ease-in-out infinite; }
  @keyframes dv-blink { 50% { opacity: .35; } }
  .cam-bar button { flex: none; display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 50%; font-size: 14px;
    line-height: 1; cursor: pointer; color: #fff; background: rgba(0, 0, 0, .5); }
  .cam-bar button:hover { background: rgba(0, 0, 0, .75); }

  /* Small cards. The camera goes beside the sliders where there is no room for it under them; on a narrow card it is wider, and
     leaves the zoom's bar below it. */
  @container dv-map (max-height: 530px) { .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) { right: 78px; } }
  @container dv-map (max-width: 480px) {
    .cam { --cam-bottom: 64px; --cam-width: 60cqw; }
    .heights:not([hidden]) ~ .cam { --cam-width: min(60cqw, 100cqw - 146px); }
    .zoom button { position: static; }   /* its tips start where the bar does: a last button's would run off the card */
    .views button { padding: 0 10px; }
    .cam:not([data-expanded="true"]) .cam-live { padding: 6px; font-size: 0; gap: 0; }   /* its dot is enough */
  }
  @container dv-map (max-width: 330px) {
    .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) .cam-live { display: none; }
    .cam-bar { gap: 2px; }
  }
  @container dv-map (max-height: 379px) { .tools { --tool: 36px; } }
  @container dv-map (max-width: 330px) and (max-height: 310px) {
    .heights { height: calc(100% - 128px); }
    .views button { padding: 0 4px; }   /* the tools may take three columns there */
  }
  /* No room for a window: the camera takes the map, as when enlarged. */
  @container dv-map (max-height: 259px) or ((max-width: 480px) and (max-height: 359px)) {
    .viewport .cam, .viewport .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) { inset: 10px; width: auto; aspect-ratio: auto; }
    .cam-bar [data-cam="expand"] { display: none; }
  }
  /* By keyboard: what the keys do, while the map has them; and the rooms and what the robot found, as a list to pick from. */
  .keys { position: absolute; z-index: 5; left: 50%; bottom: 62px; transform: translateX(-50%); box-sizing: border-box; width: max-content;
    max-width: min(420px, calc(100% - 20px)); padding: 6px 10px; border-radius: 8px; font-size: 12px; font-weight: 500; line-height: 1.35;
    text-align: center; color: var(--dv-surface); background: var(--primary-text-color); box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    pointer-events: none; visibility: hidden; }
  canvas[data-keys="true"] + .keys { visibility: visible; }
  .places { top: 10px; left: 10px; right: 10px; z-index: 6; flex-wrap: wrap; max-height: calc(100% - 20px); overflow-y: auto;
    background: var(--dv-surface); }
  .places:not(:focus-within) { clip-path: inset(50%); pointer-events: none; }
  .places button { display: inline-flex; align-items: center; gap: 6px; }
  .places button:focus-visible { outline-offset: -2px; }
  .places button[aria-pressed="true"]:focus-visible { outline-color: var(--text-primary-color, #fff); outline-offset: -4px; }
  .note { padding: 10px 16px; border-top: 1px solid var(--divider-color); font-size: 13px; line-height: 1.4; overflow-wrap: anywhere;
    color: var(--primary-text-color); background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, var(--dv-surface)); }

  /* The drawer: opens under the map, so the map and its buttons stay in view. Its head says what it is and closes it;
     an offer to clean has its buttons at the foot, the one that starts it filled. */
  .panel { container-type: inline-size; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center;
    padding: 14px 16px 16px; border-top: 1px solid var(--divider-color);
    background: color-mix(in srgb, var(--primary-color) 4%, var(--dv-surface)); animation: dv-open .22s var(--dv-ease); }
  .panel > * { grid-column: 1 / -1; min-width: 0; }
  @keyframes dv-open { from { opacity: 0; transform: translateY(-6px); } }
  .panel .msg { font-size: 15px; font-weight: 600; line-height: 1.35; color: var(--primary-text-color); text-wrap: pretty; }
  .panel .msg:empty { display: none; }
  .panel .msg[data-error="true"] { display: flex; gap: 8px; font-size: 13px; font-weight: 500; color: var(--dv-error-text);
    padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent); }
  .panel .msg[data-error="true"]::before { content: "!"; flex: none; display: grid; place-items: center; width: 18px; height: 18px;
    border-radius: 50%; font-size: 12px; font-weight: 700; color: var(--dv-surface); background: var(--dv-error-text); }
  .panel button { font: inherit; font-size: 14px; font-weight: 500; color: var(--primary-text-color); background: none; cursor: pointer;
    border: 0; border-radius: 999px; padding: 0 16px; min-height: 40px; transition: background-color .15s, color .15s, transform .15s var(--dv-ease); }
  .panel button:hover { background: var(--dv-fill); }
  .panel .photo { width: 100%; max-height: 260px; object-fit: contain; border-radius: 12px; background: #000; }
  .panel .ai { display: grid; gap: 6px; font-size: 14px; line-height: 1.4; color: var(--dv-soft); }
  .panel .ai b { color: var(--primary-text-color); font-weight: 500; }
  .panel .ai .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .panel .ai .chip { font-size: 12px; padding: 2px 10px; border-radius: 999px; background: var(--dv-fill); color: var(--primary-text-color); }
  .panel .ai .chip::before { display: none; }   /* the header's dot */
  .panel .ai .chip[data-warn="true"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--error-color, #db4437) 18%, transparent); }
  .panel .ai ul { margin: 0; padding-left: 18px; }
  .panel .kinds { display: flex; flex-wrap: wrap; gap: 6px; }
  .panel .kinds button { display: inline-flex; align-items: center; gap: 8px; padding: 0 14px; background: var(--dv-fill); }
  .panel .kinds button::before { content: ""; width: 10px; height: 10px; border-radius: 3px; background: var(--kind); }
  .panel .kinds button[data-kind="wall"]::before { width: 3px; height: 14px; border-radius: 1px; }
  .panel .kinds button[aria-pressed="true"] { font-weight: 600; box-shadow: inset 0 0 0 2px var(--kind); }
  .panel .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
  .panel .actions button { background: var(--dv-fill); }
  .panel .actions button:hover { background: var(--dv-fill-hover); }
  .panel .actions .undo { margin-right: auto; padding: 0 12px; color: var(--dv-soft); background: none; }
  .panel .actions .second { color: var(--primary-text-color); background: var(--dv-tonal); }
  .panel .actions .second:hover { background: color-mix(in srgb, var(--primary-color) 26%, transparent); }
  .panel .actions button.primary { min-height: 44px; padding: 0 24px; font-weight: 600; color: var(--text-primary-color, #fff);
    background: var(--dv-accent); }
  .panel .actions button.primary:hover { background: color-mix(in srgb, var(--dv-accent) 88%, #000); }
  .panel .actions button:active { transform: scale(.97); }
  .panel .actions button:disabled { opacity: .6; cursor: default; transform: none; }
  .panel .actions:has(.primary:not([hidden])) :is(.cancel, .second) { min-height: 44px; }
  /* On a phone the button that starts it takes the width; with a second thing to do, a row of its own. */
  @container (max-width: 420px) {
    .panel .actions button.primary { flex: 1 1 0; }
    .panel .actions:has(.second:not([hidden])) button { flex: 1 1 0; }
    .panel .actions:has(.second:not([hidden])) button.primary { flex-basis: 100%; order: -1; }
    .panel .actions .undo { flex: 1 1 100%; margin: 0; text-align: left; min-height: 36px; }
  }
  /* Nothing to start, only to close: Close sits in the drawer's head, beside what it says. */
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) > .msg { grid-column: 1; grid-row: 1; }
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) > .actions { grid-column: 2; grid-row: 1; align-self: start; }
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) .cancel { min-height: 36px; padding: 0 14px; font-size: 13px; }
  /* Past cleanings: rows to play again. */
  .panel .list { display: grid; gap: 6px; max-height: 232px; overflow-y: auto; }
  .panel .list button { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 12px; row-gap: 1px; align-items: center;
    text-align: left; border-radius: 12px; padding: 8px 14px 8px 8px; min-height: 52px; background: var(--dv-fill); }
  .panel .list button:hover { background: var(--dv-fill-hover); }
  .panel .list button[data-start]::before { content: ""; grid-row: 1 / 3; width: 36px; height: 36px;
    background: var(--primary-color); -webkit-mask: var(--dv-play) center / contain no-repeat; mask: var(--dv-play) center / contain no-repeat; }
  .panel .list button:disabled { color: var(--dv-soft); cursor: default; background: none; }
  .panel .list button:disabled::before { background: var(--disabled-text-color, #bdbdbd); }
  .panel .list .when { font-weight: 600; align-self: end; }
  .panel .list .when::first-letter { text-transform: uppercase; }
  .panel .list .what { font-size: 12px; color: var(--dv-soft); align-self: start; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; }
  /* The dock's actions: tiles to tap, the icon above what it does. */
  .panel .list:has([data-station-entity]) { grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; max-height: none; overflow: visible; }
  .panel .list [data-station-entity] { grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: center; row-gap: 8px;
    text-align: center; min-height: 92px; padding: 12px 8px; border-radius: 16px; line-height: 1.25; background: var(--dv-fill); }
  .panel .list [data-station-entity][data-busy] { background: var(--dv-tonal); box-shadow: inset 0 0 0 1.5px var(--primary-color); }
  .panel .list [data-station-entity]:active { transform: scale(.97); }
  .panel .list .ico { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; font-size: 20px; line-height: 1;
    background: var(--dv-surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .12); }
  /* Chips: the coverage switch, and the settings an offer will clean with. */
  .panel :is(button.coverage, button.tune, button.look) { justify-self: start; display: inline-flex; align-items: center; gap: 8px; max-width: 100%;
    min-height: 36px; padding: 0 14px; font-size: 13px; background: var(--dv-fill); }
  .panel :is(button.coverage, button.tune, button.look):hover { background: var(--dv-fill-hover); }
  .panel button.coverage::before { content: ""; width: 14px; height: 14px; border-radius: 50%; box-sizing: border-box;
    border: 2px solid var(--dv-soft); }
  .panel button.coverage[aria-pressed="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .panel button.coverage[aria-pressed="true"]::before { border-color: currentColor; background: currentColor; box-shadow: inset 0 0 0 2px var(--dv-accent); }
  .panel :is(.tune, .look) svg { width: 18px; height: 18px; fill: currentColor; flex: none; color: var(--dv-soft); }
  .panel .tune span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .panel .tune::after { content: ""; flex: none; width: 6px; height: 6px; margin: -3px 2px 0 0; border: solid var(--dv-soft);
    border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .2s var(--dv-ease); }
  .panel .tune[aria-expanded="true"] { background: var(--dv-tonal); }
  .panel .tune[aria-expanded="true"]::after { transform: translateY(3px) rotate(225deg); }
  .panel .opts { display: grid; gap: 10px; }
  /* A setting: its name over its options, beside them when the card is wide. */
  .opts .field { display: grid; gap: 6px; }
  @container (min-width: 520px) { .opts .field { grid-template-columns: 88px 1fr; align-items: center; gap: 12px; } }
  .opts .name { font-size: 13px; font-weight: 500; color: var(--dv-soft); }
  /* The options: a track with a thumb that slides to the one picked, as on a dial. The thumb is a tint of the accent,
     so the picked option's name stays in the text colour: easy to read on any theme. */
  .opts .row { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 3px; border-radius: 14px;
    background: var(--dv-fill); isolation: isolate; }
  .opts .row::before { content: ""; position: absolute; z-index: -1; top: 3px; bottom: 3px; border-radius: 11px;
    background: color-mix(in srgb, var(--primary-color) 24%, var(--dv-surface));
    width: calc((100% - 6px) / var(--n, 1)); left: calc(3px + (100% - 6px) / var(--n, 1) * var(--i, 0));
    box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--primary-color) 70%, transparent), 0 1px 3px rgba(0, 0, 0, .14);
    transition: left .28s cubic-bezier(.3, 1.2, .4, 1); }
  .opts .row:not([style*="--i"])::before { opacity: 0; }
  .opts .row button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-width: 0; min-height: 44px;
    padding: 6px 4px; border-radius: 11px; font-size: 13px; font-weight: 500; color: var(--dv-soft); background: none; }
  .opts .row button:hover { background: none; }
  .opts .row button[aria-checked="true"] { color: var(--primary-text-color); font-weight: 600; }
  .opts .row button:disabled { opacity: .4; cursor: default; }
  .opts .row button:not(:disabled):not([aria-checked="true"]):hover { color: var(--primary-text-color); }
  .opts .row button:focus-visible { outline-offset: -2px; }
  .opts .row span { line-height: 1.2; text-align: center; overflow-wrap: anywhere; }
  /* The level meter: one bar per step up to this one, rising, so the steps read at a glance from across the room. */
  .opts .meter { display: flex; align-items: flex-end; gap: 3px; height: 14px; }
  .opts .meter i { width: 4px; border-radius: 2px; background: currentColor; opacity: .28; }
  .opts .meter i[data-on] { opacity: 1; }
  .opts [aria-checked="true"] .meter i[data-on] { background: var(--primary-color); }
  .opts .note { margin: 0; font-size: 12px; line-height: 1.4; color: var(--dv-soft); }

  /* The routines: one tap starts one. */
  .routines { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--divider-color); }
  .routines button { display: inline-flex; align-items: center; gap: 8px; font: inherit; font-size: 13px; font-weight: 500;
    color: var(--primary-text-color); background: var(--dv-fill); border: 0; border-radius: 999px; padding: 0 16px 0 12px; min-height: 40px;
    cursor: pointer; transition: background-color .15s, transform .15s var(--dv-ease); }
  .routines button::before { content: ""; flex: none; width: 0; height: 0; border: solid transparent; border-width: 5px 0 5px 8px;
    border-left-color: var(--primary-color); }
  .routines button:hover { background: var(--dv-fill-hover); }
  .routines button:active { transform: scale(.97); }
  .routines button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; background: none; transform: none;
    box-shadow: inset 0 0 0 1px var(--divider-color); }
  .routines button:disabled::before { border-left-color: currentColor; }

  @media (prefers-reduced-motion: reduce) {
    .panel, .chip::before, .status::before, .cam-live::before { animation: none !important; }
    .cam { transition: none !important; }
    .opts .row::before, .panel .tune::after, button, .seg button::after { transition: none !important; }
    button:active { transform: none !important; }
  }
`;

/** What this browser refused to keep (a private window, no room left), by its key: it holds while the page is open. */
const unkept = new Map();

/**
 * The card's `camera`: false, or the robot's camera for its picture and the marks over it. true takes an X10+'s; an
 * object can say how wide it sees (`fov`, degrees across), how high it is (`height`, m), how far down it looks (`tilt`,
 * degrees), whether the marks show at first (`marks`), and the room it left around obstacles (`margins`, off at first).
 */
function cameraConfig(cam) {
  if (cam === false) return false;
  if (cam !== true && (typeof cam !== 'object' || cam === null || Array.isArray(cam))) {
    throw new Error('"camera" must be true, false, or the camera\'s options: { fov, height, tilt, marks, margins }');
  }
  const o = cam === true ? {} : cam;
  const num = (key, min, max) => {
    const v = o[key] ?? EYE[key];
    if (typeof v !== 'number' || !(v >= min && v <= max)) throw new Error(`"camera.${key}" must be a number from ${min} to ${max}`);
    return v;
  };
  for (const key of ['marks', 'margins']) {
    if (o[key] != null && typeof o[key] !== 'boolean') throw new Error(`"camera.${key}" must be true or false`);
  }
  return {
    fov: num('fov', 20, 170), height: num('height', 0, 0.5), tilt: num('tilt', -60, 60), marks: o.marks !== false, margins: o.margins === true,
  };
}

/** Whether the keyboard can be on it. */
const usable = (el) => el.isConnected && !el.disabled && !el.closest('[hidden]');

/** Along a group of buttons that is one Tab stop: the arrows, Home and End move between them, Enter or Space picks one. */
function arrowKeys(e, group) {
  const all = [...group.querySelectorAll('button:not(:disabled)')], i = all.indexOf(e.target.closest('button'));
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
  if (to == null || i < 0 || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  all.at(to % all.length).focus();
}

/** Make node `a` the same as `b`, keeping a's nodes where they have the same shape; where not, b's replace them. */
function patch(a, b) {
  if (a.nodeName !== b.nodeName || a.childNodes.length !== b.childNodes.length) {
    a.replaceWith(b);
    return;
  }
  if (a.nodeType === Node.TEXT_NODE) {
    if (a.data !== b.data) a.data = b.data;
    return;
  }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  [...b.childNodes].forEach((c, i) => patch(a.childNodes[i], c));
}

class DreameVacuum3DCard extends HTMLElement {
  _seq = 0;   // bumped as the panel changes: an answer that comes after is stale
  _announced = null;   // what the drawer said last, or null: closed

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith('vacuum.'));
    return { entity: entity ?? '' };
  }

  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    const height = Number(config.height ?? 420);
    if (!Number.isFinite(height) || height < 200) throw new Error('"height" must be a number of pixels, 200 or more');
    if (config.view && !['3d', 'plan'].includes(config.view)) throw new Error('"view" must be 3d or plan');
    const dryTime = Number(config.dry_time ?? 10);
    if (!Number.isFinite(dryTime) || dryTime <= 0) throw new Error('"dry_time" must be the minutes the mopped floor takes to dry');
    const fx = config.effects ?? true;
    if (typeof fx !== 'boolean' && (typeof fx !== 'object' || fx === null || Array.isArray(fx))) {
      throw new Error('"effects" must be true, false, or which to show: { dust: false } or { wet: false }');
    }
    const effects = typeof fx === 'boolean' ? { dust: fx, wet: fx } : { dust: fx.dust !== false, wet: fx.wet !== false };
    if (config.controls != null && typeof config.controls !== 'boolean') throw new Error('"controls" must be true or false');
    const camera = cameraConfig(config.camera ?? false);
    const routines = config.routines ?? [];
    if (!Array.isArray(routines) || !routines.every((r) => Array.isArray(r?.rooms) && r.rooms.length
      && r.rooms.every((x) => typeof x === 'number' || (typeof x === 'string' && x.trim())))) {
      throw new Error('"routines" must be a list, each with the "rooms" to clean: names or numbers');
    }
    const other = this._config && this._config.entity !== config.entity;
    this._config = {
      ...config, height, dryTime, routines, effects, camera, view: config.view || '3d', labels: config.labels !== false, model: normalizeModel(config.model),
    };
    if (this._sub && this._subEntity !== config.entity) this._unsubscribe();
    if (other) {   // another robot: nothing of the last one's
      if (this._els) this._pick(null);
      this._map = this._cleanings = this._coverage = this._relatedOf = null;
      this._stuck = false;
      this._repeats = 1;
      this._scene?.setCoverage(null);
      this._camera?.restart();
    }
    if (this._root) this._applyConfig();
    if (other && this._scene) this._keptView();   // the walls, pins and camera this browser keeps for this one
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (!this._root) this._build();
    if (first || this._themes !== hass.themes || this._chosenTheme !== hass.selectedTheme) {
      this._themes = hass.themes;
      this._chosenTheme = hass.selectedTheme;
      this._applyTheme();
      requestAnimationFrame(() => this._applyTheme());   // the page may take its colours just after saying so
    }
    this._subscribe();
    this._scene?.setLanguage(this._lang());
    if (this._shownLang !== this._lang()) {
      if (this._shownLang) this._pick(null);   // an open drawer is in the last language
      this._shownLang = this._lang();
      this._renderButtons();
      this._renderHeights();
      this._labelRoutines();
      if (this._els.status.dataset.wait === 'true') this._mapStatus();
    }
    this._renderHead();
  }

  get hass() { return this._hass; }

  getCardSize() { return Math.ceil((this._config?.height ?? 420) / 50) + 1; }

  connectedCallback() {
    if (this._full) this._cover();   // the dashboard moved the card while full screen: it stays so
    if (this._root && this._hass) this._applyTheme();
    this._mountScene();
    if (this._noWebgl) this._camera?.setOnScreen(true);   // else the scene's IntersectionObserver says so
    if (this._hass) this._subscribe();
  }

  disconnectedCallback() {
    this._unmountScene();
    this._camera?.setOnScreen(false);
    this._unsubscribe();
    // Gone from the page, not only moved in it (a dashboard rearranges its cards when the window changes size).
    if (this._full) setTimeout(() => { if (!this.isConnected) this._setFull(false); }, 1000);
  }

  /**
   * The card over the whole screen, or back in its place. The card itself is only a popover over the page, which works
   * everywhere; the page is what goes full screen, where the browser lets it (an iPhone doesn't: there the card fills the
   * window), so a dashboard that moves the card about doesn't end it.
   */
  _setFull(on) {
    if (!!this._full === on) return;
    const { card, viewport } = this._els;
    if (on) {
      this.style.minHeight = `${this.offsetHeight}px`;   // its place on the dashboard, so nothing there moves
      const full = this._full = { aspect: viewport.clientWidth / viewport.clientHeight || null, page: false };
      document.addEventListener('keydown', this._onFullKey);
      document.addEventListener('fullscreenchange', this._onFullChange);
      this._cover();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => {
          if (this._full !== full) { document.exitFullscreen?.()?.catch(() => {}); return; }   // left before it got there
          full.page = true;
          this._cover();   // the page came on top as it went full screen: the card over it again
        }, () => {});
      }
    } else {
      const { page } = this._full;
      this._full = null;
      document.removeEventListener('keydown', this._onFullKey);
      document.removeEventListener('fullscreenchange', this._onFullChange);
      card.removeAttribute('popover');   // this closes it too
      card.removeAttribute('data-full');
      this.style.minHeight = '';
      if (page && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    this._scene?.setFull(this._full?.aspect ?? null);
    this._renderButtons();
  }

  _onFullKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) this._setFull(false); };

  _onFullChange = () => { if (this._full?.page && !document.fullscreenElement) this._setFull(false); };   // Esc, or the browser's own way out

  /** The card on top of the page, over what got there after it. A browser without popovers has it as high as z-index goes. */
  _cover() {
    const { card } = this._els;
    card.setAttribute('data-full', '');
    if (!card.showPopover) return;
    card.setAttribute('popover', 'manual');
    if (card.matches(':popover-open')) card.hidePopover();
    card.showPopover();
  }

  _lang() {
    return (this._hass?.locale?.language ?? this._hass?.language ?? 'en').split('-')[0];
  }

  /** The card's words for `key`, with its {vars}; those with a form for one and another for more go by `vars.n`. */
  _t(key, vars = {}) {
    const said = (STRINGS[this._lang()] ?? STRINGS.en)[key] ?? STRINGS.en[key];
    const text = Array.isArray(said) ? said[vars.n === 1 ? 0 : 1] : said;
    return text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  }

  _build() {
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="head"><div class="about"><div class="title" role="heading" aria-level="2"></div><div class="chip" role="status"></div></div>
          <div class="ctl"><button type="button" data-cmd="toggle">${svg('start')}</button>
          <button type="button" data-cmd="return_to_base">${svg('dock')}</button></div></div>
        <div class="viewport">
          <div class="seg views">
            <button type="button" data-view="3d"></button>
            <button type="button" data-view="plan"></button>
            <button type="button" data-follow></button>
          </div>
          <div class="seg heights" hidden>
            <label><input type="range" min="0" max="100" step="1" value="100" data-height="walls">${svg('walls')}</label>
            <label hidden><input type="range" min="0" max="100" step="1" value="100" data-height="furniture">${svg('furniture')}</label>
          </div>
          <div class="seg zoom">
            <button type="button" data-zoom="in">${svg('plus')}</button>
            <button type="button" data-zoom="out">${svg('minus')}</button>
            <button type="button" data-full-screen>${svg('full')}</button>
            <button type="button" data-pin aria-pressed="false">${svg('pin')}</button>
            <button type="button" data-labels aria-pressed="true">${svg('label')}</button>
            <button type="button" data-download>${svg('download')}</button>
          </div>
          <div class="seg tools">
            <button type="button" data-zone>${svg('zone')}</button>
            <button type="button" data-point>${svg('point')}</button>
            <button type="button" data-restrict aria-pressed="false" hidden>${svg('restrict')}</button>
            <button type="button" data-history aria-pressed="false">${svg('history')}</button>
            <button type="button" data-station aria-pressed="false" hidden>${svg('station')}</button>
            <button type="button" data-settings aria-pressed="false" hidden>${svg('settings')}</button>
            <button type="button" data-camera aria-pressed="false" hidden>${svg('camera')}</button>
          </div>
          <div class="keys" aria-hidden="true"></div>
          <div class="seg places" role="toolbar" hidden></div>
          <div class="status"></div>
        </div>
        <div class="said" role="status"></div>
        <div class="note" role="status" hidden></div>
        <div class="panel" role="group" aria-labelledby="dv-msg" tabindex="-1" hidden>
          <div class="msg" id="dv-msg"></div>
          <img class="photo" hidden alt="">
          <div class="ai" hidden></div>
          <div class="kinds" hidden></div>
          <div class="list" hidden></div>
          <button type="button" class="look" hidden>${svg('look')}<span></span></button>
          <button type="button" class="tune" hidden>${svg('settings')}<span></span></button>
          <div class="opts" hidden></div>
          <button type="button" class="coverage" hidden></button>
          <div class="actions">
            <button type="button" class="undo" hidden></button>
            <button type="button" class="cancel"></button>
            <button type="button" class="second" hidden></button>
            <button type="button" class="primary clean"></button>
          </div>
        </div>
        <div class="routines" hidden></div>
      </ha-card>`;
    this._root = root;
    const $ = (s) => root.querySelector(s);
    this._els = { card: $('ha-card'), full: $('[data-full-screen]'), title: $('.title'), chip: $('.chip'), viewport: $('.viewport'), status: $('.status'), panel: $('.panel'),
      msg: $('.panel .msg'), clean: $('.panel .clean'), cancel: $('.panel .cancel'), undo: $('.panel .undo'), routines: $('.routines'),
      list: $('.panel .list'), coverage: $('.panel .coverage'), opts: $('.panel .opts'), tune: $('.panel .tune'), look: $('.panel .look'),
      settings: $('[data-settings]'), history: $('[data-history]'), station: $('[data-station]'), second: $('.panel .second'),
      camera: $('[data-camera]'), heights: $('.heights'), note: $('.note'), walls: $('[data-height="walls"]'), furniture: $('[data-height="furniture"]'), restrict: $('[data-restrict]'), kinds: $('.panel .kinds'), photo: $('.panel .photo'), ai: $('.panel .ai'),
      keys: $('.keys'), places: $('.places'), said: $('.said') };
    this._els.photo.addEventListener('error', () => { this._els.photo.hidden = true; });
    this._els.camera.addEventListener('click', () => this._camera?.toggle());
    root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
      this._view = b.dataset.view;
      this._follow = false;
      this._keepCamera(null);   // framed again: the card comes back to this view, framed
      this._scene?.setFollow(false);
      this._scene?.setView(this._view);
      this._renderButtons();
    }));
    root.querySelector('[data-pin]').addEventListener('click', () => this._pinView());
    root.querySelector('[data-labels]').addEventListener('click', () => {
      this._keep(labelsKey, !this._labels());
      this._scene?.setLabels(this._labels());
      this._renderButtons();
    });
    root.querySelector('[data-follow]').addEventListener('click', () => {
      this._follow = !this._follow;
      this._scene?.setFollow(this._follow);
      this._renderButtons();
    });
    root.querySelectorAll('[data-height]').forEach((slider) => slider.addEventListener('input', () => {
      const { height: part } = slider.dataset, share = Number(slider.value) / 100;
      this._scene?.setHeight(part, share);
      this._keep(heightKeys[part], share < 1 ? Math.round(share * 100) : null);
      slider.setAttribute('aria-valuetext', `${slider.value} %`);
    }));
    root.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => this._scene?.zoom(b.dataset.zoom === 'in' ? ZOOM_STEP : 1 / ZOOM_STEP)));
    this._els.full.addEventListener('click', () => this._setFull(!this._full));
    root.querySelector('[data-download]').addEventListener('click', () => this._download());
    root.querySelector('[data-zone]').addEventListener('click', () => this._setZoneMode(!this._zoneMode));
    root.querySelector('[data-point]').addEventListener('click', () => this._setPointMode(!this._pointMode));
    this._els.restrict.addEventListener('click', () => this._setRestrictMode(!this._restrict));
    // A tool chosen with the keyboard goes on with it: on the map, to draw or pick there, or in the drawer.
    root.querySelector('.tools').addEventListener('click', (e) => {
      if (e.detail || !e.target.closest('button') || this._els.panel.hidden) return;   // a mouse, a finger, or closed
      if (this._scene?.drawing) this._scene.focus();
      else if (!this._els.camera.contains(e.target)) this._els.panel.focus({ preventScroll: true });
    });
    this._els.places.addEventListener('keydown', (e) => arrowKeys(e, this._els.places));
    this._els.places.addEventListener('focusin', (e) => {   // its one Tab stop is where it was left
      this._els.places.querySelectorAll('button').forEach((b) => { b.tabIndex = b === e.target ? 0 : -1; });
    });
    this._followFocus();
    this._els.kinds.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-kind]');
      if (b && this._restrict) { this._restrict.kind = b.dataset.kind; this._restrict.picked = null; this._renderRestrict(); }
    });
    this._els.second.addEventListener('click', (e) => {
      this._second?.();
      if (this._split && !e.detail) this._scene?.focus();   // by keyboard: on to draw the line
    });
    this._els.history.addEventListener('click', () => {   // again closes the list; from a replay it goes back to the list
      if (this._els.history.getAttribute('aria-pressed') === 'true' && !this._els.list.hidden) this._pick(null);
      else this._showHistory();
    });
    this._els.settings.addEventListener('click', () => {
      if (this._els.settings.getAttribute('aria-pressed') === 'true') this._pick(null);
      else this._showSettings();
    });
    this._els.station.addEventListener('click', () => {
      if (this._els.station.getAttribute('aria-pressed') === 'true') this._pick(null);
      else this._showStation();
    });
    this._els.look.addEventListener('click', () => this._lookCloser());
    this._els.tune.addEventListener('click', () => {
      this._els.opts.hidden = !this._els.opts.hidden;
      this._renderSettings();
    });
    this._els.opts.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-option]');
      if (b && !b.disabled) this._setOption(b.closest('[data-key]').dataset.key, b.dataset.option);
    });
    this._els.opts.addEventListener('keydown', (e) => {
      const row = e.target.closest('.row');
      if (row) arrowKeys(e, row);
    });
    this._els.list.addEventListener('click', (e) => {
      const station = e.target.closest('button[data-station-entity]');
      if (station) { this._stationAction(station); return; }
      const b = e.target.closest('button[data-start]');
      if (b) this._replay(Number(b.dataset.start));
    });
    this._els.coverage.addEventListener('click', () => this._toggleCoverage());
    this._els.cancel.addEventListener('click', () => this._pick(null));
    this._els.undo.addEventListener('click', () => (this._restrict ? this._undoRestrict() : this._undoZone()));
    this._els.clean.addEventListener('click', () => this._clean());
    root.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => this._command(b.dataset.cmd)));
    this._els.routines.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-routine]');
      if (b) this._runRoutine(Number(b.dataset.routine));
    });
    this._applyConfig();
    this._mountScene();
  }

  /**
   * The keyboard's way through the card: Escape closes what is open, and a focus that what had it takes away (hidden, or
   * off while an answer comes) goes to the nearest thing. What the drawer says is announced here too: it changes in many
   * places, and a region that appears with its words already in it isn't read out.
   */
  _followFocus() {
    const { card, panel } = this._els;
    card.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const cam = this._camera?.open && this._camera.el.contains(e.target) ? this._camera : null;
      if (!cam && panel.hidden) return;   // the page's: full screen, a dialog
      e.preventDefault();
      e.stopPropagation();
      if (!cam) this._pick(null);
      else if (cam.expanded) cam.setExpanded(false);
      else cam.toggle(false);
    });
    card.addEventListener('focusin', (e) => {
      this._inPanel = panel.contains(e.target) ? e.target : null;
      if (!this._inPanel) this._opener = e.target;
    });
    card.addEventListener('focusout', (e) => { if (usable(e.target)) this._inPanel = null; });   // the person left it
    new MutationObserver(() => {
      const says = panel.hidden ? null : this._els.msg.textContent;
      if (says !== this._announced) this._say((this._announced = says) ?? '');
      this._keepFocus();
    }).observe(panel, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'disabled'] });
  }

  _say(text) { this._els.said.textContent = text; }

  _keepFocus() {
    const had = this._inPanel, at = this._root.activeElement;
    if (!had || (at === had && usable(had))) return;
    if (at !== had && (at || document.activeElement !== document.body)) return;   // it is somewhere else by now
    if (had.disabled && had.isConnected && !had.closest('[hidden]')) return;      // an answer is coming: it will be back
    const to = usable(had) ? had : this._els.panel.hidden ? [this._opener, this._scene?.renderer.domElement].find((x) => x && usable(x)) : this._els.cancel;
    to?.focus({ preventScroll: true });
  }

  /** By keyboard, where the cursor is on the map: the room it goes into, and with a corner set, how big what it draws is. */
  _sayCursor({ at, corner }) {
    const place = this._map?.rooms?.[roomAt(this._map, ...at)]?.name ?? this._t('spotFloor');
    const m = (mm) => (Math.abs(mm) / 1000).toLocaleString(this._lang(), { maximumFractionDigits: 2 });
    if (corner === at) this._say(this._t('fromHere', { place }));
    else if (corner) this._say(`${m(at[0] - corner[0])} × ${m(at[1] - corner[1])} m, ${place}`);
    else this._say(place);
  }

  /**
   * The rooms, and what the robot found that a tap offers something about, as buttons: the keyboard's and a screen reader's
   * way to what a tap on the map does. It shows while it has the focus.
   */
  _renderPlaces() {
    const { places } = this._els, map = this._map, lang = this._lang(), rooms = map?.rooms ?? {};
    const all = Object.entries(rooms).map(([id, r]) => ({ key: `room ${id}`, text: r.name ?? `#${id}`, act: () => this._pick(id) }));
    for (const o of map?.obstacles ?? []) {
      if (o.code == null && !o.photo) continue;
      const room = map.grid && rooms[roomAt(map, o.x, o.y)]?.name;
      all.push({ key: `thing ${o.photo ?? `${o.x},${o.y}`}`, icon: thingIcon(o.type), text: [thingName(o.type, lang), room].filter(Boolean).join(', '), act: () => this._offerObstacle(o) });
    }
    places.hidden = !all.length || !!this._scene?.drawing;
    places.setAttribute('aria-label', this._t('places'));
    this._places = new Map(all.map((p) => [p.key, p.act]));
    const shown = all.map((p) => `${p.key} ${p.text}`).join('\n');
    if (shown !== this._placesShown) {
      this._placesShown = shown;
      const at = places.contains(this._root.activeElement) ? this._root.activeElement.dataset.place : null;
      places.replaceChildren(...all.map(({ key, icon, text }, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.place = key;
        b.tabIndex = i ? -1 : 0;
        if (icon) b.append(Object.assign(document.createElement('span'), { textContent: icon, ariaHidden: 'true' }));
        b.append(Object.assign(document.createElement('span'), { textContent: text }));
        b.addEventListener('click', () => this._places.get(key)?.());
        return b;
      }));
      if (at) ([...places.children].find((b) => b.dataset.place === at) ?? places.firstChild)?.focus({ preventScroll: true });
    }
    for (const b of places.children) {
      if (b.dataset.place.startsWith('room ')) b.setAttribute('aria-pressed', String((this._picked ?? []).includes(b.dataset.place.slice(5))));
    }
  }

  /** WebGL contexts are few per page: the scene lives only while the card is on the page, and draws only while it shows. */
  _mountScene() {
    if (this._scene || !this._root || !this.isConnected || this._noWebgl) return;
    try {
      this._scene = new VacuumScene(this._els.viewport, this._els.keys);   // for the Tab key, after its tools and before its list
      this._configMargins = undefined;   // a new scene: the config says again
    } catch {
      this._noWebgl = true;
      this._status(this._t('noWebgl'));
      return;
    }
    const s = this._scene;
    s.onRoomTap = (id) => this._pick(id);
    s.onZone = (rect) => this._offerZone(rect);
    s.onPoint = (at) => this._offerPoint(at);
    s.onObstacleTap = (o) => this._offerObstacle(o);
    s.onRestriction = (kind, shape) => (this._split ? this._splitLine(shape) : this._addRestriction(kind, shape));
    s.onRestrictTap = (at) => { if (!this._split) this._pickRestriction(at); };
    s.onModelError = () => this._renderHeights();
    s.onCamera = (at) => {
      this._keepCamera(at);
      this._renderButtons();   // the pin: saved here, or to save here
    };
    s.onArrived = () => this._renderButtons();
    s.onParts = () => this._renderHeights();
    s.onLetGo = () => {   // a hand moved the map: Follow has it again when pressed
      this._follow = false;
      this._renderButtons();
    };
    s.onCursor = (at) => this._sayCursor(at);
    if (this._full) s.setFull(this._full.aspect);
    this._configureScene();
    this._keptView();
    s.setFollow(!!this._follow);
    if (this._camera?.open) s.setEyeCone(true, this._config.camera?.fov);
    if (this._hass) {
      this._applyTheme();
      this._renderHead();
    }
    s.setCoverage(this._coverage);
    if (this._map) s.setMap(this._map);
    this._io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) this._scene?.start();
      else this._scene?.stop();
      this._camera?.setOnScreen(e.isIntersecting);
    });
    this._io.observe(this._els.viewport);
  }

  /** What this browser keeps for this robot under `key` (cameraKey, homesKey…), or null. */
  _kept(key) {
    const entity = this._config?.entity;
    if (!entity) return null;
    if (unkept.has(key(entity))) return unkept.get(key(entity));
    try {
      return JSON.parse(localStorage.getItem(key(entity)));
    } catch {
      return null;   // no storage (a private window can refuse it), or not ours
    }
  }

  /** Keep `value` for this robot under `key`; null forgets it. */
  _keep(key, value) {
    const entity = this._config?.entity;
    if (!entity) return;
    try {
      if (value != null) localStorage.setItem(key(entity), JSON.stringify(value));
      else localStorage.removeItem(key(entity));
      unkept.delete(key(entity));
    } catch {
      unkept.set(key(entity), value ?? null);   // no storage: it holds until the page closes
    }
  }

  _keptCamera() {
    return this._kept(cameraKey);
  }

  _keepCamera(at) {
    this._keep(cameraKey, at);
  }

  /** The map as this browser keeps it for this robot: how tall its walls and furniture are, its pinned views, where it was left. */
  _keptView() {
    const s = this._scene;
    s.setHomes(this._kept(homesKey));
    for (const part of Object.keys(heightKeys)) s.setHeight(part, this._height(part) / 100);
    if (s.putCamera(this._keptCamera())) this._view = s.view;
    else s.setView(this._view, true);
    this._renderButtons();
  }

  /** Whether the rooms' names show: as the button left them in this browser, else as the config says. */
  _labels() {
    const kept = this._kept(labelsKey);
    return typeof kept === 'boolean' ? kept : !!this._config?.labels;
  }

  /** Where the camera is now, where the view shows from now on; pressed again there, the view frames the house again. */
  _pinView() {
    const s = this._scene;
    if (!s || this._follow) return;
    const homes = { ...this._kept(homesKey) }, here = s.restingAt();   // gliding to a view: there, not half-way
    if (s.isAt(homes[here.view], here)) delete homes[here.view];
    else homes[here.view] = here;
    this._keep(homesKey, Object.keys(homes).length ? homes : null);
    s.setHomes(homes);
    this._renderButtons();
  }

  /** The heights' sliders: only over a model, whose walls stand tall; the furniture's, if the model tells it from the walls. */
  _renderHeights() {
    const { heights, furniture, note } = this._els;
    // A model that didn't load: its sliders go, and a line under the map says why.
    const error = this._scene?.modelError, text = error ? this._t('modelError', { error: error.message }) : '';
    heights.hidden = !this._config.model || !!error;
    note.hidden = !error;
    if (note.textContent !== text) note.textContent = text;
    furniture.parentElement.hidden = !this._scene?.parted;
    for (const part of Object.keys(heightKeys)) {
      this._els[part].value = String(this._height(part));
      this._els[part].setAttribute('aria-valuetext', `${this._height(part)} %`);
    }
  }

  /** How tall the walls, or the furniture, are drawn, in % of the model's height, as the slider was left: 100 at first. */
  _height(part) {
    const kept = this._kept(heightKeys[part]);
    return Number.isFinite(kept) ? Math.min(100, Math.max(0, kept)) : 100;
  }

  _unmountScene() {
    this._io?.disconnect();
    this._io = null;
    this._scene?.dispose();
    this._scene = null;
    if (this._els) this._pick(null);
  }

  _applyConfig() {
    const c = this._config;
    this._els.viewport.style.height = `${c.height}px`;
    const newView = c.view !== this._configView;   // else the view stays the one the person chose
    if (newView) this._view = this._configView = c.view;
    this._els.title.hidden = c.title === false || c.title === '';
    // The camera's panel only exists with camera: true.
    this._els.camera.hidden = !c.camera;
    if (c.camera && !this._camera) {
      this._camera = new LiveCamera(this._els.viewport, {
        hass: () => this._hass, entity: () => this._config?.entity, t: (key) => this._t(key),
        onToggle: (open) => {
          this._scene?.setEyeCone(open, this._config.camera?.fov);
          this._renderButtons();
          if (!open && this._camera.el.contains(this._root.activeElement)) this._els.camera.focus();   // closed from its own ✕
        },
        // What the robot knows, over its picture: drawn from where its camera is in the 3D scene.
        marks: (ctx) => !!this._scene?.drawEye(ctx, this._config.camera),
        // The room the robot left around each obstacle, measured on its path: in 3D and over the picture.
        margins: { shown: () => !!this._scene?.showMargins, set: (on) => this._scene?.setMargins(on) },
      });
      this._camera.setOnScreen(this.isConnected);
      this._camera.setShowMarks(c.camera.marks);
    } else if (!c.camera && this._camera) {
      this._camera.dispose();
      this._camera = null;
    }
    this._renderButtons();
    this._renderRoutines();
    this._mapStatus();
    this._configureScene();
    if (newView) this._scene?.setView(this._view, true);
  }

  _configureScene() {
    const s = this._scene, c = this._config;
    if (!s) return;
    s.setLabels(this._labels());
    s.setLanguage(this._lang());
    s.setDryTime(c.dryTime);
    s.setEffects(c.effects);
    s.setModel(c.model);
    this._renderHeights();
    // The margins as the config says at first, and when it changes; else as the person left them.
    const margins = !!c.camera?.margins;
    if (margins !== this._configMargins) s.setMargins((this._configMargins = margins));
  }

  _applyTheme() {
    if (!this.isConnected) return;   // off the page there are no colours to read: once on it again
    const theme = readTheme(this, !!this._hass.themes?.darkMode);
    for (const [name, color] of Object.entries(readableColors(theme))) this.style.setProperty(name, color);
    this._scene?.setTheme(theme);
  }

  _renderButtons() {
    const r = this._root;
    r.querySelector('[data-view="3d"]').textContent = this._t('view3d');
    r.querySelector('[data-view="plan"]').textContent = this._t('plan');
    r.querySelector('[data-follow]').textContent = this._t('follow');
    r.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(!this._follow && b.dataset.view === this._view)));
    r.querySelector('[data-follow]').setAttribute('aria-pressed', String(!!this._follow));
    // The pin: pressed where the view's saved place is. Its name, like the names' button's, stays the same, since a screen
    // reader says whether it is pressed; its tip says what a press does there.
    const pin = r.querySelector('[data-pin]'), s = this._scene, view = s?.view === 'plan' ? 'Plan' : '3d';
    const pinned = !!s && !this._follow && s.isAt(s.homes[s.view]);
    pin.setAttribute('aria-pressed', String(pinned));
    pin.setAttribute('aria-label', this._t(`pin${view}`));
    pin.dataset.tip = this._t(`${pinned ? 'unpin' : 'pin'}${view}`);
    pin.disabled = !!this._follow;
    const names = r.querySelector('[data-labels]'), shown = this._labels();
    names.setAttribute('aria-pressed', String(shown));
    names.setAttribute('aria-label', this._t('roomNames'));
    names.dataset.tip = this._t(shown ? 'labelsOff' : 'labelsOn');
    r.querySelector('[data-zoom="in"]').setAttribute('aria-label', this._t('zoomIn'));
    r.querySelector('[data-zoom="out"]').setAttribute('aria-label', this._t('zoomOut'));
    this._els.full.setAttribute('aria-label', this._t(this._full ? 'unfull' : 'full'));
    this._els.full.querySelector('path').setAttribute('d', ICONS[this._full ? 'unfull' : 'full']);
    for (const part of Object.keys(heightKeys)) {
      this._els[part].setAttribute('aria-label', this._t(part));
      this._els[part].parentElement.title = this._t(part);
    }
    this._labelDownload();
    r.querySelector('[data-history]').setAttribute('aria-label', this._t('history'));
    r.querySelector('[data-zone]').setAttribute('aria-label', this._t('zone'));
    r.querySelector('[data-zone]').setAttribute('aria-pressed', String(!!this._zoneMode));
    r.querySelector('[data-point]').setAttribute('aria-label', this._t('point'));
    r.querySelector('[data-point]').setAttribute('aria-pressed', String(!!this._pointMode));
    this._els.restrict.setAttribute('aria-label', this._t('restrict'));
    this._els.restrict.setAttribute('aria-pressed', String(!!this._restrict));
    this._els.restrict.hidden = !this._map?.restrictions;   // only a robot whose map says what it keeps to (Valetudo)
    this._els.camera.setAttribute('aria-label', this._t('camera'));
    this._els.camera.setAttribute('aria-pressed', String(!!this._camera?.open));
    this._camera?.render();
    this._labelMap();
    this._renderPlaces();
    r.querySelector('[data-station]').setAttribute('aria-label', this._t('station'));
    r.querySelector('[data-settings]').setAttribute('aria-label', this._t('settings'));
    r.querySelector('[data-cmd="return_to_base"]').setAttribute('aria-label', this._t('dock'));
    r.querySelector('[data-cmd="return_to_base"]').title = this._t('dock');
  }

  /** What the keys do on the map now: its name for a screen reader, and written over it while the keyboard is on it. */
  _labelMap() {
    const map = this._scene?.renderer.domElement;
    if (!map) return;
    const what = this._pointMode ? 'pointKeys' : this._zoneMode ? 'zoneKeys' : this._split || this._restrict?.kind === 'wall' ? 'wallKeys' : this._restrict ? 'zoneKeys' : 'mapKeys';
    const text = this._t(what) + (this._restrict ? ` ${this._t('tapKeys')}` : '');
    map.setAttribute('role', 'application');
    map.setAttribute('aria-label', text);
    this._els.keys.textContent = text;
  }

  _renderHead() {
    const h = this._hass, st = h.states[this._config.entity];
    this._els.title.textContent = this._config.title || st?.attributes.friendly_name || 'Dreame Vacuum 3D';
    // The robot's own state says more than the vacuum's (washing its mops, not just cleaning); an error says why.
    const detail = this._related('state'), error = this._related('error');
    const format = (s) => h.formatEntityState?.(s) ?? s.state;
    // An error shows whatever the vacuum says: stuck on its way home, the X10+ reports "paused", not "error".
    const failing = !!error && !['no_error', 'unknown', 'unavailable'].includes(error.state);
    const badge = failing || st?.state === 'error' ? BADGES.error : BADGES[detail?.state] ?? null;
    const why = failing ? format(error) : null;
    const doing = why ?? (badge && detail ? format(detail) : null);
    const parts = [];
    if (st) parts.push(doing ?? format(st));
    const room = this._map?.rooms?.[this._map.room]?.name;
    if (room) parts.push(room);
    const battery = st?.attributes.battery_level != null ? `${st.attributes.battery_level} %` : '';
    const chip = this._els.chip;
    if (!chip.firstChild) chip.append(Object.assign(document.createElement('span'), { className: 'what' }),
      Object.assign(document.createElement('span'), { className: 'bat' }));
    chip.firstChild.textContent = parts.join(' · ');
    chip.lastChild.textContent = battery;
    chip.setAttribute('aria-label', [...parts, battery].filter(Boolean).join(', '));
    chip.hidden = !parts.length && !battery;
    this._els.chip.dataset.active = String(['cleaning', 'returning'].includes(st?.state));
    this._els.chip.dataset.warn = String(failing || st?.state === 'error');
    this._scene?.setCleaning(st?.state === 'cleaning');
    this._scene?.setBadge(badge && doing ? `${badge} ${doing}` : null, failing || st?.state === 'error');
    // Where it stopped for an error (a warning while it goes on cleaning isn't where it got stuck).
    const stuck = st?.state === 'error' || (failing && !['cleaning', 'returning', 'docked'].includes(st?.state));
    if (stuck && !this._stuck) this._scene?.markStuck(why ?? format(st));
    this._stuck = stuck;
    // Start, or pause while it cleans or heads home; back to the dock unless it is there.
    const busy = ['cleaning', 'returning'].includes(st?.state);
    const toggle = this._root.querySelector('[data-cmd="toggle"]');
    toggle.querySelector('path').setAttribute('d', busy ? ICONS.pause : ICONS.start);
    toggle.setAttribute('aria-label', this._t(busy ? 'pause' : 'start'));
    toggle.title = this._t(busy ? 'pause' : 'start');
    toggle.disabled = !st;
    this._root.querySelector('[data-cmd="return_to_base"]').disabled = !st || st.state === 'docked' || st.state === 'returning';
    this._els.settings.hidden = this._config.controls === false || !SETTINGS.some((x) => this._related(x.key));
    this._els.station.hidden = this._config.controls === false || !this._stationActions().length;
    this._renderSettings();
    if (this._stationOpen) this._renderStation();
  }

  /** The dock's actions this robot has, each as the button entity it presses now (its stop while the dock does it). */
  _stationActions() {
    const doing = this._related('state')?.state;
    return STATION.flatMap((a) => {
      const stop = a.stop && a.busy.includes(doing) ? this._related(a.stop) : null;
      const entity = stop ?? this._related(a.key);
      return entity ? [{ ...a, entity: entity.entity_id, label: stop ? a.stopLabel : a.label, running: !!stop }] : [];
    });
  }

  /** The dock's actions, from the button in the left column: empty the bin, wash or dry the mop. */
  _showStation() {
    this._pick(null);
    const { panel, msg, clean, cancel } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    msg.textContent = this._t('stationTitle');
    cancel.textContent = this._t('close');
    this._els.station.setAttribute('aria-pressed', 'true');
    this._stationOpen = true;
    this._renderStation();
  }

  _renderStation() {
    const { list } = this._els;
    const actions = this._stationActions();
    const shown = [...list.querySelectorAll('button[data-station-entity]')].map((b) => b.dataset.stationEntity).join();
    if (!list.hidden && shown === actions.map((a) => a.entity).join()) return;   // keep focus on an unchanged list
    list.replaceChildren(...actions.map((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.stationEntity = a.entity;
      b.dataset.label = a.label;
      const icon = Object.assign(document.createElement('span'), { className: 'ico', textContent: a.icon });
      icon.setAttribute('aria-hidden', 'true');
      b.append(icon, ' ', Object.assign(document.createElement('span'), { textContent: this._t(a.label) }));
      if (a.running) b.dataset.busy = '';
      return b;
    }));
    list.hidden = !actions.length;
  }

  async _stationAction(button) {
    const { msg } = this._els, seq = this._seq;
    const action = this._t(button.dataset.label);
    button.disabled = true;
    msg.dataset.error = 'false';
    msg.textContent = this._t('sending', { action });   // washing the mop answers once the dock starts, or doesn't
    try {
      await this._hass.callService('button', 'press', {}, { entity_id: button.dataset.stationEntity });
      if (seq !== this._seq) return;   // the panel shows something else now (here, and wherever it asks this)
      msg.textContent = this._t('sent', { action });
    } catch (err) {
      const error = await this._why(err);
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('commandFailed', { error });
    } finally {
      button.disabled = false;
    }
  }

  /** Why a service failed, in the user's language: Home Assistant sends the text in English, with its key. */
  async _why(err) {
    const { translation_domain: domain, translation_key: key, translation_placeholders: values } = err ?? {};
    if (domain && key) {
      try {
        const localize = await this._hass.loadBackendTranslation('exceptions', domain);
        const text = localize(`component.${domain}.exceptions.${key}.message`, values);
        if (text) return text;
      } catch { /* the text it sent, then */ }
    }
    return err?.message ?? String(err);
  }

  /** The settings sheet alone, from the button in the left column. */
  _showSettings() {
    this._pick(null);
    const { panel, msg, clean, cancel, opts } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    opts.hidden = false;
    msg.textContent = this._t('settings');
    cancel.textContent = this._t('close');
    this._els.settings.setAttribute('aria-pressed', 'true');
    this._renderSettings();
  }

  /** The settings rows, each showing the robot's setting now; and the summary of them on the panel's Settings button. */
  _renderSettings() {
    const { opts, tune } = this._els;
    if (!opts || this._config.controls === false || (opts.hidden && tune.hidden)) return;   // nothing of it shows
    const h = this._hass, st = h.states[this._config.entity];
    const label = (s, o) => h.formatEntityState?.(s, o) ?? o.replace(/_/g, ' ');
    const mode = this._related('cleaning_mode')?.state;
    const mop = this._related('mop_attached');
    const cleaning = ['cleaning', 'returning', 'paused'].includes(st?.state);
    const rows = [];
    const summary = [];
    for (const def of SETTINGS) {
      const s = this._related(def.key);
      const options = s?.attributes.options;
      if (!options?.length) continue;
      if (!def.off?.includes(mode)) summary.push(label(s, s.state));
      const row = this._radioRow(def.key, this._t(def.label), options.map((o, i) => ({
        value: o, text: label(s, o), level: def.level ? [i + 1, options.length] : null,
        // The mode is the task's: it can't change while it runs. Mopping needs the pads on.
        disabled: (def.key === 'cleaning_mode' && (cleaning || (mop?.state === 'off' && MOPPING.includes(o)))) || !!def.off?.includes(mode),
        title: def.key === 'cleaning_mode' && mop?.state === 'off' && MOPPING.includes(o) ? this._t('fitMop') : '',
      })), s.state);
      rows.push(row);
    }
    if (rows.length) {
      const passes = [1, 2, 3].map((n) => ({ value: String(n), text: `×${n}`, disabled: cleaning }));
      rows.push(this._radioRow('repeats', this._t('repeats'), passes, String(this._repeats ?? 1)));
      if ((this._repeats ?? 1) > 1) summary.push(`×${this._repeats}`);
      if (cleaning) rows.push(Object.assign(document.createElement('p'), { className: 'note', textContent: this._t('nextCleaning') }));
    } else {
      rows.push(Object.assign(document.createElement('p'), { className: 'note', textContent: this._t('noSettings') }));
    }
    // On every state update: the rows are updated in place, so a click halfway through (or the focus) stays on its button;
    // rebuilt only when they change shape, keeping the focus on the option it was on.
    const focused = this._root.activeElement?.closest?.('[data-option]');
    const where = focused && [focused.closest('[data-key]').dataset.key, focused.dataset.option];
    if (opts.childNodes.length === rows.length) rows.forEach((row, i) => patch(opts.childNodes[i], row));
    else opts.replaceChildren(...rows);
    if (where && !focused.isConnected) opts.querySelector(`[data-key="${where[0]}"] [data-option="${where[1]}"]`)?.focus();
    tune.querySelector('span').textContent = summary.join(' · ') || this._t('settings');
    tune.setAttribute('aria-expanded', String(!opts.hidden));
    tune.setAttribute('aria-label', `${this._t('settings')}: ${summary.join(', ')}`);
  }

  /** A label and a row of options to pick one of (radio buttons), the picked one filled. */
  _radioRow(key, name, options, value) {
    const id = `opt-${key}`;
    const title = Object.assign(document.createElement('span'), { className: 'name', id, textContent: name });
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.key = key;
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-labelledby', id);
    // The row's one Tab stop: the picked option, or the first that can be picked when that one can't.
    const stop = (options.find((o) => o.value === value && !o.disabled) ?? options.find((o) => !o.disabled))?.value;
    // The thumb under the picked option: --i of --n.
    const at = options.findIndex((o) => o.value === value);
    row.style.setProperty('--n', String(options.length));
    if (at >= 0) row.style.setProperty('--i', String(at));
    row.append(...options.map((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.option = o.value;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(o.value === value));
      b.tabIndex = o.value === stop ? 0 : -1;
      b.disabled = o.disabled;
      if (o.title) b.title = o.title;
      if (o.level) {
        const meter = document.createElement('span');
        meter.className = 'meter';
        meter.setAttribute('aria-hidden', 'true');
        for (let k = 1; k <= o.level[1]; k++) {
          const bar = document.createElement('i');
          bar.style.height = `${(k / o.level[1]) * 100}%`;
          if (k <= o.level[0]) bar.dataset.on = '';
          meter.append(bar);
        }
        b.append(meter);
      }
      b.append(Object.assign(document.createElement('span'), { textContent: o.text }));
      return b;
    }));
    const field = document.createElement('div');
    field.className = 'field';
    field.append(title, row);
    return field;
  }

  /** Change one of the robot's settings (it keeps it for the next cleanings too), or the passes of the next task. */
  async _setOption(key, option) {
    if (key === 'repeats') {
      this._repeats = Number(option);
      this._renderSettings();
      return;
    }
    const s = this._related(key);
    if (!s) return;
    const { msg } = this._els, seq = this._seq;
    try {
      await this._hass.callService('select', 'select_option', { option }, { entity_id: s.entity_id });
      if (seq !== this._seq) return;
      if (this._beforeError != null && msg.dataset.error === 'true') {   // it went through: back to what the panel said
        msg.dataset.error = 'false';
        msg.textContent = this._beforeError;
      }
      this._beforeError = null;
    } catch (err) {
      if (seq !== this._seq) return;
      if (msg.dataset.error !== 'true') this._beforeError = msg.textContent;
      msg.dataset.error = 'true';
      msg.textContent = this._t('commandFailed', { error: err?.message ?? String(err) });
    }
  }

  /** Another entity of the same robot by its translation key, such as the integration's state or error sensor. */
  _related(key) {
    const h = this._hass, all = h.entities ?? {};
    const device = all[this._config.entity]?.device_id;
    if (!device) return null;
    if (this._relatedOf !== all) { this._relatedOf = all; this._relatedIds = {}; }
    const id = this._relatedIds[key] ??= Object.keys(all).find((e) => all[e].device_id === device && all[e].platform === DOMAIN
      && all[e].translation_key === key) ?? null;
    return id ? h.states[id] ?? null : null;
  }

  async _command(cmd) {
    const st = this._hass.states[this._config.entity];
    const service = cmd === 'toggle' ? (['cleaning', 'returning'].includes(st?.state) ? 'pause' : 'start') : cmd;
    try {
      await this._hass.callService('vacuum', service, {}, { entity_id: this._config.entity });
      if (service === 'start') this._repeats = 1;   // as after any cleaning started: the passes were for one task
    } catch (err) {
      this._pick(null);
      const { panel, msg, clean, cancel } = this._els;
      panel.hidden = false;
      clean.hidden = true;
      cancel.textContent = this._t('close');
      msg.dataset.error = 'true';
      msg.textContent = this._t('commandFailed', { error: err?.message ?? String(err) });
    }
  }

  _status(text, wait = false) {
    this._els.status.textContent = text;
    this._els.status.hidden = !text;
    this._els.status.dataset.wait = String(wait);
    if (text && !wait) this._say(text);
  }

  /** What stands in the map's place while there is none to show, or nothing over it. */
  _mapStatus() {
    const { entity, model } = this._config;
    if (this._noWebgl) this._status(this._t('noWebgl'));
    else if (!entity) this._status(this._t('noEntity'));
    else if (!this._map) this._status(this._t('waiting'), true);
    else if (model && !this._map.dock) this._status(this._t('noDock'), true);
    else this._status('');
  }

  _subscribe() {
    const entity = this._config?.entity;
    if (this._sub || !entity || !this._hass?.connection || !this.isConnected) return;
    this._subEntity = entity;
    // A message of the last robot's, on its way out after the entity changed, is not this one's.
    this._sub = this._hass.connection
      .subscribeMessage((map) => entity === this._config.entity && this._onMap(map), { type: `${DOMAIN}/map/subscribe`, entity_id: entity })
      .catch((err) => {
        this._sub = null;
        this._status(err?.code === 'unknown_command' ? this._t('noMap') : String(err?.message ?? err));
      });
  }

  _unsubscribe() {
    const sub = this._sub;
    this._sub = null;
    sub?.then((unsub) => unsub?.()).catch(() => {});
  }

  /** The first message has everything; later ones carry the rooms only when they changed, and the path's new strokes. */
  _onMap({ path_tail: tail, ...message }) {
    const first = !this._map;
    // A message with the rooms has all of what the robot offers: what it no longer says is off.
    const was = this._map && 'rooms' in message ? Object.fromEntries(Object.entries(this._map).filter(([k]) => !FLAGS.includes(k))) : this._map;
    // The robot can lose sight of its dock for a while: on the same map, it is where it was.
    if (!message.dock && this._map?.dock && (message.map_id ?? this._map.map_id) === this._map.map_id) delete message.dock;
    this._map = { ...was, ...message };
    if (tail) this._map.path = appendPath(this._map.path, tail);
    this._mapStatus();
    if (!this._replaying) this._scene?.setMap(this._map);   // a replay shows a past cleaning meanwhile
    if (first || 'rooms' in message) this._labelRoutines();
    if ('rooms' in message) this._dropLostRooms();
    if (this._els && (first || 'rooms' in message || 'obstacles' in message)) this._renderPlaces();
    if (this._root && (first || 'rooms' in message)) this._labelDownload();
    if (this._els && (first || 'restrictions' in message)) this._els.restrict.hidden = !this._map.restrictions;
    if (this._hass) this._renderHead();
  }

  _renderRoutines() {
    const box = this._els.routines;
    box.replaceChildren(...this._config.routines.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.routine = String(i);
      return b;
    }));
    box.hidden = !this._config.routines.length;
    this._labelRoutines();
  }

  /** A routine's button shows its name, or its rooms; it is off until the map has every room it names. */
  _labelRoutines() {
    const rooms = this._map?.rooms ?? {};
    this._els.routines.querySelectorAll('button').forEach((b) => {
      const r = this._config.routines[b.dataset.routine];
      const ids = routineRooms(this._map?.rooms, r.rooms);
      b.textContent = r.name || r.rooms.map((x, i) => rooms[ids[i]]?.name ?? x).join(' + ');
      b.disabled = !this._map || ids.includes(null);
      const missing = r.rooms.filter((_, i) => ids[i] == null);
      b.title = b.disabled && this._map ? this._t('missing', { n: missing.length, rooms: missing.join(', ') }) : '';
    });
  }

  async _runRoutine(i) {
    const r = this._config.routines[i];
    const segments = routineRooms(this._map?.rooms, r.rooms);
    if (!this._map || segments.includes(null)) return;
    const data = { segments };
    for (const k of ['repeats', 'suction_level', 'water_volume']) if (r[k] != null) data[k] = r[k];
    const name = this._els.routines.querySelector(`[data-routine="${i}"]`).textContent;
    this._pick(null);
    const { panel, clean, cancel } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    cancel.textContent = this._t('close');
    await this._start(data, name);
  }

  _labelDownload() {
    this._root.querySelector('[data-download]').setAttribute('aria-label', this._t(this._map?.views ? 'downloadFrames' : 'download'));
  }

  /**
   * The robot's floor plan as JSON, to build a 3D model of the house on it (see docs/house-model.md); with the camera's
   * frames kept for that (a robot on Valetudo), a zip of both from the integration, with the camera as the card has it.
   */
  async _download() {
    if (!this._map?.grid) return;
    if (this._map.views) {
      const eye = this._config.camera || EYE, query = new URLSearchParams({ fov: eye.fov, height: eye.height, tilt: eye.tilt });
      try {
        const { path } = await this._hass.callWS({
          type: 'auth/sign_path', path: `/api/${DOMAIN}/house/${this._config.entity}?${query}`, expires: 60,
        });
        const a = document.createElement('a');
        a.href = path;
        a.download = `house-${this._map.map_id}.zip`;
        a.click();
      } catch (err) {
        this._status(String(err?.message ?? err));
      }
      return;
    }
    const { map_id, grid, cells, rooms, dock } = this._map;
    const blob = new Blob([JSON.stringify({ map_id, grid, cells, rooms, dock })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `floor-plan-${map_id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 0);
  }

  /** In zone mode a drag on the floor draws a zone to clean, instead of turning the view; Cancel leaves it. */
  _setZoneMode(on) {
    this._pick(null);
    this._zoneMode = on;
    this._scene?.setZoneMode(on);
    this._renderButtons();
    if (!on) return;
    const { panel, msg, clean, cancel } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    msg.textContent = this._t('drawZone');
    cancel.textContent = this._t('cancel');
  }

  /**
   * Editing what the robot keeps to: a drag on the floor draws a no-go zone, a no-mop zone or a virtual wall (the kind
   * picked in the drawer), a tap picks one to delete. Nothing reaches the robot until Save, which sends them all.
   */
  _setRestrictMode(on) {
    this._pick(null);
    if (!on || !this._map?.restrictions) return;
    const r = this._map.restrictions;
    const box = (corners) => {
      const xs = corners.map((p) => p[0]), ys = corners.map((p) => p[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };
    const draft = { walls: (r.walls ?? []).map((w) => [...w]), no_go: (r.no_go ?? []).map(box), no_mop: (r.no_mop ?? []).map(box) };
    this._restrict = { kind: 'no_go', draft, done: [], picked: null };
    this._scene?.setRestrictMode('no_go');
    this._renderButtons();
    this._renderRestrict();
  }

  _changeRestrictions(change) {
    const r = this._restrict;
    r.done.push(structuredClone(r.draft));
    change(r.draft);
    r.picked = null;
    r.saved = false;
    this._renderRestrict();
  }

  _addRestriction(kind, shape) {
    if (this._restrict) this._changeRestrictions((d) => d[kind === 'wall' ? 'walls' : kind].push(shape));
  }

  /** The wall nearest a tap (within 25 cm), else the smallest zone under it; again on the same one leaves it. */
  _pickRestriction([x, y]) {
    const r = this._restrict;
    if (!r) return;
    let best = null;
    r.draft.walls.forEach(([x0, y0, x1, y1], index) => {
      const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
      const d = Math.hypot(x - (x0 + t * dx), y - (y0 + t * dy));
      if (d <= 250 && (!best || d < best.d)) best = { kind: 'walls', index, d };
    });
    if (!best) {
      for (const kind of ['no_go', 'no_mop']) r.draft[kind].forEach(([x0, y0, x1, y1], index) => {
        const area = (x1 - x0) * (y1 - y0);
        if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && (!best || area < best.area)) best = { kind, index, area };
      });
    }
    const same = best && r.picked?.kind === best.kind && r.picked.index === best.index;
    r.picked = best && !same ? { kind: best.kind, index: best.index } : null;
    this._renderRestrict();
  }

  _deleteRestriction() {
    const p = this._restrict?.picked;
    if (p) this._changeRestrictions((d) => d[p.kind].splice(p.index, 1));
  }

  _undoRestrict() {
    const r = this._restrict;
    if (!r?.done.length) return;
    r.draft = r.done.pop();
    r.picked = null;
    this._renderRestrict();
  }

  async _saveRestrictions() {
    const r = this._restrict;
    if (!r) return;
    const { msg, clean } = this._els, sent = r.done.length;
    clean.disabled = true;
    try {
      await this._hass.callService(DOMAIN, 'vacuum_set_restricted_zone', { walls: r.draft.walls, zones: r.draft.no_go, no_mops: r.draft.no_mop },
        { entity_id: this._config.entity });
      if (this._restrict !== r) return;
      r.done = r.done.slice(sent);   // what was drawn since is still to save
      r.saved = !r.done.length;
      this._renderRestrict();
    } catch (err) {
      if (this._restrict !== r) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('saveFailed', { error: err?.message ?? String(err) });
    } finally {
      if (this._restrict === r) clean.disabled = false;
    }
  }

  /** The drawer while editing: the kind to draw, what there is, and Undo, Delete and Save. */
  _renderRestrict() {
    const r = this._restrict;
    if (!r) return;
    const { draft, kind, picked } = r;
    this._scene?.setRestrictMode(kind);
    this._scene?.setRestrictions({ walls: draft.walls, no_go: draft.no_go.map(rectCorners), no_mop: draft.no_mop.map(rectCorners) }, picked);
    const { panel, msg, kinds, clean, cancel, undo, second } = this._els;
    const colour = { no_go: 'var(--error-color, #db4437)', no_mop: '#b44dff', wall: 'var(--error-color, #db4437)' };
    panel.hidden = false;
    kinds.hidden = false;
    if (!kinds.firstChild) kinds.innerHTML = Object.keys(colour).map((k) => `<button type="button" data-kind="${k}" style="--kind: ${colour[k]}"></button>`).join('');
    for (const b of kinds.children) {
      b.textContent = this._t(b.dataset.kind);
      b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
    }
    this._labelMap();
    const count = ['no_go', 'no_mop', 'walls'].map((k) => this._t(`count_${k}`, { n: draft[k].length })).join(', ');
    msg.dataset.error = 'false';
    const name = picked && this._t(picked.kind === 'walls' ? 'wall' : picked.kind);
    msg.textContent = r.saved ? this._t('saved') : picked ? this._t('restrictPicked', { kind: name })
      : `${this._t('drawRestrict', { kind: this._t(kind).toLowerCase() })} · ${count}`;
    undo.hidden = !r.done.length;
    undo.textContent = this._t('undoChange');
    second.hidden = !picked;
    second.textContent = this._t('deleteIt');
    this._second = () => this._deleteRestriction();
    clean.hidden = !r.done.length;
    clean.textContent = this._t('save');
    cancel.textContent = this._t(r.done.length ? 'cancel' : 'close');
  }

  /** In point mode a tap on the floor picks a spot: to clean around it, or to send the robot there. */
  _setPointMode(on) {
    this._pick(null);
    this._pointMode = on;
    this._scene?.setPointMode(on);
    this._renderButtons();
    if (!on) return;
    const { panel, msg, clean, cancel } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    msg.textContent = this._t('pickPoint');
    cancel.textContent = this._t('cancel');
  }

  _offerPoint(at) {
    this._seq++;   // an answer about the last spot isn't about this one
    this._point = at;
    this._scene?.showPoint(at);
    const { msg, clean, cancel, second } = this._els;
    clean.disabled = second.disabled = false;
    const room = this._map?.rooms?.[roomAt(this._map, ...at)]?.name;
    msg.dataset.error = 'false';
    msg.textContent = room ? this._t('spotPicked', { room }) : this._t('spotFloor');
    cancel.textContent = this._t('cancel');
    clean.hidden = false;
    clean.textContent = this._t('spot');
    second.hidden = false;
    second.textContent = this._t('goHere');
    this._second = () => this._goHere();
    this._offerSettings();
  }

  async _goHere() {
    if (!this._point) return;
    const [x, y] = this._point;
    const { msg, cancel, second } = this._els, seq = this._seq;
    second.disabled = true;
    try {
      await this._hass.callService(DOMAIN, 'vacuum_goto', { x, y }, { entity_id: this._config.entity });
      if (seq !== this._seq) return;
      msg.dataset.error = 'false';
      msg.textContent = this._t('going');
      cancel.textContent = this._t('close');
    } catch (err) {
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('failed', { error: err?.message ?? String(err) });
    } finally {
      if (seq === this._seq) second.disabled = false;
    }
  }

  /**
   * A tap on an obstacle the robot found: its photo, and what the AI makes of it; and with the cloud (obstacles with a
   * code), to have the robot go over it from now on, or avoid it again. Valetudo can't be told to.
   */
  _offerObstacle(o) {
    this._pick(null);
    const { panel, msg, clean, cancel } = this._els;
    const name = thingLabel(o.type, this._lang());
    panel.hidden = false;
    msg.dataset.error = 'false';
    msg.textContent = this._t(o.ignored ? 'ignored' : 'avoided', { thing: name });
    // How close it went, measured on its path (the robot doesn't say what room it leaves).
    const gap = margins([o], this._map?.path).get(o);
    if (gap != null) msg.textContent += `. ${this._t('passedAt', { cm: Math.round(gap / 10) })}`;
    cancel.textContent = this._t('close');
    clean.hidden = o.code == null;
    clean.textContent = this._t(o.ignored ? 'avoid' : 'ignore');
    this._obstacle = o;
    if (o.photo) {
      this._showPhoto(o);
      this._describe(o);
    }
  }

  /** With the AI on (docs/AI.md): what the AI makes of an obstacle's photo, under it. */
  async _describe(o) {
    if (!this._map?.ai) return;
    const seq = this._seq, box = this._els.ai;
    box.replaceChildren(Object.assign(document.createElement('span'), { textContent: this._t('aiLooking') }));
    box.hidden = false;
    let d;
    try {
      d = await this._hass.callWS({ type: `${DOMAIN}/ai/obstacle`, entity_id: this._config.entity, photo: o.photo });
    } catch {
      d = null;
    }
    if (seq !== this._seq || this._obstacle !== o) return;   // another tap since
    if (!d) { box.hidden = true; return; }
    const line = document.createElement('div');
    line.append(Object.assign(document.createElement('b'), { textContent: d.thing }), d.description ? ` — ${d.description}` : '');
    const chips = document.createElement('div');
    chips.className = 'chips';
    const chip = (text, warn = false) => {
      const c = Object.assign(document.createElement('span'), { className: 'chip', textContent: text });
      c.dataset.warn = String(warn);
      chips.append(c);
    };
    if (d.pet_waste) chip(this._t('aiPetWaste'), true);
    if (d.pick_up) chip(this._t('aiPickUp'));
    if (d.avoid === false) chip(this._t('aiGoOver'));
    box.replaceChildren(line, ...(chips.childNodes.length ? [chips] : []));
    this._say([line, ...chips.childNodes].map((x) => x.textContent).join('. '));
  }

  /** With the AI on: what the robot's camera last saw in a room, with that frame. */
  async _showRoomThings(room) {
    if (!this._map?.ai) return;
    const seq = this._seq, { ai, photo } = this._els;
    let seen;
    try {
      seen = await this._hass.callWS({ type: `${DOMAIN}/ai/room`, entity_id: this._config.entity, room: Number(room) });
    } catch {
      return;
    }
    if (seq !== this._seq || !seen?.things?.length) return;
    const when = seen.when ? new Date(seen.when * 1000).toLocaleString(this._lang(), { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const list = document.createElement('ul');
    for (const t of seen.things) {
      const li = document.createElement('li');
      li.append(Object.assign(document.createElement('b'), { textContent: t.thing }), t.where ? ` — ${t.where}` : '');
      if (t.under_furniture) li.append(` (${this._t('aiUnder')})`);
      list.append(li);
    }
    ai.replaceChildren(Object.assign(document.createElement('span'), { textContent: this._t('aiSeenHere', { when }) }), list);
    ai.hidden = false;
    this._say([...ai.querySelectorAll('span, li')].map((x) => x.textContent).join('. '));
    if (seen.picture) {
      try {
        const { path } = await this._hass.callWS({ type: 'auth/sign_path', path: seen.picture, expires: 60 });
        if (seq !== this._seq) return;
        photo.alt = this._t('aiFrameOf', { room: this._map.rooms?.[room]?.name ?? `#${room}` });
        photo.src = path;
        photo.hidden = false;
      } catch { /* the list says it all the same */ }
    }
  }

  /** The photo the robot took of an obstacle, through Home Assistant (it stays on the robot); nothing if there is none. */
  async _showPhoto(o) {
    const seq = this._seq, photo = this._els.photo;
    try {
      const { path } = await this._hass.callWS({
        type: 'auth/sign_path', path: `/api/${DOMAIN}/obstacle_photo/${this._config.entity}/${encodeURIComponent(o.photo)}`, expires: 60,
      });
      if (seq !== this._seq || this._obstacle !== o) return;   // another tap since
      photo.alt = this._t('photoOf', { thing: thingName(o.type, this._lang()) });
      photo.src = path;
      photo.hidden = false;
    } catch { /* no photo: the drawer says what to do about it all the same */ }
  }

  async _ignoreObstacle() {
    const o = this._obstacle;
    if (!o) return;
    const { msg, clean } = this._els, seq = this._seq;
    clean.disabled = true;
    try {
      await this._hass.callService(DOMAIN, 'vacuum_set_obstacle_ignore', { x: Math.trunc(o.x), y: Math.trunc(o.y), obstacle_ignored: !o.ignored },
        { entity_id: this._config.entity });
      o.ignored = !o.ignored;
      if (this._map && !this._replaying) this._scene?.setMap({ ...this._map, obstacles: [...(this._map.obstacles ?? [])] });
      if (seq !== this._seq) return;
      msg.dataset.error = 'false';
      msg.textContent = this._t(o.ignored ? 'ignored' : 'avoided', { thing: thingLabel(o.type, this._lang()) });
      clean.textContent = this._t(o.ignored ? 'avoid' : 'ignore');
    } catch (err) {
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('commandFailed', { error: err?.message ?? String(err) });
    } finally {
      if (seq === this._seq) clean.disabled = false;
    }
  }

  /** A zone drawn joins the others drawn since zone mode began, up to MAX_ZONES. */
  _offerZone(rect) {
    const zones = this._zones ?? [];
    if (zones.length >= MAX_ZONES) {
      this._scene.setZones(zones);
      this._els.msg.dataset.error = 'true';
      this._els.msg.textContent = this._t('maxZones', { n: MAX_ZONES });
      return;
    }
    this._zones = [...zones, rect];
    this._renderZones();
  }

  _undoZone() {
    this._zones = (this._zones ?? []).slice(0, -1);
    this._renderZones();
  }

  /** The zones drawn, on the floor and on the panel: their sizes, and the button that cleans them. */
  _renderZones() {
    const zones = this._zones ?? [];
    this._scene?.setZones(zones);
    const { panel, msg, clean, cancel, undo } = this._els;
    const m = (mm) => (mm / 1000).toLocaleString(this._lang(), { maximumFractionDigits: 1 });
    const size = (r) => `${m(r[2] - r[0])} × ${m(r[3] - r[1])} m`;
    panel.hidden = false;
    msg.dataset.error = 'false';
    cancel.textContent = this._t('cancel');
    undo.textContent = this._t('undo');
    undo.hidden = !zones.length;
    if (!zones.length) {
      msg.textContent = this._t('drawZone');
      clean.hidden = true;
      this._els.tune.hidden = true;
      this._els.opts.hidden = true;
      return;
    }
    const [one] = zones;
    msg.textContent = zones.length === 1
      ? this._t('zoneSize', { w: m(one[2] - one[0]), h: m(one[3] - one[1]) })
      : this._t('zones', { n: zones.length, sizes: zones.map(size).join(' · ') });
    clean.hidden = false;
    clean.textContent = zones.length === 1 ? this._t('cleanZone') : this._t('cleanZones', { n: zones.length });
    this._offerSettings();
  }

  /** The last cleanings, to replay one, and the coverage of the last few. */
  async _showHistory() {
    this._pick(null);
    const { panel, msg, list, coverage, clean, cancel } = this._els;
    panel.hidden = false;
    clean.hidden = true;
    cancel.textContent = this._t('close');
    this._els.history.setAttribute('aria-pressed', 'true');
    const seq = this._seq;
    let cleanings;
    try {
      ({ cleanings } = await this._hass.callWS({ type: `${DOMAIN}/history`, entity_id: this._config.entity }));
    } catch (err) {
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('noReplay', { error: err?.message ?? String(err) });
      return;
    }
    if (seq !== this._seq) return;   // the panel closed, or shows something else, meanwhile
    this._cleanings = cleanings;
    msg.textContent = this._t(cleanings.length ? 'lastCleanings' : 'noHistory');
    const rooms = this._map?.rooms ?? {};
    const when = (s) => new Date(s * 1000).toLocaleString(this._lang(), { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    list.replaceChildren(...cleanings.slice(0, 10).map((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.start = String(c.start);
      b.disabled = !c.has_map;
      const where = c.rooms.length ? c.rooms.map((r) => rooms[r]?.name ?? `#${r}`).join(', ') : this._t('whole');
      // When on the first line; how long, how much and where under it.
      const what = [c.duration != null && `${c.duration} min`, c.area != null && `${c.area} m²`, where].filter(Boolean).join(', ');
      b.append(Object.assign(document.createElement('span'), { className: 'when', textContent: when(c.start) }), ' ',
        Object.assign(document.createElement('span'), { className: 'what', textContent: what }));
      return b;
    }));
    list.hidden = !cleanings.length;
    coverage.hidden = !cleanings.some((c) => c.has_map);
    coverage.textContent = this._t('coverage');
    coverage.setAttribute('aria-pressed', String(!!this._coverage));
  }

  async _path(start) {
    return this._hass.callWS({ type: `${DOMAIN}/history/path`, entity_id: this._config.entity, start });
  }

  /** Play a past cleaning back on the map, REPLAY_SPEED times faster than the robot went. */
  async _replay(start) {
    const { msg, list, cancel } = this._els;
    const when = new Date(start * 1000).toLocaleString(this._lang(), { weekday: 'long', hour: '2-digit', minute: '2-digit' });
    const seq = ++this._seq;   // a later tap, or closing the panel, makes this one stale
    let past;
    try {
      past = await this._path(start);
    } catch (err) {
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('noReplay', { error: err?.message ?? String(err) });
      return;
    }
    if (seq !== this._seq) return;
    if (this._map && past.map_id !== this._map.map_id) {
      msg.dataset.error = 'true';
      msg.textContent = this._t('otherMap');
      return;
    }
    const points = past.path.flatMap((s) => s.points.map((p) => [...p, s.mode]));
    if (points.length < 2) {   // called off at the dock
      msg.dataset.error = 'true';
      msg.textContent = this._t('emptyReplay');
      return;
    }
    this._stopReplay();
    list.hidden = true;
    msg.dataset.error = 'false';
    msg.textContent = this._t('replaying', { when, speed: REPLAY_SPEED });
    cancel.textContent = this._t('live');
    const length = points.slice(1).reduce((d, p, i) => d + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
    const dur = Math.min(90000, Math.max(8000, length / 0.3 / REPLAY_SPEED));   // the robot does about 0.3 m/s
    const t0 = performance.now();
    const frame = () => {
      const s = Math.min(1, (performance.now() - t0) / dur), n = Math.max(2, Math.round(s * points.length));
      // The path as far as it had gone, in its strokes.
      const path = [];
      for (const [x, y, mode] of points.slice(0, n)) {
        if (path.at(-1)?.mode !== mode) path.push({ mode, points: path.length ? [path.at(-1).points.at(-1)] : [] });
        path.at(-1).points.push([x, y]);
      }
      const [a, b] = [points[n - 2], points[n - 1]];
      const angle = Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
      this._scene?.setMap({ ...this._map, path, robot: [b[0], b[1], angle], active: past.rooms, room: null, obstacles: [], new_cells: [] });
      if (s >= 1) {
        clearInterval(this._replaying);
        this._replaying = -1;   // finished: the map stays on the end of the replay until Live
        msg.textContent = this._t('replayed', { when });
      }
    };
    this._replaying = setInterval(frame, 120);
    frame();
  }

  _stopReplay() {
    if (!this._replaying) return;
    clearInterval(this._replaying);
    this._replaying = null;
    if (this._map) this._scene?.setMap(this._map);
  }

  async _toggleCoverage() {
    const { coverage } = this._els;
    if (this._coverageBusy) return;   // still fetching the last ones: a second tap would fetch them again
    if (this._coverage) {
      this._coverage = null;
      this._scene?.setCoverage(null);
    } else {
      const starts = (this._cleanings ?? []).filter((c) => c.has_map && c.map_id === this._map?.map_id).slice(0, COVERAGE);
      const paths = [], { entity } = this._config;
      this._coverageBusy = true;
      try {
        for (const c of starts) paths.push((await this._path(c.start).catch(() => null))?.path ?? []);
      } finally {
        this._coverageBusy = false;
      }
      if (entity !== this._config.entity) return;
      this._coverage = paths;
      this._scene?.setCoverage(paths);
    }
    coverage.setAttribute('aria-pressed', String(!!this._coverage));
  }

  /** A tap on a room offers to clean it; a tap elsewhere or Cancel closes the offer (and leaves zone mode). */
  _pick(id) {
    this._seq++;   // whatever the panel was waiting for is stale now
    this._stopReplay();
    if (this._els) {
      this._els.photo.hidden = true;
      this._els.photo.removeAttribute('src');
      this._els.ai.hidden = true;
      this._els.ai.replaceChildren();
      this._els.list.hidden = true;
      this._els.coverage.hidden = true;
      this._els.opts.hidden = true;
      this._els.tune.hidden = true;
      this._els.look.hidden = true;
      this._els.settings.setAttribute('aria-pressed', 'false');
      this._els.station.setAttribute('aria-pressed', 'false');
      this._els.history.setAttribute('aria-pressed', 'false');
      this._stationOpen = false;
    }
    if (id == null && this._zoneMode) {
      this._zoneMode = false;
      this._zones = [];
      this._scene?.setZoneMode(false);
      if (this._root) this._renderButtons();
    }
    if (this._split) {
      this._split = null;
      this._scene?.setRestrictMode(null);
      this._scene?.setRestrictions(null);
      if (this._root) this._labelMap();
    }
    if (id == null && this._restrict) {
      this._restrict = null;
      this._scene?.setRestrictMode(null);
      this._scene?.setRestrictions(null);
      if (this._els) this._els.kinds.hidden = true;
      if (this._root) this._renderButtons();
    }
    if (id == null && this._pointMode) {
      this._pointMode = false;
      this._point = null;
      this._scene?.setPointMode(false);
      if (this._root) this._renderButtons();
    }
    this._second = null;
    this._obstacle = null;
    this._beforeError = null;
    if (this._els) {
      this._els.undo.hidden = true;
      this._els.second.hidden = true;
      this._els.clean.disabled = this._els.second.disabled = false;   // they waited for an answer about something else
    }
    // A tap on a room adds it to the rooms to clean, or takes it off again; anywhere else clears them.
    const rooms = this._map?.rooms ?? {};
    const picked = (this._picked ?? []).filter((r) => rooms[r]);
    const key = id != null && rooms[id] ? String(id) : null;
    this._picked = key == null ? [] : picked.includes(key) ? picked.filter((r) => r !== key) : [...picked, key];
    this._offerRooms();
  }

  /** The panel for the rooms picked: to clean them, merge or split them, or look closer at one; none closes it. */
  _offerRooms() {
    const rooms = this._map?.rooms ?? {};
    this._scene?.select(this._picked);
    if (this._els) this._renderPlaces();
    const { panel, msg, clean, cancel } = this._els;
    panel.hidden = !this._picked.length;
    msg.dataset.error = 'false';
    msg.textContent = '';
    if (!this._picked.length) return;
    const name = (r) => rooms[r]?.name ?? `#${r}`;
    clean.hidden = false;
    if (this._picked.length === 1) {
      clean.textContent = this._t('clean', { room: name(this._picked[0]) });
    } else {
      msg.textContent = this._t('rooms', { rooms: this._picked.map(name).join(' → ') });
      clean.textContent = this._t('cleanRooms', { n: this._picked.length });
    }
    cancel.textContent = this._t('cancel');
    this._offerSettings();
    this._offerRoomEdits();
    if (this._picked.length === 1) {
      this._els.look.hidden = !this._scene;
      this._els.look.lastElementChild.textContent = this._t('look');
      this._showRoomThings(this._picked[0]);
    }
  }

  /** Only these of the rooms picked stay picked, and the panel says so. */
  _keepPicked(rooms) {
    this._pick(null);
    this._picked = rooms;
    if (rooms.length) this._offerRooms();
  }

  /** A room merged, split or gone from the robot's map can't be cleaned: it is no longer picked. */
  _dropLostRooms() {
    if (this._editing) return;   // the card asked for it: the answer says what the panel does
    const picked = this._picked ?? [], left = picked.filter((r) => this._map.rooms?.[r]);
    if (left.length < picked.length) this._keepPicked(this._split ? [] : left);
  }

  /** The room picked, up close: the drawer closes, for the map to have its place. */
  _lookCloser() {
    const [room] = this._picked ?? [];
    this._opener = this._scene?.renderer.domElement;   // the keyboard goes on to the map
    this._pick(null);
    if (room == null) return;
    this._follow = false;
    this._scene?.setFollow(false);
    this._scene?.showRoom(room);
    this._renderButtons();
  }

  /** On a robot that can (Valetudo), two rooms picked can be merged, and one split along a line drawn across it. */
  _offerRoomEdits() {
    const picked = this._picked ?? [], { second, msg } = this._els;
    if (!this._map?.room_edits || !picked.length || picked.length > 2) return;
    const name = (r) => this._map.rooms[r]?.name ?? `#${r}`;
    second.hidden = false;
    second.disabled = false;
    if (picked.length === 2) {
      second.textContent = this._t('merge');
      this._second = () => {
        msg.textContent = this._t('mergeHow', { a: name(picked[0]), b: name(picked[1]) });
        this._roomEdit('vacuum_merge_segments', { segments: picked.map(Number) });
      };
    } else {
      second.textContent = this._t('split');
      this._second = () => this._startSplit(picked[0]);
    }
  }

  _startSplit(room) {
    const { msg, clean, second } = this._els;
    const name = this._map.rooms[room]?.name ?? `#${room}`;
    this._split = { room, line: null };
    this._scene?.setRestrictMode('wall');
    this._labelMap();
    this._renderPlaces();
    msg.textContent = this._t('splitHow', { room: name });
    clean.textContent = this._t('splitHere', { room: name });
    this._els.look.hidden = true;
    clean.disabled = true;
    second.hidden = true;
    this._els.tune.hidden = true;
    this._els.opts.hidden = true;
  }

  _splitLine(line) {
    this._split.line = line;
    this._scene?.setRestrictions({ walls: [line], no_go: [], no_mop: [] });
    this._els.clean.disabled = false;
  }

  /** Ask the robot to merge or split rooms; the map it sends next shows them. Done, the panel closes. */
  async _roomEdit(service, data) {
    const { msg, clean, second } = this._els, seq = this._seq;
    clean.disabled = second.disabled = true;
    this._editing = true;
    try {
      await this._hass.callService(DOMAIN, service, data, { entity_id: this._config.entity });
      if (seq === this._seq) this._pick(null);
    } catch (err) {
      if (seq !== this._seq) return;
      msg.dataset.error = 'true';
      msg.textContent = this._t('editFailed', { error: err?.message ?? String(err) });
      clean.disabled = second.disabled = false;
    } finally {
      this._editing = false;
      this._dropLostRooms();
    }
  }

  /** On an offer to clean, the settings it will clean with, as a button that opens them. */
  _offerSettings() {
    const { tune, settings } = this._els;
    tune.hidden = settings.hidden;
    this._renderSettings();
  }

  async _clean() {
    if (this._split) {
      if (this._split.line) await this._roomEdit('vacuum_split_segments', { segment: Number(this._split.room), line: this._split.line });
      return;
    }
    if (this._restrict) { await this._saveRestrictions(); return; }
    if (this._obstacle) { await this._ignoreObstacle(); return; }
    if (this._point) { await this._cleanSpot(); return; }
    const ids = this._picked ?? [], zones = this._zones ?? [];
    if (!ids.length && !zones.length) return;
    const { clean } = this._els, seq = this._seq;
    clean.disabled = true;
    try {
      const repeats = (this._repeats ?? 1) > 1 ? { repeats: this._repeats } : {};
      const name = (r) => this._map.rooms[r]?.name ?? `#${r}`;
      // One call for them all: the robot cleans the rooms in the order they were picked, the zones as drawn.
      const started = zones.length
        ? await this._start({ zone: zones, ...repeats }, zones.length === 1 ? this._t('theZone') : this._t('theZones', { n: zones.length }), 'vacuum_clean_zone')
        : await this._start({ segments: ids.map(Number), ...repeats }, ids.map(name).join(', '));
      if (started && seq !== this._seq) {   // another room was tapped meanwhile: those the robot took are no longer to clean
        const left = this._picked.filter((r) => !ids.includes(r));
        if (left.length < this._picked.length) this._keepPicked(left);
      } else if (started) {
        // That task has its rooms and zones: a tap or a drag now starts a new pick (the zones stay drawn till closed).
        this._picked = [];
        this._zones = [];
        clean.hidden = true;
        this._els.undo.hidden = true;
        this._els.tune.hidden = this._els.look.hidden = true;
        this._els.opts.hidden = true;
      }
    } finally {
      if (seq === this._seq) clean.disabled = false;
    }
  }

  async _cleanSpot() {
    const { clean, second } = this._els, seq = this._seq;
    clean.disabled = true;
    try {
      const repeats = (this._repeats ?? 1) > 1 ? { repeats: this._repeats } : {};
      if (await this._start({ points: [this._point], ...repeats }, this._t('theSpot'), 'vacuum_clean_spot') && seq === this._seq) {
        clean.hidden = true;
        second.hidden = true;
        this._els.tune.hidden = true;
        this._els.opts.hidden = true;
      }
    } finally {
      if (seq === this._seq) clean.disabled = false;
    }
  }

  /** Start cleaning rooms (or a zone) and say so on the panel, if it still shows them; true if the robot took it. */
  async _start(data, name, service = 'vacuum_clean_segment') {
    const { msg, cancel } = this._els, seq = this._seq;
    try {
      await this._hass.callService(DOMAIN, service, data, { entity_id: this._config.entity });
      this._repeats = 1;   // the passes are for that task: the next one-tap cleaning goes once
      if (seq !== this._seq) return true;
      msg.dataset.error = 'false';
      msg.textContent = this._t('started', { room: name });
      cancel.textContent = this._t('close');
      return true;
    } catch (err) {
      if (seq !== this._seq) return false;
      msg.dataset.error = 'true';
      msg.textContent = this._t('failed', { error: err?.message ?? String(err) });
      return false;
    }
  }
}

if (!customElements.get('dreame-vacuum-3d-card')) {
  customElements.define('dreame-vacuum-3d-card', DreameVacuum3DCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'dreame-vacuum-3d-card',
    name: 'Dreame Vacuum 3D Card',
    description: 'The robot moving through a 3D model of your house',
    preview: false,
    documentationURL: 'https://github.com/dortizesquivel/dreame-vacuum-3d',
  });
  console.info('%c DREAME-VACUUM-3D-CARD ', 'color:#fff;background:#03a9f4;font-weight:700');
}
