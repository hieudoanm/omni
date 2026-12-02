import { Chamber, Party } from './data';

export interface SeatDot {
  x: number;
  y: number;
  color: string;
}

// Hemicycle layout: 6 arcs of seats, wider rows near the bottom.
export const buildHemicycle = (parties: Party[]): SeatDot[] => {
  const seatColors: string[] = [];
  parties.forEach((p) => {
    for (let i = 0; i < p.seats; i++) seatColors.push(p.color);
  });
  const dots: SeatDot[] = [];
  const ROWS = 6;
  const CX = 50;
  const CY = 54;
  const R_INNER = 22;
  const R_OUTER = 46;
  const rowWeights = [1, 1.4, 1.8, 2.2, 2.6, 3.0];
  const totalWeight = rowWeights.reduce((a, b) => a + b, 0);
  const rowCounts = rowWeights.map((w) => Math.round((w / totalWeight) * seatColors.length));
  rowCounts[rowCounts.length - 1] += seatColors.length - rowCounts.reduce((a, b) => a + b, 0);
  let seatIdx = 0;
  for (let row = 0; row < ROWS; row++) {
    const t = row / (ROWS - 1);
    const r = R_INNER + t * (R_OUTER - R_INNER);
    const count = rowCounts[row];
    for (let i = 0; i < count; i++) {
      if (seatIdx >= seatColors.length) break;
      const angle = (Math.PI * i) / (count - 1 || 1);
      dots.push({
        x: CX - r * Math.cos(angle),
        y: CY - r * Math.sin(angle),
        color: seatColors[seatIdx++],
      });
    }
  }
  return dots;
};

export const dotRadius = (totalSeats: number): number =>
  Math.max(0.8, Math.min(2.0, 40 / Math.sqrt(totalSeats)));

export const majorityNeeded = (chamber: Chamber): number => Math.floor(chamber.totalSeats / 2) + 1;

export const largestParty = (chamber: Chamber): Party =>
  chamber.parties.slice().sort((a, b) => b.seats - a.seats)[0];
