// Pure Battleship rules: fleet, placement, shot resolution. No DOM, no Firebase.
export const SIZE = 10;
export const ROWS = 'ABCDEFGHIJ';

export const FLEET = [
  { id: 'carrier', name: 'Carrier', len: 5 },
  { id: 'battleship', name: 'Battleship', len: 4 },
  { id: 'cruiser', name: 'Cruiser', len: 3 },
  { id: 'submarine', name: 'Submarine', len: 3 },
  { id: 'destroyer', name: 'Destroyer', len: 2 },
];
export const shipInfo = (id) => FLEET.find((s) => s.id === id);

export const idx = (r, c) => r * SIZE + c;
export const rc = (i) => [Math.floor(i / SIZE), i % SIZE];
export const cellLabel = (i) => { const [r, c] = rc(i); return ROWS[r] + (c + 1); };

// ship = { id, r, c, dir: 'h' | 'v' }
export function cellsOf(ship) {
  const len = shipInfo(ship.id).len, out = [];
  for (let k = 0; k < len; k++) {
    const r = ship.r + (ship.dir === 'v' ? k : 0);
    const c = ship.c + (ship.dir === 'h' ? k : 0);
    out.push(r >= SIZE || c >= SIZE || r < 0 || c < 0 ? -1 : idx(r, c));
  }
  return out;
}

export function canPlace(ships, cand) {
  const cells = cellsOf(cand);
  if (cells.includes(-1)) return false;
  const taken = new Set(ships.filter((s) => s.id !== cand.id).flatMap(cellsOf));
  return cells.every((i) => !taken.has(i));
}

export function randomFleet() {
  const ships = [];
  for (const f of FLEET) {
    for (let tries = 0; tries < 500; tries++) {
      const dir = Math.random() < 0.5 ? 'h' : 'v';
      const s = { id: f.id, dir, r: Math.floor(Math.random() * SIZE), c: Math.floor(Math.random() * SIZE) };
      if (canPlace(ships, s)) { ships.push(s); break; }
    }
  }
  return ships.length === FLEET.length ? ships : randomFleet();
}

export function validFleet(ships) {
  if (!Array.isArray(ships) || ships.length !== FLEET.length) return false;
  const seen = new Set();
  for (const s of ships) {
    if (!shipInfo(s.id) || seen.has(s.id)) return false;
    seen.add(s.id);
  }
  return ships.every((s) => canPlace(ships, s));
}

// Resolve an incoming shot against my fleet. `hitsSoFar` = cells already hit (before this shot).
export function resolveShot(ships, hitsSoFar, cell) {
  const hits = new Set(hitsSoFar);
  const ship = ships.find((s) => cellsOf(s).includes(cell));
  if (!ship) return { res: 'miss' };
  hits.add(cell);
  const cells = cellsOf(ship);
  const sunk = cells.every((i) => hits.has(i));
  const allSunk = ships.every((s) => cellsOf(s).every((i) => hits.has(i)));
  return sunk
    ? { res: 'hit', sunk: ship.id, ship: { ...ship }, allSunk }
    : { res: 'hit', allSunk: false };
}
