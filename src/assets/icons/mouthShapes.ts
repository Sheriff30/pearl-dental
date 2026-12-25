/*
 * A mouth, seen the way its owner sees it in a mirror: their left is on the left. Each tooth is drawn from its real
 * proportions (widths and depths in millimetres, a little evened out so the small ones can be pressed) and set along
 * its arch by the length it takes up, so neighbours touch as they do in life.
 */
type Arch = { cx: number; cy: number; rx: number; ry: number; up: boolean; widths: number[]; depths: number[] };

export type ToothShape = {
  /** The dentists' number (FDI). */
  id: number;
  x: number;
  y: number;
  /** Degrees to turn it so its outside faces out. */
  turn: number;
  crown: string;
  shine: string;
  grooves: string;
  /** Its place in the opening animation, from the middle outwards. */
  order: number;
};

const UPPER: Arch = {
  cx: 300,
  cy: 326,
  rx: 186,
  ry: 208,
  up: true,
  widths: [9.4, 8, 8.2, 7.6, 7.4, 10.4, 9.8, 8.8],
  depths: [7.4, 7, 8.4, 9.4, 9.4, 11.2, 10.8, 9.8],
};
const LOWER: Arch = {
  cx: 300,
  cy: 412,
  rx: 178,
  ry: 204,
  up: false,
  widths: [7.2, 7.4, 7.8, 7.6, 7.8, 11, 10.4, 9.6],
  depths: [6.8, 7, 8, 8.2, 8.6, 10.6, 10.2, 9.6],
};

const round = (value: number) => Math.round(value * 10) / 10;

/** A closed superellipse: 2 is round, 4 is nearly square. `waist` pinches a molar between its cusps. */
function blob(width: number, depth: number, squareness: number, waist = 0, point = 0): string {
  const steps = 28;
  const dots = Array.from({ length: steps }, (_, step) => {
    const angle = (step / steps) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const reach = (Math.abs(cos) ** squareness + Math.abs(sin) ** squareness) ** (-1 / squareness);
    const pinch = 1 - waist * Math.max(0, Math.cos(4 * angle));
    const outward = sin < 0 ? 1 + point * Math.abs(sin) ** 6 : 1;
    return [(width / 2) * cos * reach * pinch, (depth / 2) * sin * reach * pinch * outward];
  });
  const middle = (a: number[], b: number[]) => `${round((a[0] + b[0]) / 2)} ${round((a[1] + b[1]) / 2)}`;
  const start = middle(dots[steps - 1], dots[0]);
  return `M${start}${dots.map((dot, step) => `Q${round(dot[0])} ${round(dot[1])} ${middle(dot, dots[(step + 1) % steps])}`).join('')}Z`;
}

/** The lines on top: a cross on molars, one fold on premolars, a soft ridge on the front teeth. */
function groovesOf(place: number, width: number, depth: number): string {
  const w = width / 2;
  const d = depth / 2;
  if (place >= 6)
    return [
      `M${round(-w * 0.62)} ${round(d * 0.1)}Q${round(-w * 0.2)} ${round(-d * 0.22)} 0 0T${round(w * 0.62)} ${round(-d * 0.08)}`,
      `M${round(-w * 0.2)} ${round(-d * 0.6)}Q${round(w * 0.02)} ${round(-d * 0.3)} ${round(-w * 0.06)} ${round(-d * 0.08)}`,
      `M${round(w * 0.16)} ${round(d * 0.58)}Q${round(-w * 0.02)} ${round(d * 0.3)} ${round(w * 0.1)} ${round(d * 0.06)}`,
    ].join('');
  if (place >= 4) return `M${round(-w * 0.5)} ${round(d * 0.12)}Q0 ${round(-d * 0.16)} ${round(w * 0.5)} ${round(d * 0.12)}`;
  return `M${round(-w * 0.5)} ${round(d * 0.3)}Q0 ${round(d * 0.62)} ${round(w * 0.5)} ${round(d * 0.3)}`;
}

/** Where `length` along half an arch falls, and which way is out from there. */
function walk({ rx, ry }: Arch, target: number): { angle: number } {
  let angle = 0;
  let gone = 0;
  const step = 0.002;
  while (gone < target && angle < 2) {
    gone += Math.hypot(rx * Math.cos(angle), ry * Math.sin(angle)) * step;
    angle += step;
  }
  return { angle };
}

function teethOf(arch: Arch): ToothShape[] {
  const quarter = Math.PI / 2 + 0.1;
  let whole = 0;
  for (let angle = 0; angle < quarter; angle += 0.002) whole += Math.hypot(arch.rx * Math.cos(angle), arch.ry * Math.sin(angle)) * 0.002;
  const scale = whole / arch.widths.reduce((sum, width) => sum + width, 0);
  const sides = arch.up ? [2, 1] : [3, 4];

  return sides.flatMap((quadrant, side) => {
    const hand = side === 0 ? -1 : 1;
    let gone = 0;
    return arch.widths.map((mm, index) => {
      const width = mm * scale * 0.97;
      const depth = arch.depths[index] * scale * 1.12;
      const { angle } = walk(arch, gone + (mm * scale) / 2);
      gone += mm * scale;
      const flip = arch.up ? -1 : 1;
      const nx = Math.sin(angle) / arch.rx;
      const ny = Math.cos(angle) / arch.ry;
      const turn = (Math.atan2(hand * nx, ny) * 180) / Math.PI;
      const place = index + 1;
      const squareness = place >= 6 ? 3.4 : place >= 4 ? 2.5 : place === 3 ? 2.1 : 2.7;
      const crown = blob(width, depth, squareness, place >= 6 ? 0.05 : 0, place === 3 ? 0.14 : 0);
      return {
        id: quadrant * 10 + place,
        x: round(arch.cx + hand * arch.rx * Math.sin(angle)),
        y: round(arch.cy + flip * arch.ry * Math.cos(angle)),
        turn: round(arch.up ? turn : 180 - turn),
        crown,
        shine: blob(width * 0.6, depth * 0.56, squareness, place >= 6 ? 0.04 : 0),
        grooves: groovesOf(place, width, depth),
        order: index * 2 + side,
      };
    });
  });
}

const archPath = ({ cx, cy, rx, ry, up }: Arch, grow: number) =>
  `M${cx - rx - grow} ${cy + (up ? 8 : -8)}A${rx + grow} ${ry + grow} 0 0 ${up ? 1 : 0} ${cx + rx + grow} ${cy + (up ? 8 : -8)}`;

export const UPPER_TEETH = teethOf(UPPER);
export const LOWER_TEETH = teethOf(LOWER);
export const UPPER_GUM = archPath(UPPER, 6);
export const LOWER_GUM = archPath(LOWER, 6);
