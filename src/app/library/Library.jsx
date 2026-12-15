"use client";
// The library: a shelf of manga volumes, and a reader that pulls a volume off
// the shelf, opens its cover, and lets the pages be turned by click, drag,
// swipe, wheel or arrow keys. No animation library: the flight uses the Web
// Animations API and page turns are a CSS transition on a registered
// custom property (--flip, 0 = resting on the right, 1 = turned to the left).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { VOLUMES, TEASER, buildPages, Romaji } from "./volumes";
import { computeCurl, clampPoint, mirrorX, polygon, placeStrip, easeInOutCubic } from "./curl";

const PAGE_RATIO = 1.38;
const FLIP_MS = 900;

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return reduce;
}

function measureBook() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const single = vw < 900;
  const maxH = vh - (single ? 150 : 180);
  // Wide screens leave room on the right for the cartoon guide.
  const side = vw >= 1180 ? 400 : 120;
  let pw = single ? Math.min(vw - 28, 480) : Math.min(540, (vw - side) / 2);
  let ph = pw * PAGE_RATIO;
  if (ph > maxH) { ph = maxH; pw = ph / PAGE_RATIO; }
  return { single, pw: Math.round(pw), ph: Math.round(ph) };
}

/* ---------- shelf ---------- */

// Decorative volumes lying beside the series, in the same cloth and type.
const LYING = [
  { title: "YUME", jp: "夢", sub: "DREAMS", bg: "#9a4141", fg: "#f3ecdc", len: 0.62, thick: 82 },
  { title: "MANABI", jp: "学び", sub: "LEARNING", bg: "#4a6352", fg: "#f3ecdc", len: 0.7, thick: 90 },
  { title: "KIROKU", jp: "記録", sub: "NOTES", bg: "#374b68", fg: "#f3ecdc", len: 0.66, thick: 86 },
];

function Spine({ volume, out, onOpen, spineRef }) {
  return (
    <button
      ref={spineRef}
      className={`spine${out ? " is-out" : ""}`}
      style={{ "--bg": volume.bg, "--fg": volume.fg, "--sh": volume.h, "--sw": `${volume.w}px` }}
      onClick={() => onOpen(volume.id)}
      aria-label={`Open Vol.${volume.vol}: ${volume.title}, ${volume.subtitle} (${volume.label})`}
    >
      <span className="spine-vol">{volume.vol}</span>
      <span className="spine-label">{volume.label}</span>
      <span className="spine-text">
        <span className="spine-title"><Romaji text={volume.title} /></span>
        <span className="spine-sub">{volume.subtitle}</span>
      </span>
      <span className="spine-jp" lang="ja">{volume.jp}</span>
    </button>
  );
}

/* The next volume isn't out yet: a dashed outline on the shelf, not a button. */
function GhostSpine({ volume }) {
  return (
    <div className="spine spine-ghost" style={{ "--sh": volume.h, "--sw": `${volume.w}px` }}
      role="img" aria-label={`Vol.${volume.vol}: ${volume.title}, coming soon`}>
      <span className="spine-vol">{volume.vol}</span>
      <span className="spine-label">{volume.label}</span>
      <span className="spine-text">
        <span className="spine-title">{volume.title}</span>
        <span className="spine-sub">{volume.subtitle}</span>
      </span>
      <span className="spine-jp" lang="ja">{volume.jp}</span>
    </div>
  );
}

export function Bookshelf({ openId, onOpen, spineRefs }) {
  return (
    <section id="library" aria-label="Portfolio bookshelf">
      <div className="lib-lines" aria-hidden="true" />
      <div className="lib-glow" aria-hidden="true" />
      <div className="lib-floor" aria-hidden="true" />
      <div className="lib-kanji left" aria-hidden="true">本棚</div>
      <div className="lib-kanji right" aria-hidden="true">物語</div>
      <header className="lib-head">
        <div className="lib-kicker">The collected volumes of</div>
        <h1 className="lib-title">SHRIYA <span>KOTALA</span></h1>
        <p className="lib-tag">
          AI/ML Engineer building agentic AI systems, LLM workflows and production-ready ML applications.
        </p>
        <div className="lib-facts">
          <span>MS CS · Georgia State · 3.99 GPA</span>
          <span>Ex-Associate SWE · Micron</span>
          <span>Open to AI/ML &amp; SWE roles</span>
        </div>
        <div className="lib-hint">Pick a volume <span aria-hidden="true">↓</span></div>
      </header>
      <div className="shelf">
        <div className="shelf-row">
          <div className="bookend" aria-hidden="true"><span>本</span></div>
          {VOLUMES.map((v) => (
            <Spine
              key={v.id}
              volume={v}
              out={openId === v.id}
              onOpen={onOpen}
              spineRef={(el) => { spineRefs.current[v.id] = el; }}
            />
          ))}
          <GhostSpine volume={TEASER} />
          {/* books lying flat, in the same cloth colours */}
          <div className="shelf-stack" aria-hidden="true">
            {LYING.map((b) => (
              <div key={b.title} className="lying" style={{ "--bg": b.bg, "--fg": b.fg, "--len": b.len, "--thick": `${b.thick}px` }}>
                <span className="lying-jp" lang="ja">{b.jp}</span>
                <span className="lying-text">
                  <span className="lying-title">{b.title}</span>
                  <span className="lying-sub">{b.sub}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="shelf-plank" aria-hidden="true" />
      </div>
    </section>
  );
}

/* ---------- reader ---------- */

function CoverFace({ volume }) {
  return (
    <div className="cv" style={{ "--bg": volume.bg, "--fg": volume.fg, "--ac": volume.accent }}>
      <div className="cv-band"><span className="cv-vol">VOL.{volume.vol}</span><span>{volume.label}</span></div>
      <div className="cv-title"><Romaji text={volume.title} /></div>
      <div className="cv-jp" lang="ja">{volume.jp}</div>
      <div className="cv-sub">{volume.subtitle}</div>
      <div className="cv-art">
        {volume.coverArt.photo && <img src="/headshot.jpg" alt="" />}
        <span className={`cv-kanji${volume.coverArt.photo ? " small" : ""}`}>{volume.coverArt.kanji}</span>
      </div>
      <div className="cv-by">STORY &amp; ART BY SHRIYA KOTALA</div>
    </div>
  );
}

function TocFace({ volume, pages, onJump }) {
  return (
    <div className="pg pg-toc">
      <div className="pg-kicker">CONTENTS</div>
      <div className="toc-vol">VOL.{volume.vol} · <Romaji text={volume.title} /> <span lang="ja">{volume.jp}</span></div>
      <div className="toc-sub">{volume.subtitle}</div>
      <div className="toc-label">{volume.label}</div>
      <ol className="toc-list">
        {pages.map((p, i) => (
          <li key={i}>
            <button onClick={(e) => { e.stopPropagation(); onJump(i); }}>
              <span className="toc-title">{p.title}</span>
              <span className="toc-dots" />
              <span className="toc-num">{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="toc-hint">TIP: DRAG A PAGE, OR USE ← → KEYS</div>
    </div>
  );
}

/*
 * The reader. The cover is a rigid board that swings open in 3D. Paper pages
 * curl like Apple Books: the turning sheet is split along a crease (see
 * curl.js); the part past the crease is redrawn folded over, showing the back
 * of the sheet, with a highlight on the crease and shadows on the pages around it.
 *
 * Leaves: 0 is the cover. Spread layout: leaf k ≥ 1 carries pages 2k−2 (front,
 * right-hand) and 2k−1 (back, left-hand). Single-page layout: slot 1 is the
 * contents, slot n ≥ 2 is page n−2. f is how many leaves are turned.
 */
export function BookReader({ volume, ctx, origin, closing, onClosed }) {
  const reduce = usePrefersReducedMotion();
  const [size, setSize] = useState(measureBook);
  const [f, setF] = useState(0);
  const [phase, setPhase] = useState("fly"); // fly → open → closing → flyback
  const [coverMoving, setCoverMoving] = useState(false);
  const [turn, setTurn] = useState(null);    // { dir, cy, peek }
  const leavesRef = useRef(null);
  const bookRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => {
    const onResize = () => setSize(measureBook());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };

  const pages = useMemo(() => buildPages(volume, ctx, { spread: !size.single }), [volume, ctx, size.single]);
  const { single, pw: W, ph: H } = size;
  const maxF = single ? pages.length + 1 : Math.ceil(pages.length / 2);

  useEffect(() => { setF((cur) => Math.min(cur, maxF)); }, [maxF]);

  /* ---- what is printed where ---- */
  const page = (i) => (i >= 0 && i < pages.length ? { kind: "page", i } : { kind: "blank" });
  const front = (k) => (k === 0 ? { kind: "cover" } : page(2 * k - 2));
  const back = (k) => (k === 0 ? { kind: "toc" } : page(2 * k - 1));
  const slot = (n) => (n <= 0 ? { kind: "cover" } : n === 1 ? { kind: "toc" } : page(n - 2));

  const jumpToPage = useCallback((i) => {
    setTurn(null);
    setF(single ? i + 2 : Math.floor(i / 2) + 1);
  }, [single]);

  const renderContent = (spec) => {
    if (!spec || spec.kind === "blank") return null;
    if (spec.kind === "cover") return <CoverFace volume={volume} />;
    if (spec.kind === "toc") return <TocFace volume={volume} pages={pages} onJump={jumpToPage} />;
    if (spec.kind === "mirror") return <div className="paper-mirror">{renderContent(spec.of)}</div>;
    return (
      <>
        {pages[spec.i].node}
        <span className="pg-num">— {spec.i + 1} —</span>
      </>
    );
  };
  // A plain function, not a component: an inner component type would remount
  // its page on every render (and lose what's typed into the contact form).
  const paper = ({ key, spec, side, className = "", style, innerRef, children }) => (
    <div key={key} ref={innerRef} className={`paper ${side}${spec?.kind === "blank" ? " blank" : ""} ${className}`} style={style}>
      {renderContent(spec)}
      {children}
    </div>
  );

  /* ---- the cover: fly in from the shelf, then swing open ---- */
  useLayoutEffect(() => {
    const el = leavesRef.current;
    if (!el) return;
    const openCover = () => {
      setPhase("open"); setCoverMoving(true); setF(1);
      later(() => setCoverMoving(false), FLIP_MS);
    };
    if (reduce || !origin || !el.animate) { setPhase("open"); setF(1); return; }
    // The cover's hinge sits one page-width in from the right edge of the book.
    const r = el.getBoundingClientRect();
    const s = origin.height / r.height;
    const dx = origin.left + origin.width / 2 - (r.right - size.pw);
    const dy = origin.top + origin.height / 2 - (r.top + r.height / 2);
    const anim = el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotateY(76deg)`, offset: 0 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 40}px) scale(${0.5 + s * 0.5}) rotateY(28deg)`, offset: 0.55 },
      { transform: "none", offset: 1 },
    ], { duration: 760, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    // Background tabs pause animations, so a timer guarantees the book still opens.
    let done = false;
    const land = () => { if (done) return; done = true; anim.cancel(); openCover(); };
    anim.onfinish = land;
    later(land, 1100);
    return () => { done = true; anim.cancel(); };
    // origin is captured once per open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- close: back to the cover, shut it, fly home ---- */
  useEffect(() => {
    if (!closing) return;
    setPhase("closing");
    setTurn(null);
    let finished = false;
    const finish = () => { if (!finished) { finished = true; onClosed(); } };
    later(finish, 2400); // safety net if the tab is in the background
    if (reduce) { finish(); return; }
    const wasOpen = f > 0;
    setF((cur) => Math.min(cur, 1));
    later(() => { setCoverMoving(true); setF(0); }, 30);
    later(() => {
      const el = leavesRef.current;
      const target = ctx.getSpineRect(volume.id);
      if (!el || !target || !el.animate) { finish(); return; }
      setPhase("flyback");
      const r = el.getBoundingClientRect();
      const s = target.height / r.height;
      const dx = target.left + target.width / 2 - (r.right - size.pw);
      const dy = target.top + target.height / 2 - (r.top + r.height / 2);
      const anim = el.animate([
        { transform: "none" },
        { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotateY(76deg)` },
      ], { duration: 520, easing: "cubic-bezier(0.55, 0, 0.7, 0.2)", fill: "forwards" });
      anim.onfinish = finish;
    }, wasOpen ? 680 : 30);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  /* ---- page curl ---- */
  const P = useRef({ x: 0, y: 0 });
  const tween = useRef(0);
  const pendingTween = useRef(null);
  const el = { under: useRef(null), underSh: useRef(null), top: useRef(null), topSh: useRef(null), flap: useRef(null), flapSh: useRef(null) };

  // Geometry of the current turn: where the sheet rests, where it lands, its corner.
  const turnGeo = useCallback((t) => {
    if (!t) return null;
    if (single) {
      return t.dir === "next"
        ? { xs: 0, rs: { x: 0, y: 0, w: W, h: H }, rf: { x: -W, y: 0, w: W, h: H }, C: { x: W, y: t.cy } }
        : { xs: 0, rs: { x: -W, y: 0, w: W, h: H }, rf: { x: 0, y: 0, w: W, h: H }, C: { x: -W, y: t.cy } };
    }
    return t.dir === "next"
      ? { xs: W, rs: { x: W, y: 0, w: W, h: H }, rf: { x: 0, y: 0, w: W, h: H }, C: { x: 2 * W, y: t.cy } }
      : { xs: W, rs: { x: 0, y: 0, w: W, h: H }, rf: { x: W, y: 0, w: W, h: H }, C: { x: 0, y: t.cy } };
  }, [single, W, H]);
  const geo = turnGeo(turn);

  const draw = useCallback(() => {
    if (!geo) return;
    const c = computeCurl(geo, P.current);
    const top = el.top.current, flap = el.flap.current;
    if (c.flat) {
      if (top) top.style.clipPath = "none";
      if (flap) flap.style.clipPath = "polygon(0 0, 0 0, 0 0)";
      [el.topSh, el.flapSh, el.underSh].forEach((r) => { if (r.current) r.current.style.opacity = "0"; });
      return;
    }
    if (top) top.style.clipPath = polygon(c.frontPoly);
    if (flap) { flap.style.transform = c.matrix; flap.style.clipPath = polygon(c.flapPoly); }
    // Light and shade scale with how far the page has lifted.
    const lift = Math.sin(Math.min(1, c.progress) * Math.PI);
    const strength = Math.min(1, c.progress * 6) * (0.35 + 0.65 * lift);
    const local = (r) => ({ x: c.F.x - r.x, y: c.F.y - r.y });
    placeStrip(el.topSh.current, local(geo.rs), { x: -c.n.x, y: -c.n.y }, 30 + 70 * lift, H);
    placeStrip(el.underSh.current, local(geo.rs), c.n, 40 + 110 * lift, H);
    placeStrip(el.flapSh.current, c.flapF, c.flapN, Math.max(60, W * 0.55), H);
    if (el.topSh.current) el.topSh.current.style.opacity = String(strength);
    if (el.underSh.current) el.underSh.current.style.opacity = String(strength);
    if (el.flapSh.current) el.flapSh.current.style.opacity = String(0.4 + 0.6 * strength);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, W, H]);

  const stopTween = () => { cancelAnimationFrame(tween.current); tween.current = 0; };
  // Move the corner from where it is to `to`, lifting it in a gentle arc.
  const tweenTo = useCallback((to, { duration = 620, arc = 0, onDone } = {}) => {
    stopTween();
    const from = { ...P.current };
    if (reduce) { P.current = to; draw(); onDone?.(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = easeInOutCubic(t);
      P.current = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e + arc * Math.sin(Math.PI * e),
      };
      draw();
      if (t < 1) tween.current = requestAnimationFrame(step);
      else { tween.current = 0; onDone?.(); }
    };
    tween.current = requestAnimationFrame(step);
  }, [draw, reduce]);

  const canTurn = (dir) => phase === "open" && !coverMoving && (dir === "next" ? f < maxF : f > 1);
  const finishTurn = useCallback((dir, commit) => {
    if (commit) setF((cur) => cur + (dir === "next" ? 1 : -1));
    setTurn(null);
  }, []);

  // Whenever a turn starts, draw its first frame (and run any queued animation).
  useLayoutEffect(() => {
    if (!turn) return;
    draw();
    const job = pendingTween.current;
    pendingTween.current = null;
    if (job) tweenTo(job.to, job.opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  // A complete, automatic turn (tap, buttons, keys, wheel).
  const flip = useCallback((dir) => {
    if (!canTurn(dir) || (turn && !turn.peek)) return;
    const cy = turn?.peek && turn.dir === dir ? turn.cy : H;
    const t = { dir, cy, peek: false };
    const g = turnGeo(t);
    const target = mirrorX(g.C, g.xs);
    const opts = { duration: 760, arc: -H * 0.16, onDone: () => finishTurn(dir, true) };
    if (turn && turn.peek && turn.dir === dir) {
      setTurn(t);
      pendingTween.current = { to: target, opts };
      return;
    }
    P.current = { ...g.C };
    pendingTween.current = { to: target, opts };
    setTurn(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, turnGeo, finishTurn, H, f, maxF, phase, coverMoving]);
  const next = useCallback(() => flip("next"), [flip]);
  const prev = useCallback(() => flip("prev"), [flip]);

  /* ---- pointer: drag the page, or hover a corner to peek ---- */
  const drag = useRef(null);
  const interactive = (t) => t instanceof Element && t.closest("input, textarea, select, a, button, pre");
  const bookPoint = (e) => {
    const r = bookRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const PEEK = 110;
  const onPointerDown = (e) => {
    if (phase !== "open" || e.button !== 0 || interactive(e.target)) return;
    if (turn && !turn.peek) return;
    stopTween();
    const p = bookPoint(e);
    drag.current = { id: e.pointerId, start: p, last: p, lt: performance.now(), vx: 0, dir: null, offset: null, moved: false, fromPeek: !!turn?.peek };
    if (turn?.peek) {
      // Grab the peeking corner where it is.
      drag.current.dir = turn.dir;
      drag.current.offset = { x: P.current.x - p.x, y: P.current.y - p.y };
      setTurn({ ...turn, peek: false });
    }
  };
  const onPointerMove = (e) => {
    const p = bookPoint(e);
    const d = drag.current;
    if (!d) {
      // Hover peek (mouse only): curl a corner up a little under the cursor.
      if (e.pointerType !== "mouse" || single || phase !== "open" || coverMoving) return;
      if (turn && !turn.peek) return;
      const near = (c) => Math.hypot(p.x - c.x, p.y - c.y) < PEEK;
      let want = null;
      for (const dir of ["next", "prev"]) {
        if (!canTurn(dir)) continue;
        const cx = dir === "next" ? 2 * W : 0;
        for (const cy of [H, 0]) if (near({ x: cx, y: cy })) want = { dir, cy };
      }
      if (want && (!turn || turn.dir !== want.dir || turn.cy !== want.cy)) {
        const g = turnGeo({ ...want });
        P.current = { ...g.C };
        setTurn({ ...want, peek: true });
        return;
      }
      if (turn?.peek) {
        if (!want) {
          tweenTo(turnGeo(turn).C, { duration: 260, onDone: () => setTurn((t) => (t && t.peek ? null : t)) });
        } else {
          stopTween();
          const g = turnGeo(turn);
          // follow the cursor but stay a small, polite curl
          const v = { x: p.x - g.C.x, y: p.y - g.C.y };
          const m = Math.hypot(v.x, v.y);
          const k = m > 70 ? 70 / m : 1;
          P.current = clampPoint({ x: g.C.x + v.x * k, y: g.C.y + v.y * k }, g.C, g.xs, W, H);
          draw();
        }
      }
      return;
    }
    if (d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(p.x - d.start.x, p.y - d.start.y) > 6) d.moved = true;
    const now = performance.now();
    if (now > d.lt) d.vx = ((p.x - d.last.x) / (now - d.lt)) * 1000;
    d.last = p; d.lt = now;
    if (!d.dir) {
      const dx = p.x - d.start.x;
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(p.y - d.start.y)) return;
      const dir = single ? (dx < 0 ? "next" : "prev") : (d.start.x > W ? "next" : "prev");
      if (!canTurn(dir)) { drag.current = null; return; }
      const cy = d.start.y > H / 2 ? H : 0;
      const g = turnGeo({ dir, cy });
      d.dir = dir;
      d.offset = { x: g.C.x - d.start.x, y: g.C.y - d.start.y };
      try { bookRef.current.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      P.current = { ...g.C };
      setTurn({ dir, cy, peek: false });
      return;
    }
    const g = turnGeo(turn ?? { dir: d.dir, cy: H });
    // the grabbed point travels with the finger; single-page back turns need double reach
    const reach = single && d.dir === "prev" ? 2 : 1;
    const target = { x: p.x * reach + d.offset.x - (reach - 1) * d.start.x, y: p.y + d.offset.y };
    P.current = clampPoint(target, g.C, g.xs, W, H);
    draw();
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.fromPeek && !d.moved && turn) {
      const g = turnGeo(turn);
      const dir = d.dir;
      tweenTo(mirrorX(g.C, g.xs), { duration: 700, arc: -H * 0.12, onDone: () => finishTurn(dir, true) });
      return;
    }
    if (!d.dir || !turn) {
      // A tap: right side turns forward, left side turns back.
      if (interactive(e.target) || phase !== "open") return;
      const split = single ? W * 0.35 : W;
      if (d.start.x > split) next(); else prev();
      return;
    }
    const g = turnGeo(turn);
    const c = computeCurl(g, P.current);
    const fling = d.dir === "next" ? d.vx < -500 : d.vx > 500;
    const commit = c.progress > 0.3 || (fling && c.progress > 0.04);
    const dir = d.dir;
    const to = commit ? mirrorX(g.C, g.xs) : g.C;
    const rest = commit ? 1 - c.progress : c.progress;
    tweenTo(to, { duration: 260 + 420 * rest, arc: commit ? -H * 0.08 : 0, onDone: () => finishTurn(dir, commit) });
  };
  const onPointerLeave = (e) => {
    if (drag.current || !turn?.peek || e.pointerType !== "mouse") return;
    tweenTo(turnGeo(turn).C, { duration: 260, onDone: () => setTurn((t) => (t && t.peek ? null : t)) });
  };

  /* ---- keyboard, wheel, scroll lock ---- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof Element && e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
      else if (e.key === "Escape") ctx.onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, ctx]);
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("reader-open");
    return () => { document.body.style.overflow = prevOverflow; document.body.classList.remove("reader-open"); stopTween(); };
  }, []);
  const wheelLock = useRef(0);
  const onWheel = (e) => {
    if (phase !== "open") return;
    if (e.target instanceof Element) {
      const scroller = e.target.closest(".pg");
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 2) return; // let long pages scroll
    }
    const now = performance.now();
    if (now - wheelLock.current < 800) return;
    const dlt = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dlt) < 18) return;
    wheelLock.current = now;
    if (dlt > 0) next(); else prev();
  };

  /* ---- what each layer shows ---- */
  let staticLeft = null, staticRight;
  if (single) staticRight = slot(Math.max(f, 1));
  else { staticRight = front(Math.max(f, 1)); if (f >= 2) staticLeft = back(f - 1); }
  let under = null, topFace = null, flapFace = null;
  if (turn) {
    if (single) {
      if (turn.dir === "next") { topFace = slot(f); under = slot(f + 1); flapFace = { kind: "mirror", of: slot(f) }; }
      else { flapFace = slot(f - 1); }
    } else if (turn.dir === "next") { topFace = front(f); under = front(f + 1); flapFace = back(f); }
    else { topFace = back(f - 1); under = f - 2 >= 0 ? back(f - 2) : null; flapFace = front(f - 1); }
  }
  // the turning sheet's resting slot is drawn by the curl layers instead
  const hideRight = turn && (single ? turn.dir === "next" : turn.dir === "next");
  const hideLeft = turn && !single && turn.dir === "prev";
  const coverOnTop = f === 0 || coverMoving;
  const sideOf = (r) => (single ? "right" : r.x < W ? "left" : "right");

  const label = f === 0 ? "COVER" : single
    ? (f === 1 ? "CONTENTS" : `PAGE ${f - 1} / ${pages.length}`)
    : f === 1 ? `CONTENTS · PAGE 1 / ${pages.length}`
    : `PAGES ${2 * f - 2}–${Math.min(pages.length, 2 * f - 1)} / ${pages.length}`;

  const closingNow = phase === "closing" || phase === "flyback";
  return (
    <>
    {/* the dimmed room sits under the book; the guide and her effects play between the two */}
    <div className={`reader-backdrop${closingNow ? " is-closing" : ""}`} onClick={ctx.onClose} />
    <div className={`reader${phase === "open" ? " is-open" : ""}${closingNow ? " is-closing" : ""}`}
      role="dialog" aria-modal="true" aria-label={`Vol.${volume.vol}: ${volume.title} (${volume.label})`}>
      <div className="reader-top">
        <span className="reader-vol">VOL.{volume.vol} · <Romaji text={volume.title} /> <em>{volume.label}</em></span>
        <button className="reader-close" onClick={ctx.onClose}>✕ BACK TO SHELF</button>
      </div>
      <div
        ref={bookRef}
        className={`reader-book${single ? " single" : ""}${turn && !turn.peek ? " is-turning" : ""}`}
        style={{ width: single ? W : W * 2, height: H, "--pw": `${W}px` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        onWheel={onWheel}
      >
        {/* the rigid cover, in 3D (also carries the spine face for the flight) */}
        <div ref={leavesRef} className="leaves" style={{ "--bg": volume.bg, zIndex: coverOnTop ? 30 : 1 }}>
          <div className="book-spine-face" aria-hidden="true" style={{ "--bg": volume.bg, "--fg": volume.fg }}>
            <span><Romaji text={volume.title} /></span>
          </div>
          <div className="page-block" aria-hidden="true" />
          <div className="leaf cover-leaf" data-flipped={f >= 1 ? "true" : "false"}
            style={{ visibility: !single && f >= 2 && !coverMoving && !(turn && turn.dir === "prev" && f === 2) ? "hidden" : undefined }}>
            <div className="face front is-cover">{renderContent({ kind: "cover" })}</div>
            <div className="face back">{single ? null : renderContent({ kind: "toc" })}</div>
          </div>
        </div>

        {/* paper: the open spread */}
        <div className="spread" style={{ visibility: phase === "fly" || phase === "flyback" ? "hidden" : undefined }}>
          {/* from spread 2 on, turned pages pile up on the left (spread 1's left page is the open cover) */}
          {!single && f >= 2 && <div className="page-block left" aria-hidden="true" />}
          {staticLeft && !hideLeft && paper({ key: "static-left", spec: staticLeft, side: "left", style: { left: 0 } })}
          {!hideRight && paper({ key: "static-right", spec: staticRight, side: "right", style: { left: single ? 0 : W } })}

          {turn && geo && (
            <>
              {under && paper({
                key: "curl-under", spec: under, side: sideOf(geo.rs), className: "curl-under", style: { left: geo.rs.x },
                children: <div ref={el.underSh} className="curl-strip under-shadow" />,
              })}
              {!under && <div className="curl-under-clip" style={{ left: geo.rs.x, width: W }}><div ref={el.underSh} className="curl-strip under-shadow" /></div>}
              {topFace && paper({
                key: "curl-top", spec: topFace, side: sideOf(geo.rs), className: "curl-top", style: { left: geo.rs.x }, innerRef: el.top,
                children: <div ref={el.topSh} className="curl-strip top-shadow" />,
              })}
              <div className="curl-flap-wrap">
                {paper({
                  key: "curl-flap", spec: flapFace, side: sideOf(geo.rf), className: "curl-flap", style: { left: geo.rf.x }, innerRef: el.flap,
                  children: <div ref={el.flapSh} className="curl-strip flap-shade" />,
                })}
              </div>
            </>
          )}
        </div>
      </div>
      {(phase !== "closing" || f > 0) && (
        <div className="reader-nav">
          <button onClick={prev} disabled={f <= 1} aria-label="Previous page">◀</button>
          <span className="reader-label">{label}</span>
          <button onClick={next} disabled={f >= maxF} aria-label="Next page">▶</button>
        </div>
      )}
    </div>
    </>
  );
}

/* ---------- the whole library ---------- */

export function Library({ openId, requestOpen, requestClose, formData, setFormData, handleSend }) {
  const spineRefs = useRef({});
  const [current, setCurrent] = useState(null);   // the volume in the reader
  const [origin, setOrigin] = useState(null);
  const [closing, setClosing] = useState(false);
  const pendingRef = useRef(null);

  const getSpineRect = useCallback((id) => spineRefs.current[id]?.getBoundingClientRect() ?? null, []);

  // React to the requested volume (from spines, the navbar or "next volume").
  useEffect(() => {
    if (openId === current && !closing) return;
    if (current) {
      // Put the open book back first; open the next one after it lands.
      pendingRef.current = openId;
      setClosing(true);
      return;
    }
    if (openId) {
      setOrigin(getSpineRect(openId));
      setCurrent(openId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const onClosed = useCallback(() => {
    setClosing(false);
    const nextId = pendingRef.current;
    pendingRef.current = null;
    setCurrent(null);
    if (nextId) {
      // Let the spine reappear for a frame, then pull the next volume.
      requestAnimationFrame(() => {
        setOrigin(getSpineRect(nextId));
        setCurrent(nextId);
      });
    } else {
      requestClose();
    }
  }, [getSpineRect, requestClose]);

  const ctx = useMemo(() => ({
    formData, setFormData, handleSend,
    openVolume: (id) => requestOpen(id),
    onClose: () => requestClose(),
    getSpineRect,
  }), [formData, setFormData, handleSend, requestOpen, requestClose, getSpineRect]);

  const volume = VOLUMES.find((v) => v.id === current);

  return (
    <>
      <Bookshelf openId={current} onOpen={requestOpen} spineRefs={spineRefs} />
      {volume && (
        <BookReader key={volume.id} volume={volume} ctx={ctx} origin={origin} closing={closing} onClosed={onClosed} />
      )}
    </>
  );
}
