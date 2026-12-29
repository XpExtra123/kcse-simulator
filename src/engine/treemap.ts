/**
 * Real Squarified Treemap layout algorithm (Bruls, Huizing, van Wijk 2000)
 * Produces authentic Finviz-style tight, proportional, zero-gap rectangular market maps.
 */
export interface TreemapInput<T> {
  value: number;
  data: T;
}

export interface TreemapRect<T> {
  x: number;
  y: number;
  w: number;
  h: number;
  value: number;
  data: T;
}

function worstAspectRatio(row: number[], shortSide: number): number {
  if (row.length === 0 || shortSide <= 0) return Infinity;
  let sum = 0;
  let min = Infinity;
  let max = 0;
  for (const v of row) {
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (sum <= 0 || min <= 0) return Infinity;
  const s2 = shortSide * shortSide;
  const sum2 = sum * sum;
  return Math.max((s2 * max) / sum2, sum2 / (s2 * min));
}

export function layoutSquarifiedTreemap<T>(
  items: TreemapInput<T>[],
  x: number,
  y: number,
  w: number,
  h: number
): TreemapRect<T>[] {
  const valid = items
    .filter((i) => i.value > 0)
    .sort((a, b) => b.value - a.value);

  if (valid.length === 0 || w <= 0 || h <= 0) return [];

  const totalValue = valid.reduce((acc, i) => acc + i.value, 0);
  const totalArea = w * h;
  const scaled = valid.map((i) => ({
    ...i,
    area: (i.value / totalValue) * totalArea,
  }));

  const results: TreemapRect<T>[] = [];
  let rx = x;
  let ry = y;
  let rw = w;
  let rh = h;
  let idx = 0;

  while (idx < scaled.length) {
    const isWide = rw >= rh;
    const shortSide = isWide ? rh : rw;
    const row: typeof scaled = [];
    const rowAreas: number[] = [];

    while (idx < scaled.length) {
      const nextArea = scaled[idx].area;
      if (row.length === 0) {
        row.push(scaled[idx]);
        rowAreas.push(nextArea);
        idx++;
      } else {
        const currWorst = worstAspectRatio(rowAreas, shortSide);
        const nextWorst = worstAspectRatio([...rowAreas, nextArea], shortSide);
        if (nextWorst <= currWorst) {
          row.push(scaled[idx]);
          rowAreas.push(nextArea);
          idx++;
        } else {
          break;
        }
      }
    }

    const rowSum = rowAreas.reduce((a, b) => a + b, 0);
    if (isWide) {
      const stripW = shortSide > 0 ? rowSum / shortSide : 0;
      let curY = ry;
      for (const item of row) {
        const itemH = stripW > 0 ? item.area / stripW : 0;
        results.push({
          x: rx,
          y: curY,
          w: stripW,
          h: itemH,
          value: item.value,
          data: item.data,
        });
        curY += itemH;
      }
      rx += stripW;
      rw = Math.max(0, rw - stripW);
    } else {
      const stripH = shortSide > 0 ? rowSum / shortSide : 0;
      let curX = rx;
      for (const item of row) {
        const itemW = stripH > 0 ? item.area / stripH : 0;
        results.push({
          x: curX,
          y: ry,
          w: itemW,
          h: stripH,
          value: item.value,
          data: item.data,
        });
        curX += itemW;
      }
      ry += stripH;
      rh = Math.max(0, rh - stripH);
    }
  }

  return results;
}
