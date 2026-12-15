// Page-curl geometry, in the style of Apple Books.
//
// A page is a W×H sheet hinged on a vertical spine at x = xs. Turning it moves
// one outer corner C toward the pointer P. Folding the corner onto P puts the
// crease on the perpendicular bisector of C→P: the part of the sheet past the
// crease (K) lifts and is drawn reflected across the crease, showing the back
// of the sheet. Everything is plain 2D: clip-path polygons plus one matrix,
// so live HTML pages can curl without WebGL.
//
// Frames: all points are in "book" pixels, origin at the top-left of the book.
//   rs: rect of the sheet at rest (where its visible face sits now)
//   rf: rect where the sheet lands when fully turned (its other face's slot)

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a, b) => a.x * b.x + a.y * b.y;
const len = (a) => Math.hypot(a.x, a.y);

/** Mirror across the spine line x = xs. */
export const mirrorX = (p, xs) => ({ x: 2 * xs - p.x, y: p.y });

/** Sutherland–Hodgman clip of a convex polygon against one half-plane. */
function clipHalf(poly, inside, cross) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) out.push(cross(a, b));
  }
  return out;
}

/**
 * Keep P where a real sheet can reach: no point of the page may move further
 * from the spine than it is on the page (the paper doesn't stretch or tear).
 */
export function clampPoint(P, C, xs, W, H) {
  const same = { x: xs, y: C.y };            // spine end on the corner's edge
  const opp = { x: xs, y: H - C.y };         // the other spine end
  let q = { ...P };
  const d1 = len(sub(q, same));
  if (d1 > W) q = { x: same.x + (q.x - same.x) * (W / d1), y: same.y + (q.y - same.y) * (W / d1) };
  const diag = Math.hypot(W, H);
  const d2 = len(sub(q, opp));
  if (d2 > diag) q = { x: opp.x + (q.x - opp.x) * (diag / d2), y: opp.y + (q.y - opp.y) * (diag / d2) };
  return q;
}

/**
 * Geometry for one frame of a curl.
 * Returns polygons in each element's own local pixels, the CSS matrix that
 * folds the back face into place, the crease, and turn progress (0..1).
 */
export function computeCurl({ rs, rf, xs, C }, P) {
  const v = sub(C, P);
  const d = len(v);
  const progress = Math.min(1, Math.abs(P.x - C.x) / Math.abs(mirrorX(C, xs).x - C.x));
  if (d < 0.5) return { flat: true, progress: 0 };
  const n = { x: v.x / d, y: v.y / d };             // crease normal, pointing at the corner
  const F = { x: (C.x + P.x) / 2, y: (C.y + P.y) / 2 }; // a point on the crease

  const rect = [
    { x: rs.x, y: rs.y }, { x: rs.x + rs.w, y: rs.y },
    { x: rs.x + rs.w, y: rs.y + rs.h }, { x: rs.x, y: rs.y + rs.h },
  ];
  const side = (q) => dot(sub(q, F), n);
  const cross = (a, b) => {
    const sa = side(a), sb = side(b);
    const t = sa / (sa - sb);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  };
  const lifted = clipHalf(rect, (q) => side(q) > 0, cross);
  const front = clipHalf(rect, (q) => side(q) <= 0, cross);

  // Reflection across the crease: R(p) = Ref·(p − F) + F, Ref = I − 2nnᵀ.
  const r11 = 1 - 2 * n.x * n.x, r12 = -2 * n.x * n.y, r22 = 1 - 2 * n.y * n.y;
  // The back face is laid out at rest in rf; a point l of it shows sheet point
  // S(rf.o + l) (S = spine mirror), which the fold draws at R(S(rf.o + l)).
  // As an affine map on l: A = Ref·diag(−1, 1), t = Ref·(S(rf.o) − F) + F − rf.o.
  const So = mirrorX({ x: rf.x, y: rf.y }, xs);
  const w = sub(So, F);
  const tx = r11 * w.x + r12 * w.y + F.x - rf.x;
  const ty = r12 * w.x + r22 * w.y + F.y - rf.y;
  const matrix = `matrix(${-r11}, ${-r12}, ${r12}, ${r22}, ${tx}, ${ty})`;

  return {
    flat: false,
    progress,
    n, F,
    frontPoly: front.map((q) => ({ x: q.x - rs.x, y: q.y - rs.y })),
    // the lifted region, expressed in the back face's own coordinates
    flapPoly: lifted.map((q) => { const s = mirrorX(q, xs); return { x: s.x - rf.x, y: s.y - rf.y }; }),
    matrix,
    // crease as seen inside the back face (for its highlight)
    flapF: (() => { const s = mirrorX(F, xs); return { x: s.x - rf.x, y: s.y - rf.y }; })(),
    flapN: { x: -n.x, y: n.y },
  };
}

export const polygon = (pts) =>
  pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;

/** Position a gradient strip whose left edge lies on the crease and runs along `dir`. */
export function placeStrip(el, at, dir, width, H) {
  if (!el) return;
  const angle = Math.atan2(dir.y, dir.x);
  el.style.left = `${at.x}px`;
  el.style.top = `${at.y - 2 * H}px`;
  el.style.width = `${width}px`;
  el.style.height = `${4 * H}px`;
  el.style.transform = `rotate(${angle}rad)`;
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
