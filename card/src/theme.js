// HA theme colours (CSS variables) converted to opaque hex for three.js.

// A house model in the futuristic style: violet, apart from the accent the robot and its path use.
const MODEL = { light: '#7350d8', dark: '#a68bf5' };

let probe;
function rgbOf(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return { r: parseInt(value.slice(1, 3), 16), g: parseInt(value.slice(3, 5), 16), b: parseInt(value.slice(5, 7), 16), a: 1 };
  probe ??= document.createElement('canvas').getContext('2d');
  probe.fillStyle = '#010203';
  probe.fillStyle = value;
  const out = probe.fillStyle;
  if (out === '#010203' && value.replace(/\s/g, '').toLowerCase() !== '#010203') return null;  // invalid colour
  if (out.startsWith('#')) return { r: parseInt(out.slice(1, 3), 16), g: parseInt(out.slice(3, 5), 16), b: parseInt(out.slice(5, 7), 16), a: 1 };
  const [r, g, b, a = 1] = out.match(/[\d.]+/g).map(Number);
  return { r, g, b, a };
}

const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** CSS colour to hex. Translucent colours (e.g. --divider-color) are blended over `over`. */
export function cssColor(value, fallback, over) {
  const c = value ? rgbOf(value) : null;
  if (!c) return fallback;
  if (c.a >= 1 || !over) return hex(c);
  const o = rgbOf(over);
  return hex({ r: c.r * c.a + o.r * (1 - c.a), g: c.g * c.a + o.g * (1 - c.a), b: c.b * c.a + o.b * (1 - c.a) });
}

export function mix(a, b, t) {
  const ca = rgbOf(a), cb = rgbOf(b);
  return hex({ r: ca.r + (cb.r - ca.r) * t, g: ca.g + (cb.g - ca.g) * t, b: ca.b + (cb.b - ca.b) * t });
}

/** How bright a colour looks, from 0 (black) to 1 (white), as WCAG measures it. */
function brightness(color) {
  const { r, g, b } = rgbOf(color);
  const [R, G, B] = [r, g, b].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** How much two colours stand apart, from 1 to 21: WCAG asks 4.5 of text and 3 of what else has to be seen. */
export function contrast(a, b) {
  const [low, high] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** `color` as it is if it can be read on (or under) `other`, else darkened or lightened as little as it takes. */
export function legible(color, other, enough = 4.5) {
  const end = contrast('#000000', other) > contrast('#ffffff', other) ? '#000000' : '#ffffff';
  for (let t = 0; t < 1; t += 0.04) {
    const c = mix(color, end, t);
    if (contrast(c, other) >= enough) return c;
  }
  return end;
}

/**
 * The card's own colours, from the theme's: its accent and its red as they can be read, filled with the text the theme puts
 * on them and as text on the card, and its softer text. Home Assistant's own blue under white, or on it, is too light.
 */
export function readableColors(theme) {
  const { accent, error, bg, fg, fg2, onAccent } = theme;
  const drawer = mix(bg, accent, 0.04);
  return {
    '--dv-accent': legible(accent, onAccent),
    '--dv-accent-text': legible(accent, bg),
    '--dv-error': legible(error, '#ffffff'),
    '--dv-error-text': legible(error, mix(drawer, error, 0.1)),
    '--dv-soft': legible(fg2, mix(drawer, fg, 0.07)),
  };
}

export function readTheme(el, dark) {
  const cs = getComputedStyle(el);
  const v = (name) => cs.getPropertyValue(name).trim();
  const bg = cssColor(v('--ha-card-background') || v('--card-background-color'), dark ? '#1c1c1c' : '#ffffff');
  return {
    dark,
    bg,
    fg: cssColor(v('--primary-text-color'), dark ? '#e1e1e1' : '#212121', bg),
    fg2: cssColor(v('--secondary-text-color'), dark ? '#9b9b9b' : '#727272', bg),
    line: cssColor(v('--divider-color'), dark ? '#2f2f2f' : '#e0e0e0', bg),
    accent: cssColor(v('--primary-color'), '#03a9f4', bg),
    onAccent: cssColor(v('--text-primary-color'), '#ffffff', bg),
    warning: cssColor(v('--warning-color'), '#ffa600', bg),
    error: cssColor(v('--error-color'), '#db4437', bg),
    model: dark ? MODEL.dark : MODEL.light,
  };
}
