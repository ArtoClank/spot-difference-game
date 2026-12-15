// scenes.js — slot-based scene generation for Second Look.
//
// A scene is a list of slots (a cat on a chair, a hanging lamp, a jar on a
// shelf). Picture A and picture B are built from the SAME slot list; B is an
// exact copy of A with a declared list of changes applied, one per slot.
// Because nothing else can drift, the answer key cannot be wrong: diffing A
// against B slot by slot always yields exactly the declared changes. The
// test suite proves that invariant over 500 seeds.
//
// Every change is a small event that could really happen in the place a
// moment later: a cat moves chairs, the OPEN sign flips, steam stops, a
// lantern is lit, a clock's hands advance. Each change carries the sentence
// the game shows when you find it.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Colour pairs are far apart in lightness as well as hue, so every colour
// change is visible by light-versus-dark alone (red/green colour-blind safe).
const PAIRS = [
  ['#e4572e', '#2e86ab'], ['#f2c14e', '#5b3a8e'], ['#2a9d8f', '#e76f51'],
  ['#264653', '#e9c46a'], ['#bc4749', '#386641'], ['#f4f1de', '#3d405b'],
  ['#ef476f', '#118ab2'], ['#ffd166', '#073b4c'], ['#84a98c', '#9d4edd'],
  ['#ff9f1c', '#2ec4b6'],
];

// Slot fields: id, kind (drawing routine), x/y in a 560x460 panel, s = size,
// label (what it is), events = sentences per change type, addable = may start
// absent and appear in B, fixed = never changes (anchors that keep the scene
// readable). Colours come from PAIRS unless `pal` pins a small palette.
function slot(id, kind, x, y, s, label, events, opts = {}) {
  return { id, kind, x, y, s, label, events, ...opts };
}

export const THEMES = [
  {
    id: 'cafe', name: 'Paw & Steam Cat Café', moment: 'a quiet minute later',
    sky: '#f7e8c9', wall: '#f3dfba', wallLow: '#e8cfa0', floor: '#b08968',
    trim: '#7f5539', accent: '#2a9d8f', dark: '#3d405b',
    slots: [
      slot('sign', 'sign', 468, 66, 46, 'the door sign', { detail: 'The sign flipped from OPEN to CLOSED', color: 'Someone repainted the door sign' }),
      slot('clock', 'clock', 84, 72, 34, 'the wall clock', { detail: 'The clock hands jumped ahead', color: 'The clock face was swapped' }),
      slot('lamp1', 'lamp', 180, 58, 30, 'a hanging lamp', { detail: 'A lamp was switched off', color: 'A lampshade changed colour', remove: 'A hanging lamp vanished' }),
      slot('lamp2', 'lamp', 300, 50, 30, 'a hanging lamp', { detail: 'A lamp was switched on', color: 'A lampshade changed colour', remove: 'A hanging lamp vanished' }),
      slot('lamp3', 'lamp', 404, 62, 30, 'a hanging lamp', { detail: 'A lamp flickered out', color: 'A lampshade changed colour' }),
      slot('menu', 'menu', 250, 118, 40, 'the menu board', { detail: 'Today\u2019s special was rewritten', color: 'The menu board was repainted', remove: 'The menu board came down' }),
      slot('poster', 'poster', 128, 150, 34, 'a cat poster', { detail: 'The poster cat blinked', color: 'The poster was replaced', remove: 'The poster came off the wall' }),
      slot('shelfbooks', 'books', 452, 150, 42, 'the book shelf', { color: 'A book changed its jacket', detail: 'A book slid out of the row', remove: 'A book left the shelf' }),
      slot('cat-window', 'cat', 70, 238, 40, 'Miso in the window', { move: 'Miso shuffled along the sill', color: 'That is not Miso any more', detail: 'Miso opened her eyes', remove: 'Miso left the window' }, { pal: ['#e8a15c', '#5b5b66', '#f4f1de', '#8a5a44'] }),
      slot('plant1', 'plant', 150, 210, 34, 'a fern', { detail: 'The fern sprouted a flower', color: 'The plant pot changed colour', size: 'The fern grew overnight', remove: 'The fern was taken away' }),
      slot('cake', 'cake', 300, 218, 44, 'the cake stand', { detail: 'A slice of cake was taken', color: 'A different cake arrived', remove: 'The cake stand is empty', size: 'The cake shrank\u2026 suspicious' }),
      slot('teapot', 'teapot', 384, 226, 34, 'the teapot', { detail: 'The teapot stopped steaming', color: 'A new teapot appeared', move: 'The teapot slid down the counter', remove: 'The teapot was carried off' }),
      slot('jars', 'jars', 478, 228, 36, 'the treat jars', { color: 'A treat jar changed colour', detail: 'A jar lid came off', remove: 'A treat jar went missing' }),
      slot('cat-chair', 'cat', 118, 332, 46, 'Biscuit on a chair', { move: 'Biscuit moved chairs', color: 'A different cat took the chair', detail: 'Biscuit fell asleep', size: 'Biscuit looks bigger after lunch', remove: 'Biscuit left the chair' }, { pal: ['#f4f1de', '#e8a15c', '#3d405b', '#b08968'] }),
      slot('cup1', 'cup', 196, 318, 26, 'a coffee cup', { detail: 'The coffee went cold', color: 'A fresh cup in a new colour', remove: 'The cup was cleared away', move: 'The cup slid across the table' }),
      slot('cat-rug', 'cat', 282, 386, 48, 'Noodle on the rug', { move: 'Noodle rolled over', detail: 'Noodle\u2019s tail started flicking', color: 'Noodle swapped with a cousin', remove: 'Noodle wandered off' }, { pal: ['#5b5b66', '#e8a15c', '#f4f1de', '#c97b4a'] }),
      slot('fishbowl', 'fishbowl', 392, 330, 36, 'the fishbowl', { detail: 'The goldfish turned around', color: 'The bowl water changed tint', move: 'The fishbowl slid along', remove: 'The fishbowl was moved away' }),
      slot('cat-counter', 'cat', 486, 322, 40, 'Pepper on the counter', { move: 'Pepper crept along the counter', detail: 'Pepper sat up tall', color: 'Pepper was replaced by an impostor', remove: 'Pepper hopped down' }, { pal: ['#3d405b', '#f4f1de', '#e8a15c', '#8a5a44'] }),
      slot('plant2', 'plant', 44, 392, 38, 'a floor plant', { detail: 'The plant flowered', color: 'The pot was repainted', size: 'The plant shot up', remove: 'The floor plant is gone' }),
      slot('balloon', 'balloon', 520, 150, 30, 'a party balloon', { color: 'The balloon changed colour', size: 'The balloon inflated', remove: 'The balloon floated away', move: 'The balloon drifted sideways' }, { addable: true, addEvent: 'A balloon drifted in' }),
      slot('cat-box', 'cat', 196, 404, 42, 'a cat in a box', { detail: 'The box cat popped up', move: 'The box slid across the floor', color: 'A new cat claimed the box' }, { addable: true, addEvent: 'A cat moved into the box', pal: ['#c97b4a', '#5b5b66', '#f4f1de'] }),
      slot('candle', 'candle', 452, 404, 26, 'a table candle', { detail: 'The candle was lit', color: 'A new candle appeared', remove: 'The candle burned out' }, { addable: true, addEvent: 'Someone lit a candle' }),
      slot('bunting', 'bunting', 280, 46, 44, 'the bunting', { color: 'The bunting was re-strung', detail: 'A flag flipped over', remove: 'The bunting came down' }),
      slot('kettle', 'kettle', 340, 150, 28, 'the kettle', { detail: 'The kettle started whistling', color: 'A new kettle on the stove', move: 'The kettle moved burners' }),
    ],
  },
  {
    id: 'market', name: 'Lantern Row Night Market', moment: 'as the crowd drifts by',
    sky: '#1d2440', wall: '#2a3358', wallLow: '#232c4c', floor: '#3a3350',
    trim: '#141a30', accent: '#f2c14e', dark: '#0f1428',
    slots: [
      slot('moon', 'moon', 492, 58, 34, 'the moon', { detail: 'A cloud crossed the moon', size: 'The moon looks bigger tonight', color: 'The moon turned harvest-gold' }),
      slot('lantern1', 'lantern', 70, 84, 30, 'a paper lantern', { detail: 'A lantern went out', color: 'A lantern changed colour', remove: 'A lantern was taken down' }),
      slot('lantern2', 'lantern', 170, 66, 30, 'a paper lantern', { detail: 'A lantern was lit', color: 'A lantern changed colour', remove: 'A lantern was taken down' }),
      slot('lantern3', 'lantern', 276, 84, 30, 'a paper lantern', { detail: 'A lantern flickered out', color: 'A lantern changed colour', size: 'A bigger lantern was hung' }),
      slot('lantern4', 'lantern', 382, 64, 30, 'a paper lantern', { detail: 'A lantern was lit', color: 'A lantern changed colour', remove: 'A lantern was taken down' }),
      slot('stallsign', 'sign', 140, 150, 44, 'the noodle stall sign', { detail: 'The stall sign flipped to CLOSED', color: 'The stall sign was repainted' }),
      slot('flags', 'bunting', 340, 140, 48, 'the festival flags', { color: 'The flags were re-strung', detail: 'A flag flipped over', remove: 'The flags came down' }),
      slot('poster2', 'poster', 478, 150, 34, 'a festival poster', { detail: 'The poster cat blinked', color: 'A new poster was pasted up', remove: 'The poster tore away' }),
      slot('crate1', 'crate', 76, 262, 44, 'a crate of oranges', { color: 'The fruit changed', detail: 'Someone bought the top layer', remove: 'A crate was carried off', size: 'The crate was restocked fuller' }),
      slot('steamer', 'steamer', 186, 248, 42, 'the dumpling steamer', { detail: 'The steamer stopped steaming', color: 'A new steamer basket', move: 'The steamer slid along the stall', remove: 'The steamer was taken in' }),
      slot('jars2', 'jars', 292, 256, 38, 'the spice jars', { color: 'A spice jar changed colour', detail: 'A jar lid came off', remove: 'A spice jar sold out' }),
      slot('drum', 'drum', 398, 262, 40, 'the festival drum', { color: 'The drum was repainted', detail: 'Drumsticks appeared on the drum', move: 'The drum rolled sideways', remove: 'The drum was packed away' }),
      slot('cat-stall', 'cat', 492, 268, 40, 'the market cat', { move: 'The market cat moved stalls', detail: 'The market cat woke up', color: 'A different cat guards the stall', remove: 'The market cat slipped away' }, { pal: ['#e8a15c', '#f4f1de', '#5b5b66'] }),
      slot('umbrella', 'umbrella', 96, 368, 48, 'a stall umbrella', { color: 'The umbrella changed colour', detail: 'The umbrella tilted', size: 'A bigger umbrella opened', remove: 'The umbrella folded away' }),
      slot('bowlstall', 'bowls', 210, 372, 40, 'a stack of bowls', { color: 'The bowls changed colour', detail: 'A bowl was taken from the stack', remove: 'The bowls sold out', size: 'The stack grew taller' }),
      slot('cat-crate', 'cat', 318, 388, 44, 'a cat in a crate', { move: 'The crate cat shuffled over', detail: 'The crate cat sat up', color: 'A new cat claimed the crate', remove: 'The crate is empty now' }, { pal: ['#5b5b66', '#c97b4a', '#f4f1de'] }),
      slot('candle2', 'candle', 424, 380, 28, 'a stall candle', { detail: 'The candle was lit', color: 'A new candle appeared', remove: 'The candle blew out' }),
      slot('balloon2', 'balloon', 512, 368, 32, 'a balloon seller\u2019s balloon', { color: 'The balloon changed colour', size: 'The balloon inflated', move: 'The balloon drifted', remove: 'The balloon floated off' }, { addable: true, addEvent: 'A balloon drifted into view' }),
      slot('plant3', 'plant', 36, 420, 34, 'a potted herb', { detail: 'The herb flowered', color: 'The pot was repainted', remove: 'The herb pot was sold' }),
      slot('teapot2', 'teapot', 150, 428, 30, 'a tea stall teapot', { detail: 'The teapot stopped steaming', color: 'A new teapot appeared', move: 'The teapot slid along' }),
      slot('kettle2', 'kettle', 470, 428, 30, 'a kettle on a brazier', { detail: 'The kettle started whistling', color: 'A new kettle appeared', move: 'The kettle moved over' }),
      slot('fishbowl2', 'fishbowl', 262, 428, 32, 'a goldfish bowl prize', { detail: 'The goldfish turned around', color: 'The bowl water changed tint', remove: 'Someone won the goldfish' }),
    ],
  },
  {
    id: 'clock', name: 'Tick & Tock Clock Workshop', moment: 'one tick later',
    sky: '#dfe6d8', wall: '#cfdbc4', wallLow: '#b7c8a6', floor: '#8a6f4d',
    trim: '#5c4a33', accent: '#b5651d', dark: '#33402c',
    slots: [
      slot('bigclock', 'clock', 280, 96, 58, 'the great wall clock', { detail: 'The great clock advanced', color: 'The great clock face was swapped' }),
      slot('clock2', 'clock', 96, 84, 36, 'a cuckoo clock', { detail: 'The cuckoo clock\u2019s hands moved', color: 'The cuckoo clock was repainted', remove: 'The cuckoo clock came down' }),
      slot('clock3', 'clock', 464, 84, 36, 'a ship\u2019s clock', { detail: 'The ship\u2019s clock advanced', color: 'The ship\u2019s clock changed face', remove: 'The ship\u2019s clock came down' }),
      slot('pendulum', 'pendulum', 280, 196, 40, 'the pendulum', { detail: 'The pendulum swung the other way', color: 'A brass pendulum replaced the steel one', remove: 'The pendulum stopped and vanished' }),
      slot('gear1', 'gear', 120, 186, 38, 'a wall gear', { detail: 'The gear turned a quarter', color: 'A copper gear replaced the iron one', size: 'A larger gear was fitted', remove: 'A gear was taken down' }),
      slot('gear2', 'gear', 440, 190, 34, 'a wall gear', { detail: 'The gear turned a quarter', color: 'A brass gear replaced the steel one', size: 'A smaller gear was fitted', remove: 'A gear was taken down' }),
      slot('lamp4', 'lamp', 196, 66, 28, 'a hanging lamp', { detail: 'A lamp was switched off', color: 'A lampshade changed colour', remove: 'A hanging lamp vanished' }),
      slot('lamp5', 'lamp', 368, 66, 28, 'a hanging lamp', { detail: 'A lamp was switched on', color: 'A lampshade changed colour' }),
      slot('shelfbooks2', 'books', 70, 282, 42, 'the manual shelf', { color: 'A manual changed its jacket', detail: 'A manual slid out', remove: 'A manual left the shelf' }),
      slot('owl', 'owl', 176, 268, 38, 'the workshop owl', { detail: 'The owl blinked', move: 'The owl hopped along the beam', color: 'A different owl is on duty', remove: 'The owl flew off' }, { pal: ['#8a5a44', '#5b5b66', '#c9a86a'] }),
      slot('teapot3', 'teapot', 282, 292, 32, 'the repair-bench teapot', { detail: 'The teapot stopped steaming', color: 'A new teapot appeared', move: 'The teapot slid along the bench' }),
      slot('jars3', 'jars', 386, 282, 36, 'the parts jars', { color: 'A parts jar changed colour', detail: 'A jar lid came off', remove: 'A parts jar went missing' }),
      slot('poster3', 'poster', 492, 278, 34, 'a gear diagram', { detail: 'The diagram was annotated', color: 'A new diagram was pinned up', remove: 'The diagram came down' }),
      slot('cat-bench', 'cat', 110, 392, 46, 'a cat asleep on the bench', { move: 'The bench cat rolled over', detail: 'The bench cat woke up', color: 'A different cat took the bench', remove: 'The bench cat wandered off' }, { pal: ['#e8a15c', '#3d405b', '#f4f1de'] }),
      slot('candle3', 'candle', 216, 396, 28, 'a bench candle', { detail: 'The candle was lit', color: 'A new candle appeared', remove: 'The candle burned out' }),
      slot('key', 'key', 318, 398, 34, 'the great winding key', { color: 'The key turned brass', move: 'The key slid across the bench', detail: 'The key turned in its lock', remove: 'The key is missing' }),
      slot('plant4', 'plant', 424, 394, 38, 'a window fern', { detail: 'The fern flowered', color: 'The pot was repainted', size: 'The fern grew', remove: 'The fern was taken away' }),
      slot('cup2', 'cup', 504, 396, 26, 'a mug of tea', { detail: 'The tea went cold', color: 'A fresh mug appeared', remove: 'The mug was cleared away', move: 'The mug slid along' }),
      slot('balloon3', 'balloon', 44, 150, 28, 'a stray balloon', { color: 'The balloon changed colour', size: 'The balloon inflated', remove: 'The balloon floated away' }, { addable: true, addEvent: 'A balloon drifted in through the window' }),
      slot('cat-box2', 'cat', 470, 150, 38, 'a cat in a parts box', { detail: 'The box cat popped up', move: 'The box slid over', color: 'A new cat claimed the box' }, { addable: true, addEvent: 'A cat moved into the parts box', pal: ['#5b5b66', '#e8a15c', '#f4f1de'] }),
      slot('menu2', 'menu', 180, 150, 36, 'the repair price board', { detail: 'The prices were rewritten', color: 'The price board was repainted', remove: 'The price board came down' }),
      slot('bunting2', 'bunting', 380, 150, 40, 'the workshop bunting', { color: 'The bunting was re-strung', detail: 'A flag flipped over', remove: 'The bunting came down' }),
    ],
  },
];

export const LEVELS = [
  { theme: 0, diffs: 5, subtle: 0 }, { theme: 1, diffs: 5, subtle: 0 },
  { theme: 2, diffs: 6, subtle: 0.15 }, { theme: 0, diffs: 6, subtle: 0.25 },
  { theme: 1, diffs: 7, subtle: 0.35 }, { theme: 2, diffs: 7, subtle: 0.45 },
  { theme: 0, diffs: 8, subtle: 0.55 }, { theme: 1, diffs: 8, subtle: 0.65 },
  { theme: 2, diffs: 9, subtle: 0.72 }, { theme: 0, diffs: 9, subtle: 0.8 },
  { theme: 1, diffs: 10, subtle: 0.88 }, { theme: 2, diffs: 10, subtle: 0.95 },
];

const CHANGE_TYPES = ['color', 'size', 'move', 'detail', 'remove', 'add'];

function baseProps(theme, rng) {
  const props = {};
  for (const s of theme.slots) {
    const pair = PAIRS[Math.floor(rng() * PAIRS.length)];
    const pal = s.pal || pair;
    props[s.id] = {
      id: s.id, kind: s.kind, x: s.x, y: s.y, s: s.s,
      color: pal[Math.floor(rng() * pal.length)],
      pair, detail: rng() < 0.5 ? 0 : 1, flip: rng() < 0.5 ? 1 : -1,
      present: !s.addable, angle: Math.floor(rng() * 4) * (Math.PI / 8),
    };
  }
  return props;
}

function cloneProps(props) {
  const out = {};
  for (const [k, v] of Object.entries(props)) out[k] = { ...v, pair: [...v.pair] };
  return out;
}

// Build one puzzle. `subtle` 0..1 shrinks move/size magnitudes at high levels
// but never below a fair, visible floor.
export function makePuzzle(themeIndex, diffCount, seed, subtle = 0) {
  const theme = THEMES[themeIndex % THEMES.length];
  const rng = makeRng(seed);
  const a = baseProps(theme, rng);
  const b = cloneProps(a);

  // Candidate slots shuffled, then greedily kept apart so finds spread over
  // the whole picture instead of clustering in one corner.
  const order = [...theme.slots];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const chosen = [];
  for (const s of order) {
    if (chosen.length >= diffCount) break;
    if (chosen.some((c) => Math.hypot(c.x - s.x, c.y - s.y) < 92)) continue;
    chosen.push(s);
  }
  for (const s of order) { // top up if spacing starved us
    if (chosen.length >= diffCount) break;
    if (!chosen.includes(s)) chosen.push(s);
  }

  // Rotate through change types (shuffled) so a puzzle mixes kinds instead
  // of being five recolourings; fall back to whatever the slot supports.
  const types = [...CHANGE_TYPES];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }

  const changes = [];
  const usedTypes = {};
  chosen.forEach((s) => {
    const propB = b[s.id];
    const supports = (t) =>
      t === 'add' ? !!s.addable
      : t === 'remove' ? !s.addable && !!s.events.remove
      : t === 'size' ? !!s.events.size
      : t === 'move' ? !!s.events.move
      : t === 'detail' ? !!s.events.detail
      : !!s.events.color;
    // Pick the least-used change type this slot supports (ties broken by the
    // shuffled rotation), so every puzzle mixes kinds of events.
    const type = types
      .filter(supports)
      .sort((p, q) => (usedTypes[p] || 0) - (usedTypes[q] || 0))[0] || 'color';
    usedTypes[type] = (usedTypes[type] || 0) + 1;
    const mag = 1 - subtle * 0.45;
    if (type === 'color') {
      const pal = s.pal || s.pairOf || propB.pair;
      const others = (s.pal || propB.pair).filter((c) => c !== propB.color);
      propB.color = others[Math.floor(rng() * others.length)] || pal[0];
      if (propB.color === a[s.id].color) propB.color = '#111111';
    } else if (type === 'size') {
      propB.s = Math.round(propB.s * (rng() < 0.5 ? 1 + 0.5 * mag : 1 - 0.38 * mag));
    } else if (type === 'move') {
      const d = (30 + rng() * 16) * mag;
      const ang = rng() * Math.PI * 2;
      propB.x = Math.round(Math.min(528, Math.max(32, propB.x + Math.cos(ang) * d)));
      propB.y = Math.round(Math.min(428, Math.max(34, propB.y + Math.sin(ang) * d * 0.7)));
      if (Math.hypot(propB.x - a[s.id].x, propB.y - a[s.id].y) < 18) propB.x += 24;
    } else if (type === 'detail') {
      propB.detail = 1 - propB.detail;
      propB.angle = propB.angle + Math.PI / 3;
    } else if (type === 'remove') {
      propB.present = false;
    } else if (type === 'add') {
      propB.present = true;
    }
    changes.push({
      slotId: s.id, type, label: s.label,
      sentence: type === 'add' ? (s.addEvent || 'Something new appeared')
        : (s.events[type] || `Something changed about ${s.label}`),
      ax: a[s.id].x, ay: a[s.id].y, bx: propB.x, by: propB.y,
      radius: Math.max(34, s.s * 0.95),
      found: false,
    });
  });

  return { theme, themeIndex, seed, a, b, changes };
}

export function dailySeed(date = new Date()) {
  return hashSeed(`second-look-${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`);
}
