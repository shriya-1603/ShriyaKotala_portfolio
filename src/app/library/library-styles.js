// Library styles: the shelf, spines, covers, pages and the reader. Builds on the
// manga palette tokens (--cream, --ink, --coral, --yellow ...) from manga-styles.
export const LIBRARY_STYLES = `
@property --flip { syntax: '<number>'; inherits: true; initial-value: 0; }

:root {
  --page: #f9f4e8; --page-ink: #1b1a18;
  /* fine paper grain: fractal noise tinted warm, tiled */
  --paper-grain: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.36  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.1 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
  --paper-fibers: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.18' numOctaves='2' seed='7'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 0 0.22  0 0 0 0.05 0'/></filter><rect width='100%25' height='100%25' filter='url(%23f)'/></svg>");
  --paper-tone: radial-gradient(ellipse 120% 90% at 50% 45%, #fdf9f0 0%, #f6efdf 70%, #efe6d2 100%);
}
[data-theme="dark"] {
  --page: #1b1a1d; --page-ink: #ece6d8;
  --paper-grain: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
  --paper-fibers: none;
  --paper-tone: radial-gradient(ellipse 120% 90% at 50% 45%, #222125 0%, #1a191c 75%, #141316 100%);
}

/* ============ LANDING: header + shelf ============ */
#library {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 100svh; padding: 84px 5vw 40px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
  background: var(--cream);
}
#library::after { /* manga page frame */
  content: ""; position: absolute; inset: 82px 22px 22px; border: 3px solid var(--ink);
  pointer-events: none; z-index: -1;
}
.lib-lines {
  position: absolute; inset: -30%; z-index: -2; pointer-events: none;
  background: repeating-conic-gradient(from 0deg at 50% 42%, var(--ink) 0deg 0.5deg, transparent 0.5deg 6deg);
  -webkit-mask-image: radial-gradient(circle at 50% 42%, transparent 22%, #000 62%);
  mask-image: radial-gradient(circle at 50% 42%, transparent 22%, #000 62%);
  opacity: 0.12;
  animation: lines-spin 90s linear infinite;
}
@keyframes lines-spin { to { rotate: 360deg; } }
.lib-head { text-align: center; max-width: 920px; }
.lib-kicker {
  display: inline-block; font-family: 'Bangers', cursive; letter-spacing: 4px; font-size: 15px;
  background: var(--ink); color: var(--cream); padding: 4px 14px; rotate: -2deg;
  animation: pop-in 0.5s var(--cb-pop) 1.5s backwards;
}
.lib-title {
  font-family: 'Bangers', cursive; font-size: clamp(46px, 6.2vw, 88px); line-height: 0.88;
  color: var(--ink); margin: 8px 0 10px; letter-spacing: 2px;
  -webkit-text-stroke: 2px var(--ink); paint-order: stroke fill;
  text-shadow: 7px 7px 0 var(--yellow);
  animation: pop-in 0.6s var(--cb-pop) 1.6s backwards;
}
.lib-title span { color: var(--coral); }
.lib-tag {
  display: inline-block; max-width: 860px; margin: 0 auto 10px;
  font-family: 'Nunito', sans-serif; font-weight: 700; font-size: 16px; line-height: 1.45; color: var(--ink);
  background: var(--page); border: 3px solid var(--ink); box-shadow: 5px 5px 0 var(--ink);
  padding: 7px 18px; border-radius: 4px;
  animation: pop-in 0.5s var(--cb-pop) 1.8s backwards;
}
.lib-facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; animation: pop-in 0.5s var(--cb-pop) 1.9s backwards; }
.lib-facts span {
  font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 13px; color: var(--ink);
  background: var(--yellow); border: 2px solid var(--ink); box-shadow: 2px 2px 0 var(--ink); padding: 3px 11px;
}
.lib-hint {
  margin-top: 8px; font-family: 'Bangers', cursive; letter-spacing: 4px; font-size: 16px; color: var(--coral);
}
.lib-hint span { display: inline-block; animation: bob 1.4s ease-in-out infinite; }
@keyframes pop-in { from { opacity: 0; transform: scale(0.7) rotate(-4deg); } }

/* long-vowel bar for romanized titles (see Romaji in volumes.jsx) */
.macron { position: relative; display: inline-block; }
.macron::before {
  content: ""; position: absolute; left: 14%; right: 14%; top: -0.1em; height: 0.085em;
  background: currentColor; border-radius: 1px;
}

/* ---------- the shelf: an inked plank, drawn like the rest of the page ---------- */
.shelf {
  --shelf-h: clamp(400px, calc(100svh - 372px), 620px);
  position: relative; padding: 0 44px; max-width: 100%;
}
.shelf-row {
  display: flex; align-items: flex-end; gap: 9px; height: var(--shelf-h);
  padding: 28px 4px 0; /* room for the hover lift */
  overflow-x: auto; overflow-y: visible; scrollbar-width: none;
}
.shelf-row::-webkit-scrollbar { display: none; }
.shelf-plank { position: relative; height: 26px; background: var(--ink); border-radius: 2px; }
.shelf-plank::after { /* shadow under the plank, drawn as screentone */
  content: ""; position: absolute; left: 10px; right: 10px; top: 100%; height: 24px;
  background-image: radial-gradient(circle, var(--ink) 1.1px, transparent 1.2px);
  background-size: 6px 6px; opacity: 0.35;
  -webkit-mask-image: linear-gradient(#000, transparent); mask-image: linear-gradient(#000, transparent);
}
.bookend {
  flex: none; width: 62px; height: 56%; align-self: flex-end; position: relative;
  background: var(--ink); clip-path: polygon(0 0, 100% 22%, 100% 100%, 0 100%);
  display: flex; align-items: flex-end; justify-content: center; padding-bottom: 14px;
}
.bookend span { font-family: 'Yuji Boku', serif; color: var(--cream); font-size: 24px; }
.shelf-stack { flex: none; align-self: flex-end; display: flex; flex-direction: column; gap: 3px; margin-left: 22px; }
.lying { /* a volume lying flat: as thick as a spine, about two-thirds of a book long */
  position: relative; width: calc((var(--shelf-h) - 28px) * var(--len, 0.66)); height: var(--thick, 86px);
  display: flex; align-items: center; gap: 16px; padding: 0 18px 0 16px;
  background: var(--bg); color: var(--fg, #f3ecdc);
  border: 3px solid #111; border-radius: 3px 5px 5px 3px;
  box-shadow: inset 0 7px 0 rgba(255,255,255,0.13), inset 0 -9px 0 rgba(0,0,0,0.2);
}
.lying:nth-child(1) { translate: 14px 0; }
.lying:nth-child(3) { translate: -6px 0; }
.lying-jp { /* kanji at the head of the book, set off by a short rule like the spines */
  flex: none; position: relative; padding-right: 16px;
  font-family: 'Yuji Boku', serif; font-size: 22px; letter-spacing: 0.08em; line-height: 1;
}
.lying-jp::after {
  content: ""; position: absolute; right: 0; top: 50%; translate: 0 -50%;
  width: 2px; height: 30px; background: currentColor; opacity: 0.75;
}
.lying-text { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.lying-title { font-family: 'Reggae One', sans-serif; font-size: clamp(17px, calc(var(--shelf-h) * 0.042), 24px); letter-spacing: 0.08em; line-height: 1; white-space: nowrap; }
.lying-sub { font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: 11.5px; letter-spacing: 0.12em; line-height: 1; opacity: 0.92; white-space: nowrap; }

/* ---------- spines: cartoon volumes, inked outline, cloth colours ---------- */
.spine {
  flex: none; position: relative; cursor: none;
  height: calc((var(--shelf-h) - 28px) * var(--sh, 1)); width: var(--sw, 80px);
  background: var(--bg, #4e4e54); color: var(--fg, #f3ecdc);
  border: 3px solid #111; border-bottom: none; border-radius: 4px 4px 0 0;
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  padding: 12px 0 18px; font: inherit;
  transform-origin: 50% 100%;
  transition: transform 0.35s var(--cb-pop), box-shadow 0.3s ease;
  box-shadow: inset 7px 0 0 rgba(255,255,255,0.13), inset -9px 0 0 rgba(0,0,0,0.2);
  animation: spine-in 0.6s var(--cb-pop) backwards;
}
.spine:nth-of-type(1) { animation-delay: 2.0s; }
.spine:nth-of-type(2) { animation-delay: 2.08s; }
.spine:nth-of-type(3) { animation-delay: 2.16s; }
.spine:nth-of-type(4) { animation-delay: 2.24s; }
.spine:nth-of-type(5) { animation-delay: 2.32s; }
.spine:nth-of-type(6) { animation-delay: 2.4s; }
@keyframes spine-in { from { transform: translateY(-60px) rotate(-6deg); opacity: 0; } }
button.spine:hover, button.spine:focus-visible {
  transform: translateY(-18px) rotate(-3deg);
  box-shadow: inset 7px 0 0 rgba(255,255,255,0.13), inset -9px 0 0 rgba(0,0,0,0.2), 8px 10px 0 rgba(17,17,17,0.28);
  outline: none;
}
button.spine:focus-visible { box-shadow: 0 0 0 3px var(--coral), 8px 10px 0 rgba(17,17,17,0.28); }
.spine.is-out { visibility: hidden; }
.spine-vol {
  font-family: 'Anton', sans-serif; font-size: 26px; letter-spacing: 0.04em; line-height: 1;
  background: #f3ecdc; color: var(--bg, #111); border: 2px solid #111;
  width: 64%; text-align: center; padding: 5px 0 4px;
}
.spine-label {
  font-family: 'Oswald', sans-serif; font-weight: 600; font-size: 12.5px; line-height: 1;
  letter-spacing: 0.08em; text-transform: uppercase; text-align: center; white-space: nowrap; overflow: hidden;
  width: 100%; padding: 5px 2px; background: #f3ecdc; color: #2b2b2b;
  border-top: 2px solid #111; border-bottom: 2px solid #111;
}
.spine-text { /* the name and its English subtitle run side by side down the spine */
  flex: 1; min-height: 0; margin-top: 8px;
  display: flex; flex-direction: row-reverse; justify-content: center; align-items: flex-start; gap: 8px;
}
.spine-title {
  writing-mode: vertical-rl; max-height: 100%;
  /* sized from the shelf height, so shorter screens get shorter books with smaller titles, never cut off */
  font-family: 'Reggae One', sans-serif; font-size: clamp(19px, calc(var(--shelf-h) * 0.055), 32px); letter-spacing: 0.08em; line-height: 1.05;
  overflow: hidden; white-space: nowrap;
}
.spine-sub {
  writing-mode: vertical-rl; max-height: 100%; margin-top: 4px;
  font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: clamp(9.5px, calc(var(--shelf-h) * 0.023), 14px); letter-spacing: 0.05em; line-height: 1;
  overflow: hidden; white-space: nowrap; opacity: 0.92;
}
.spine-title .macron::before { /* in vertical text the long-vowel bar sits beside the letter, like 'ー' rotated */
  left: auto; right: -0.06em; top: 16%; bottom: 16%; width: 0.13em; height: auto; border-radius: 2px;
}
.spine-jp { /* the kanji, set off by a short cream rule */
  flex: none; position: relative;
  writing-mode: vertical-rl; text-orientation: upright;
  font-family: 'Yuji Boku', serif; font-size: clamp(15px, calc(var(--shelf-h) * 0.036), 21px); letter-spacing: 0.12em; line-height: 1;
  padding-top: 14px;
}
.spine-jp::before {
  content: ""; position: absolute; top: 0; left: 50%; translate: -50% 0;
  width: 34px; height: 2px; background: currentColor; opacity: 0.75;
}
.spine-ghost { /* not out yet: an empty, dashed outline */
  --bg: transparent; --fg: var(--ink);
  border: 3px dashed var(--ink); border-bottom: none; box-shadow: none; opacity: 0.6;
  animation-name: spine-in-ghost;
}
@keyframes spine-in-ghost { from { opacity: 0; } }
.spine-ghost .spine-vol { background: transparent; color: var(--ink); border-style: dashed; border-color: var(--ink); }
.spine-ghost .spine-label { background: transparent; color: var(--ink); border-style: dashed; border-color: var(--ink); }

@media (max-width: 640px) {
  #library { padding: 86px 14px 36px; gap: 22px; }
  #library::after { inset: 74px 8px 8px; border-width: 2px; }
  .lib-tag { font-size: 14px; padding: 8px 14px; }
  .lib-facts span { font-size: 11px; }
  .shelf { --shelf-h: min(400px, 50svh); padding: 0 6px; width: 100%; }
  .spine { --sw: 84px !important; gap: 8px; }
  .spine-title { font-size: 20px; }
  .spine-sub { font-size: 10.5px; }
  .spine-label { font-size: 8.5px; letter-spacing: 0.02em; }
  .spine-vol { font-size: 17px; }
  .spine-label { padding: 5px 1px; }
  .bookend, .shelf-stack { display: none; }
}

/* ============ READER ============ */
.reader { /* above the guide and her effects; only its own controls catch the pointer */
  position: fixed; inset: 0; z-index: 5100; pointer-events: none;
  display: flex; align-items: center; justify-content: center;
}
.reader > * { pointer-events: auto; }
.reader-backdrop {
  position: fixed; inset: 0; z-index: 5000;
  background-color: rgba(10,10,12,0.82);
  background-image: radial-gradient(circle, rgba(255,255,255,0.07) 1.2px, transparent 1.3px);
  background-size: 10px 10px;
  animation: fade-in 0.4s ease both;
}
.reader-backdrop.is-closing { animation: fade-out 0.5s ease 0.55s both; }
@keyframes fade-in { from { opacity: 0; } }
@keyframes fade-out { to { opacity: 0; } }
.reader-top {
  position: absolute; top: 14px; left: 18px; right: 18px; z-index: 2;
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  animation: fade-in 0.4s ease 0.4s both;
}
.reader.is-closing .reader-top, .reader.is-closing .reader-nav { opacity: 0; transition: opacity 0.2s; }
.reader-vol em { font-style: normal; font-family: 'Nunito', sans-serif; font-weight: 900; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; background: #d7263d; color: #fff; padding: 1px 7px; margin-left: 6px; vertical-align: 2px; }
.reader-vol {
  font-family: 'Bangers', cursive; letter-spacing: 2px; font-size: 18px; color: #f5f1e6;
  background: #111; border: 2px solid #f5f1e6; padding: 4px 12px; rotate: -1.5deg;
}
.reader-close, .reader-nav button {
  font-family: 'Bangers', cursive; letter-spacing: 1.5px; font-size: 18px; cursor: none;
  background: #f5f1e6; color: #111; border: 3px solid #111; box-shadow: 4px 4px 0 #d7263d;
  padding: 6px 14px; transition: transform 0.15s var(--cb-pop), box-shadow 0.15s;
}
.reader-close:hover, .reader-nav button:hover:not(:disabled) { transform: translate(-2px,-2px); box-shadow: 6px 6px 0 #d7263d; }
.reader-nav {
  position: absolute; bottom: 16px; left: 50%; translate: -50% 0; z-index: 2;
  display: flex; align-items: center; gap: 14px;
  animation: fade-in 0.4s ease 0.9s both;
}
.reader-nav button { padding: 4px 14px; }
.reader-nav button:disabled { opacity: 0.35; box-shadow: none; }
.reader-label { font-family: 'Bangers', cursive; letter-spacing: 2px; font-size: 16px; color: #f5f1e6; min-width: 150px; text-align: center; }

.reader-book {
  position: relative; z-index: 1; perspective: 2800px;
  touch-action: pan-y; user-select: none; -webkit-user-select: none;
}
.reader-book.single { overflow: hidden; border-radius: 4px; }
@media (min-width: 1180px) { .reader-book:not(.single) { translate: -70px 12px; } }
.reader-book { margin-top: 8px; }
.leaves {
  position: absolute; inset: 0;
  transform-style: preserve-3d;
  transform-origin: calc(100% - var(--pw)) 50%;
}
.page-block { /* the stack of pages under the right-hand page: thin paper edges */
  position: absolute; top: 0; bottom: 0; left: calc(100% - var(--pw)); width: var(--pw);
  transform: translateZ(-6px);
  background: var(--page); border-radius: 0 3px 3px 0;
  box-shadow:
    1px 1px 0 #efe7d6, 2px 2px 0 #d9cfba, 3px 3px 0 #efe7d6, 4px 4px 0 #d4c9b2,
    5px 5px 0 #ece3d0, 6px 6px 0 #c9bda4, 22px 26px 40px rgba(0,0,0,0.45);
}
.page-block.left {
  left: 0; transform: none; border-radius: 3px 0 0 3px; z-index: 0;
  box-shadow:
    -1px 1px 0 #efe7d6, -2px 2px 0 #d9cfba, -3px 3px 0 #efe7d6, -4px 4px 0 #d4c9b2,
    -5px 5px 0 #ece3d0, -6px 6px 0 #c9bda4, -22px 26px 40px rgba(0,0,0,0.4);
}
.single .page-block { box-shadow: none; }
.book-spine-face {
  position: absolute; top: 0; bottom: 0; width: 34px; left: calc(100% - var(--pw) - 34px);
  transform-origin: right center; transform: rotateY(-90deg);
  background: var(--bg); color: var(--fg); border: 3px solid #111;
  display: flex; align-items: center; justify-content: center;
  backface-visibility: hidden;
}
.book-spine-face span { writing-mode: vertical-rl; font-family: 'Bangers', cursive; font-size: 18px; letter-spacing: 2px; }
.leaf {
  position: absolute; top: 0; bottom: 0; left: calc(100% - var(--pw)); width: var(--pw);
  transform-style: preserve-3d; transform-origin: left center;
  transform: translateZ(var(--lz, 0px)) rotateY(calc(var(--flip) * -180deg)) skewY(calc(sin(var(--flip) * 3.1416) * -2.2deg));
  transition: --flip ${0.9}s cubic-bezier(0.3, 0.7, 0.2, 1);
}
.leaf[data-flipped="true"] { --flip: 1; }
.face {
  position: absolute; inset: 0; overflow: hidden;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  background: var(--paper-grain), var(--paper-fibers), var(--paper-tone); background-color: var(--page);
  color: var(--page-ink);
  border: 1px solid rgba(0,0,0,0.18);
  container-type: inline-size;
}
.face.front { border-radius: 0 4px 4px 0; }
.face.back { transform: rotateY(180deg); border-radius: 4px 0 0 4px; }
.face::before { /* gutter shadow toward the spine */
  content: ""; position: absolute; top: 0; bottom: 0; width: 14%; pointer-events: none; z-index: 5;
}
.face.front::before { left: 0; background: linear-gradient(90deg, rgba(0,0,0,0.22), transparent); }
.face.back::before { right: 0; background: linear-gradient(270deg, rgba(0,0,0,0.22), transparent); }
.face.is-cover::before { width: 6%; background: linear-gradient(90deg, rgba(0,0,0,0.4), rgba(255,255,255,0.12) 40%, transparent); }
.face::after { /* the page darkens as it lifts and turns side-on */
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 6;
  background: linear-gradient(90deg, rgba(0,0,0,0.05), rgba(0,0,0,0.45));
  opacity: calc(sin(var(--flip) * 3.1416) * 0.9);
}
.face.back::after { background: linear-gradient(270deg, rgba(0,0,0,0.05), rgba(0,0,0,0.45)); }
.single .leaf[data-flipped="true"] { pointer-events: none; }

/* ---------- paper pages + Apple Books-style curl ---------- */
.spread { position: absolute; inset: 0; z-index: 10; }
.paper {
  position: absolute; top: 0; height: 100%; width: var(--pw); overflow: hidden;
  background: var(--paper-grain), var(--paper-fibers), var(--paper-tone); background-color: var(--page);
  color: var(--page-ink);
  container-type: inline-size;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
}
.paper.right { border-radius: 0 3px 3px 0; }
.paper.left { border-radius: 3px 0 0 3px; }
.paper::before { /* the page curving into the gutter */
  content: ""; position: absolute; top: 0; bottom: 0; width: 16%; pointer-events: none; z-index: 5;
}
.paper.right::before { left: 0; background: linear-gradient(90deg, rgba(60,40,10,0.22), rgba(60,40,10,0.07) 35%, transparent); }
.paper.left::before { right: 0; background: linear-gradient(270deg, rgba(60,40,10,0.22), rgba(60,40,10,0.07) 35%, transparent); }
.paper::after { /* light falls off toward the outer edge, like a page that isn't perfectly flat */
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 5;
}
.paper.right::after { background: linear-gradient(90deg, transparent 70%, rgba(0,0,0,0.035)); }
.paper.left::after { background: linear-gradient(270deg, transparent 70%, rgba(0,0,0,0.035)); }
.paper.blank { background-color: var(--page); }
.single .paper.right::before { width: 7%; }
.curl-under, .curl-top { will-change: clip-path; }
.curl-under-clip { position: absolute; top: 0; height: 100%; overflow: hidden; pointer-events: none; }
.curl-flap-wrap { /* the lifted sheet casts a soft shadow on whatever it passes over */
  position: absolute; inset: 0; pointer-events: none; z-index: 20;
  filter: drop-shadow(0 6px 12px rgba(30,20,0,0.28)) drop-shadow(0 1px 2px rgba(30,20,0,0.25));
}
.curl-flap { transform-origin: 0 0; will-change: transform, clip-path; }
.curl-flap .pg, .curl-top .pg, .curl-under .pg { overflow: hidden; } /* no scrollbars mid-turn */
.curl-strip { position: absolute; pointer-events: none; transform-origin: 0 50%; z-index: 30; opacity: 0; }
.top-shadow { /* shade on the flat page just before the crease, where it starts to rise */
  background: linear-gradient(90deg, rgba(40,25,0,0.32), rgba(40,25,0,0.12) 25%, rgba(40,25,0,0) 100%);
}
.under-shadow { /* shadow the curl throws on the page beneath */
  background: linear-gradient(90deg, rgba(20,12,0,0.5), rgba(20,12,0,0.2) 30%, rgba(20,12,0,0) 100%);
}
.flap-shade { /* the back of the sheet: bright along the crease, shaded as it curves away */
  background: linear-gradient(90deg,
    rgba(0,0,0,0.16) 0%, rgba(255,255,255,0.55) 3%, rgba(255,255,255,0.18) 9%,
    rgba(0,0,0,0.06) 22%, rgba(0,0,0,0.13) 45%, rgba(0,0,0,0.04) 75%, rgba(0,0,0,0) 100%);
  mix-blend-mode: multiply;
}
.flap-shade::after { /* specular streak right on the crease */
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 2.5%, rgba(255,255,255,0) 7%);
  mix-blend-mode: screen;
}
[data-theme="dark"] .flap-shade { mix-blend-mode: normal; opacity: 0.6; }
.paper-mirror { /* thin paper: the print shows through faintly, mirrored, on the back */
  position: absolute; inset: 0; transform: scaleX(-1); opacity: 0.13; filter: blur(0.4px) grayscale(1);
}
.reader-book.is-turning .paper { user-select: none; }
.reader-book { cursor: none; }

/* ---------- cover ---------- */
.cv {
  position: absolute; inset: 0; background: var(--bg); color: var(--fg);
  display: flex; flex-direction: column; padding: 5cqi 6cqi 5cqi 9cqi;
}
.cv-band {
  display: flex; justify-content: space-between; align-items: center;
  margin: 0 -6cqi 4cqi -9cqi; padding: 2cqi 6cqi 2cqi 9cqi;
  background: #111; color: #f5f1e6;
  font-family: 'Bangers', cursive; font-size: 4.4cqi; letter-spacing: 0.14em;
}
.cv-vol { background: #f3ecdc; color: var(--bg); padding: 0 2cqi; font-family: 'Anton', sans-serif; letter-spacing: 0.06em; }
.cv-band > span:last-child { font-family: 'Oswald', sans-serif; font-weight: 600; text-transform: uppercase; letter-spacing: 0.14em; }
.cv-title {
  font-family: 'Reggae One', sans-serif; font-size: 12cqi; line-height: 1; letter-spacing: 0;
  -webkit-text-stroke: 0.3cqi #111; paint-order: stroke fill; text-shadow: 1cqi 1cqi 0 rgba(0,0,0,0.25);
}
.cv-jp { font-family: 'Yuji Boku', serif; font-weight: 400; font-size: 7.5cqi; line-height: 1; margin: 2.4cqi 0 1.4cqi; color: var(--fg); }
.cv-sub { font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: 3.9cqi; letter-spacing: 0.1em; margin-bottom: 3.4cqi; color: var(--fg); opacity: 0.92; }
.cv-art {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 3px solid #111; background: #fff;
  display: flex; align-items: center; justify-content: center;
}
.cv-art::before {
  content: ""; position: absolute; inset: -30%;
  background: repeating-conic-gradient(from 0deg at 50% 50%, #111 0deg 0.8deg, transparent 0.8deg 6deg);
  -webkit-mask-image: radial-gradient(circle, transparent 26%, #000 72%);
  mask-image: radial-gradient(circle, transparent 26%, #000 72%);
  opacity: 0.6;
}
.cv-art img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%;
  filter: grayscale(1) contrast(1.15);
}
.cv-art::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(circle, rgba(17,17,17,0.22) 0.9px, transparent 1px); background-size: 5px 5px;
}
.cv-kanji {
  position: relative; z-index: 1; font-family: 'Dela Gothic One', sans-serif; line-height: 1;
  font-size: 30cqi; color: var(--bg); -webkit-text-stroke: 1cqi #111; paint-order: stroke fill;
  rotate: -6deg; white-space: nowrap;
}
.cv-art .cv-kanji:not(.small) { font-size: 26cqi; }
.cv-kanji.small { position: absolute; right: 3cqi; bottom: 2cqi; font-size: 13cqi; }
.cv-by { margin-top: 3cqi; font-family: 'Nunito', sans-serif; font-weight: 800; font-size: 2.8cqi; letter-spacing: 0.25em; }

/* ============ PAGES ============ */
.pg {
  position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden;
  padding: 9cqi 8cqi 11cqi; display: flex; flex-direction: column; gap: 3.2cqi;
  font-family: 'Nunito', sans-serif; font-size: clamp(11.5px, 2.75cqi, 15px); line-height: 1.5;
  scrollbar-width: thin;
}
.pg::before { /* panel frame on every page */
  content: ""; position: absolute; inset: 4cqi; border: 2.5px solid var(--page-ink); pointer-events: none;
}
.pg-num {
  position: absolute; bottom: 1.2cqi; left: 0; right: 0; text-align: center; z-index: 2;
  font-family: 'Bangers', cursive; letter-spacing: 2px; font-size: clamp(10px, 2.4cqi, 13px); opacity: 0.7;
}
.pg-kicker {
  align-self: flex-start; font-family: 'Bangers', cursive; letter-spacing: 0.18em;
  font-size: clamp(11px, 2.7cqi, 15px); background: var(--page-ink); color: var(--page); padding: 0.6cqi 2.4cqi;
  rotate: -2deg;
}
.pg-panel {
  position: relative; border: 2.5px solid var(--page-ink); padding: 3cqi 3.6cqi; background: var(--page);
  box-shadow: 1cqi 1cqi 0 var(--page-ink);
}
.pg-panel.tilt-l { rotate: -0.6deg; }
.pg-panel.tilt-r { rotate: 0.6deg; }
.pg-panel-num { font-family: 'Bangers', cursive; letter-spacing: 1px; font-size: clamp(14px, 3.8cqi, 20px); color: var(--coral); margin-bottom: 1.4cqi; }
.pg-panel p { margin: 0; }
.pg-sticker {
  display: inline-block; font-weight: 800; font-size: clamp(10px, 2.35cqi, 12.5px); line-height: 1.2;
  border: 2px solid var(--page-ink); border-radius: 20px; padding: 0.8cqi 2.2cqi; margin: 0 1cqi 1.2cqi 0;
  box-shadow: 2px 2px 0 var(--page-ink); background: var(--page);
}
.pg-btn {
  display: inline-block; font-family: 'Bangers', cursive; letter-spacing: 1px; font-size: clamp(13px, 3.2cqi, 17px);
  border: 2.5px solid var(--page-ink); background: var(--page); color: var(--page-ink); text-decoration: none;
  padding: 1.4cqi 3.4cqi; box-shadow: 3px 3px 0 var(--coral); cursor: none;
  transition: transform 0.15s var(--cb-pop), box-shadow 0.15s;
}
.pg-btn:hover { transform: translate(-2px, -2px); box-shadow: 5px 5px 0 var(--coral); }
.pg-btn-ink { background: var(--page-ink); color: var(--page); }
.pg-bubble {
  position: relative; align-self: flex-start; font-weight: 700;
  background: var(--page); border: 2.5px solid var(--page-ink); border-radius: 18px; padding: 2.4cqi 3.4cqi;
}
.pg-bubble::after {
  content: ""; position: absolute; left: 10%; bottom: -12px; width: 18px; height: 12px;
  background: var(--page-ink); clip-path: polygon(0 0, 100% 0, 20% 100%);
}
.pg-bubble.big { font-family: 'Bangers', cursive; letter-spacing: 1px; font-size: clamp(15px, 4cqi, 22px); line-height: 1.25; }

/* splash (chapter intro) */
.pg-splash { justify-content: center; align-items: center; text-align: center; overflow: hidden; }
.pgs-lines {
  position: absolute; inset: -30%; pointer-events: none;
  background: repeating-conic-gradient(from 0deg at 50% 50%, var(--page-ink) 0deg 0.6deg, transparent 0.6deg 5deg);
  -webkit-mask-image: radial-gradient(circle, transparent 24%, #000 62%);
  mask-image: radial-gradient(circle, transparent 24%, #000 62%);
  opacity: 0.32;
}
.pgs-body { position: relative; }
.pgs-jp { font-family: 'Dela Gothic One', sans-serif; font-size: 7cqi; color: var(--coral); }
.pgs-ch {
  display: inline-block; margin-top: 1cqi; font-family: 'Bangers', cursive; letter-spacing: 0.25em;
  font-size: 3.6cqi; background: var(--page-ink); color: var(--page); padding: 0.8cqi 3cqi; rotate: -2deg;
}
.pgs-title {
  font-family: 'Bangers', cursive; font-size: 16cqi; line-height: 0.88; letter-spacing: 1px; margin: 2.5cqi 0 4cqi;
  color: var(--page-ink); -webkit-text-stroke: 0.4cqi var(--page-ink); paint-order: stroke fill;
  text-shadow: 1.4cqi 1.4cqi 0 var(--yellow);
}
.pgs-caption {
  display: inline-block; font-family: 'Bangers', cursive; letter-spacing: 0.1em; font-size: 4.2cqi;
  background: #fbfaf6; color: #111; border: 3px solid #111; box-shadow: 1cqi 1cqi 0 var(--coral); padding: 1.6cqi 4cqi;
}
.pgs-sfx {
  position: absolute; right: 9%; top: 9%; font-family: 'Dela Gothic One', sans-serif; font-size: 13cqi; line-height: 1;
  color: var(--coral); -webkit-text-stroke: 0.6cqi var(--page-ink); paint-order: stroke fill; rotate: 12deg;
}
/* the intro lands with a bang right after the cover swings open */
.reader.is-open .pg-splash .pgs-title { animation: splash-slam 0.7s var(--cb-pop) 0.55s backwards; }
.reader.is-open .pg-splash .pgs-sfx { animation: sfx-pop 0.6s var(--cb-pop) 0.9s backwards; }
.reader.is-open .pg-splash .pgs-caption { animation: pop-in 0.45s var(--cb-pop) 1.1s backwards; }
.reader.is-open .pg-splash .pgs-lines { animation: lines-burst 1.2s ease-out 0.5s backwards; }
@keyframes splash-slam { 0% { opacity: 0; transform: scale(2.2) rotate(-6deg); } 60% { opacity: 1; transform: scale(0.94) rotate(1deg); } 100% { transform: none; } }
@keyframes sfx-pop { from { opacity: 0; transform: scale(0.2) rotate(-30deg); } }
@keyframes lines-burst { from { opacity: 0; transform: scale(1.6); } }

/* profile */
.pgp-top { display: grid; grid-template-columns: 42% 1fr; gap: 3cqi; align-items: end; }
.pgp-photo { position: relative; aspect-ratio: 3 / 4; border: 2.5px solid var(--page-ink); overflow: hidden; background: #fff; }
.pgp-photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 20%; filter: grayscale(1) contrast(1.12); }
.pgp-photo::after { content: ""; position: absolute; inset: 0; background-image: radial-gradient(circle, rgba(17,17,17,0.2) 0.9px, transparent 1px); background-size: 4px 4px; }
.pgp-kana {
  position: absolute; z-index: 1; top: 2cqi; right: 2cqi; writing-mode: vertical-rl; text-orientation: upright;
  font-family: 'Dela Gothic One', sans-serif; font-size: 3.6cqi; background: #fff; color: #111; border: 2px solid #111; padding: 1.2cqi 0.6cqi;
}
.pgp-quote {
  position: relative; font-family: 'Bangers', cursive; letter-spacing: 0.5px; font-size: clamp(15px, 4.6cqi, 24px); line-height: 1.15;
  border: 2.5px solid var(--page-ink); border-radius: 50% 50% 46% 54% / 60% 52% 48% 40%; padding: 4cqi 4cqi; text-align: center; background: var(--page);
}
.pgp-stats { margin: 0; display: grid; gap: 0; border: 2.5px solid var(--page-ink); }
.pgp-row { display: grid; grid-template-columns: 28% 1fr; border-bottom: 1.5px solid var(--page-ink); }
.pgp-row:last-child { border-bottom: none; }
.pgp-row dt { font-family: 'Bangers', cursive; letter-spacing: 1px; background: var(--page-ink); color: var(--page); padding: 1cqi 2cqi; font-size: clamp(11px, 2.6cqi, 14px); }
.pgp-row dd { margin: 0; padding: 1cqi 2.4cqi; font-weight: 700; }
.pgp-moves-label { display: block; font-family: 'Bangers', cursive; letter-spacing: 2px; color: var(--coral); margin-bottom: 1cqi; }
.pg-badges { display: flex; flex-wrap: wrap; gap: 1.6cqi; }
.pg-badge { font-weight: 800; font-size: clamp(10.5px, 2.5cqi, 13px); border: 2px solid #111; border-radius: 20px; padding: 0.8cqi 2.4cqi; color: #111; box-shadow: 2px 2px 0 #111; }

/* experience */
.pgr-head { display: grid; grid-template-columns: auto 1fr; gap: 3.4cqi; align-items: center; border-bottom: 2.5px solid var(--page-ink); padding-bottom: 3cqi; }
.pgr-stamp {
  width: 17cqi; height: 17cqi; border-radius: 50%; border: 3px solid var(--page-ink); background: var(--yellow);
  display: flex; flex-direction: column; align-items: center; justify-content: center; rotate: -8deg;
  box-shadow: 1cqi 1cqi 0 var(--page-ink); font-family: 'Bangers', cursive; line-height: 1;
}
.pgr-year { font-size: 5.2cqi; }
.pgr-tag { font-size: 2.6cqi; letter-spacing: 1px; color: var(--coral); }
.pgr-role { font-family: 'Bangers', cursive; font-size: clamp(18px, 5.4cqi, 28px); line-height: 1; letter-spacing: 1px; margin: 0 0 1cqi; }
.pgr-company { font-family: 'Permanent Marker', cursive; color: var(--coral); font-size: clamp(13px, 3.3cqi, 17px); }
.pgr-meta { font-weight: 800; font-size: clamp(10.5px, 2.5cqi, 13px); opacity: 0.75; margin-top: 0.6cqi; }
.pgr-bullets { margin: 0; padding-left: 4cqi; display: flex; flex-direction: column; gap: 1.6cqi; }

/* skills */
.pgk-tags { display: flex; flex-wrap: wrap; }
.reader.is-open .pg-skills .pg-sticker { animation: sticker-pop 0.45s var(--cb-pop) backwards; animation-delay: calc(0.3s + var(--i, 0) * 40ms); }
@keyframes sticker-pop { 0% { opacity: 0; transform: scale(0.3) rotate(-18deg); } 70% { transform: scale(1.1) rotate(4deg); } }

/* projects */
.pgj-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 2cqi; }
.pgj-title { font-family: 'Bangers', cursive; font-size: clamp(17px, 5cqi, 26px); line-height: 1.02; letter-spacing: 0.5px; margin: 0; }
.pgj-status { flex: none; font-family: 'Bangers', cursive; letter-spacing: 1px; font-size: clamp(10px, 2.4cqi, 13px); color: #fff; border: 2px solid #111; padding: 0.4cqi 1.8cqi; }
.pgj-desc { margin: 0; }
.pgj-stat { font-family: 'Permanent Marker', cursive; color: var(--coral); }
.pgj-tags { display: flex; flex-wrap: wrap; }
.pgj-arch { border: 2px dashed var(--page-ink); padding: 2cqi 2.6cqi; }
.pgj-arch-title { font-family: 'Bangers', cursive; letter-spacing: 1px; color: var(--coral); margin-bottom: 1cqi; }
.pgj-arch pre { margin: 0; font-family: 'Nunito', monospace; font-size: clamp(9.5px, 2.15cqi, 11.5px); line-height: 1.6; white-space: pre-wrap; word-break: break-word; user-select: text; }
.pgj-links { display: flex; gap: 2cqi; flex-wrap: wrap; margin-top: auto; }

/* contact */
.pgc-list { list-style: none; margin: 0; padding: 0; border: 2.5px solid var(--page-ink); }
.pgc-list li { display: grid; grid-template-columns: 30% 1fr; border-bottom: 1.5px solid var(--page-ink); }
.pgc-list li:last-child { border-bottom: none; }
.pgc-label { font-family: 'Bangers', cursive; letter-spacing: 1px; background: var(--page-ink); color: var(--page); padding: 1.6cqi 2cqi; }
.pgc-list a { padding: 1.6cqi 2.6cqi; color: var(--page-ink); font-weight: 800; word-break: break-all; cursor: none; }
.pgc-list a:hover { color: var(--coral); }
.pgc-base { font-family: 'Permanent Marker', cursive; color: var(--coral); font-size: clamp(14px, 3.6cqi, 19px); }
.pgf-fields { display: flex; flex-direction: column; gap: 2.6cqi; }
.pgf-input {
  width: 100%; font-family: 'Nunito', sans-serif; font-size: clamp(13px, 3cqi, 16px); font-weight: 700;
  border: 2.5px solid var(--page-ink); background: var(--page); color: var(--page-ink); padding: 2.2cqi 2.6cqi; border-radius: 3px;
  user-select: text; cursor: text;
}
.pgf-input:focus { outline: none; box-shadow: 3px 3px 0 var(--coral); }
.pgf-area { min-height: 26cqi; resize: vertical; }
.pgf-send { align-self: stretch; text-align: center; font-size: clamp(16px, 4.4cqi, 22px); }

/* table of contents (inside the cover) */
.pg-toc { background-color: var(--page); background-image: var(--halftone); background-size: 14px 14px; }
.toc-label { align-self: flex-start; font-family: 'Nunito', sans-serif; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12em; font-size: clamp(10px, 2.4cqi, 13px); color: var(--coral); margin-top: -1.6cqi; }
.toc-sub { font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: clamp(10px, 2.5cqi, 13px); letter-spacing: 0.08em; opacity: 0.8; margin-top: -1.8cqi; }
.toc-vol span { font-family: 'Yuji Boku', serif; font-weight: 400; font-size: 0.8em; color: var(--coral); margin-left: 4px; }
.toc-vol { font-family: 'Bangers', cursive; letter-spacing: 1px; font-size: clamp(16px, 4.6cqi, 24px); line-height: 1.05; }
.toc-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1.2cqi; counter-reset: toc; }
.toc-list button {
  width: 100%; display: flex; align-items: baseline; gap: 1.6cqi; background: none; border: none; color: var(--page-ink);
  font: inherit; font-weight: 800; padding: 0.8cqi 0; cursor: none; text-align: left;
}
.toc-list button:hover .toc-title { color: var(--coral); }
.toc-dots { flex: 1; border-bottom: 2px dotted var(--page-ink); opacity: 0.5; translate: 0 -4px; }
.toc-num { font-family: 'Bangers', cursive; letter-spacing: 1px; }
.toc-hint { margin-top: auto; font-family: 'Bangers', cursive; letter-spacing: 2px; font-size: clamp(11px, 2.6cqi, 14px); color: var(--coral); }

/* end + art pages */
.pg-end, .pg-art { justify-content: center; align-items: center; text-align: center; overflow: hidden; }
.pge-end { font-family: 'Bangers', cursive; letter-spacing: 0.15em; font-size: clamp(16px, 5cqi, 26px); }
.pge-tsuzuku {
  font-family: 'Dela Gothic One', sans-serif; font-size: 15cqi; line-height: 1.1;
  color: var(--coral); -webkit-text-stroke: 0.5cqi var(--page-ink); paint-order: stroke fill;
}
.pge-sub { font-family: 'Bangers', cursive; letter-spacing: 0.2em; opacity: 0.75; }
.pge-actions { display: flex; flex-direction: column; gap: 2.4cqi; margin-top: 4cqi; align-items: center; }
.pga-sfx { position: relative; font-family: 'Dela Gothic One', sans-serif; font-size: 30cqi; color: var(--coral); -webkit-text-stroke: 0.8cqi var(--page-ink); paint-order: stroke fill; line-height: 1; }
.pga-line { position: relative; font-family: 'Bangers', cursive; letter-spacing: 0.12em; font-size: clamp(15px, 4.4cqi, 24px); background: var(--page); border: 2.5px solid var(--page-ink); padding: 1.4cqi 3cqi; }

/* the cartoon guide stays on screen beside an open book on wide screens */
@media (min-width: 900px) { body.reader-open .character-wrap { z-index: 5050; } } /* over the backdrop, under the book */
@media (max-width: 899px) { body.reader-open .character-wrap { display: none; } }

@media (prefers-reduced-motion: reduce) {
  .leaf { transition: none; }
  .spine, .lib-kicker, .lib-title, .lib-tag, .lib-facts { animation: none; }
}

/* ================= FINAL POLISH: one type system, a calmer stage ================= */

/* ---- the stage behind the shelf ---- */
.lib-lines { opacity: 0.06; }
.lib-glow { /* soft spotlight pooling on the shelf */
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: radial-gradient(ellipse 55% 48% at 50% 70%, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%);
}
[data-theme="dark"] .lib-glow { background: radial-gradient(ellipse 55% 48% at 50% 70%, rgba(255,240,210,0.08), transparent 70%); }
.lib-floor { /* a screentone floor for the bookcase to stand on */
  position: absolute; left: 22px; right: 22px; bottom: 22px; height: 15%; z-index: -1; pointer-events: none;
  background-image: radial-gradient(circle, var(--ink) 1.2px, transparent 1.3px);
  background-size: 9px 9px; opacity: 0.16;
  -webkit-mask-image: linear-gradient(transparent, #000 70%); mask-image: linear-gradient(transparent, #000 70%);
  border-top: 2px solid rgba(17,17,17,0.18);
}
.lib-kanji { /* faint brush-kanji watermarks: 本棚 bookshelf, 物語 story */
  position: absolute; top: 50%; translate: 0 -40%; z-index: -1; pointer-events: none;
  writing-mode: vertical-rl; font-family: 'Yuji Boku', serif; font-size: clamp(90px, 15vh, 170px);
  line-height: 1; color: var(--ink); opacity: 0.07; letter-spacing: 0.1em;
}
.lib-kanji.left { left: 4.5vw; }
.lib-kanji.right { right: 4.5vw; }
@media (max-width: 1100px) { .lib-kanji { display: none; } }

/* ---- the intro: set like a book's title page ---- */
.lib-kicker {
  background: none; color: var(--ink); padding: 0; rotate: none;
  font-family: 'Oswald', sans-serif; font-weight: 500; font-size: 14px; letter-spacing: 0.42em; text-transform: uppercase;
  display: inline-flex; align-items: center; gap: 14px;
}
.lib-kicker::before, .lib-kicker::after { content: ""; width: 46px; height: 2px; background: currentColor; opacity: 0.7; }
.lib-title {
  font-family: 'Reggae One', sans-serif; font-size: clamp(40px, 5.6vw, 80px); line-height: 1; letter-spacing: 0.04em;
  margin: 10px 0 8px; -webkit-text-stroke: 0; text-shadow: 4px 4px 0 rgba(17,17,17,0.12);
}
.lib-title span { color: #9a4141; }
[data-theme="dark"] .lib-title span { color: #e07a72; }
.lib-tag {
  background: none; border: none; box-shadow: none; padding: 0; margin: 0 auto 14px; max-width: 980px;
  font-family: 'Kaisei Tokumin', serif; font-weight: 700; font-size: clamp(15px, 1.35vw, 19px); line-height: 1.5;
  color: var(--ink); opacity: 0.85;
}
.lib-facts span {
  background: #f3ecdc; color: #2b2b2b; border: 2px solid #111; box-shadow: 3px 3px 0 #111;
  font-family: 'Oswald', sans-serif; font-weight: 500; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase;
  padding: 5px 12px;
}
.lib-hint { font-family: 'Oswald', sans-serif; font-weight: 600; font-size: 13px; letter-spacing: 0.3em; text-transform: uppercase; color: #9a4141; margin-top: 16px; }

/* ---- inside the books: Reggae One headings, Oswald labels, Nunito body ---- */
.pg { font-size: clamp(12.5px, 3.05cqi, 16px); line-height: 1.6; gap: 3.4cqi; padding: 9cqi 8.5cqi 11cqi; }
.pg-kicker {
  font-family: 'Oswald', sans-serif; font-weight: 600; text-transform: uppercase; letter-spacing: 0.22em;
  font-size: clamp(10.5px, 2.5cqi, 13px); padding: 0.8cqi 2.6cqi; rotate: none;
}
.pg-num { font-family: 'Oswald', sans-serif; font-weight: 500; letter-spacing: 0.2em; }
.pg-panel { padding: 3.4cqi 4cqi; box-shadow: 0.8cqi 0.8cqi 0 var(--page-ink); }
.pg-panel.tilt-l, .pg-panel.tilt-r { rotate: none; }
.pg-panel-num { font-family: 'Reggae One', sans-serif; font-size: clamp(14px, 3.6cqi, 19px); letter-spacing: 0.04em; color: #9a4141; }
[data-theme="dark"] .pg-panel-num, [data-theme="dark"] .pgr-company, [data-theme="dark"] .pgj-stat span { color: #e07a72; }
.pg-sticker { font-family: 'Oswald', sans-serif; font-weight: 500; letter-spacing: 0.06em; font-size: clamp(10.5px, 2.45cqi, 13px); border-radius: 3px; padding: 0.7cqi 2cqi; }
.pg-btn {
  font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
  font-size: clamp(11.5px, 2.7cqi, 14px); padding: 1.6cqi 3.4cqi; box-shadow: 3px 3px 0 #9a4141;
}
.pg-btn:hover { box-shadow: 5px 5px 0 #9a4141; }
.pg-bubble { font-family: 'Kaisei Tokumin', serif; font-weight: 700; }
.pg-bubble.big { font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: clamp(14px, 3.6cqi, 19px); line-height: 1.45; }

/* profile */
.pgp-quote { font-family: 'Kaisei Tokumin', serif; font-weight: 800; font-size: clamp(13px, 3.5cqi, 18px); line-height: 1.4; border-radius: 18px; padding: 3.4cqi; }
.pgp-row dt { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.12em; font-size: clamp(10px, 2.3cqi, 12px); display: flex; align-items: center; }
.pgp-row dd { font-weight: 700; line-height: 1.45; padding: 1.3cqi 2.6cqi; }
.pgp-moves-label { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; font-size: clamp(10.5px, 2.4cqi, 12.5px); color: #9a4141; }

/* experience */
.pgr-stamp { background: #f3ecdc; color: #2b2b2b; rotate: -6deg; }
.pgr-year { font-family: 'Anton', sans-serif; font-size: 5.4cqi; }
.pgr-tag { font-family: 'Oswald', sans-serif; font-weight: 600; color: #9a4141; letter-spacing: 0.16em; }
.pgr-role { font-family: 'Reggae One', sans-serif; font-size: clamp(17px, 4.6cqi, 25px); line-height: 1.15; letter-spacing: 0.02em; }
.pgr-company { font-family: 'Kaisei Tokumin', serif; font-weight: 800; color: #9a4141; font-size: clamp(13px, 3.2cqi, 17px); margin-top: 0.6cqi; }
.pgr-meta { font-family: 'Oswald', sans-serif; font-weight: 500; letter-spacing: 0.06em; opacity: 0.75; }
.pgr-bullets { gap: 2cqi; padding-left: 0; list-style: none; }
.pgr-bullets li { position: relative; padding-left: 4.4cqi; }
.pgr-bullets li::before { content: ""; position: absolute; left: 0; top: 0.62em; width: 2cqi; height: 2cqi; background: #9a4141; transform: rotate(45deg); }

/* skills */
.pg-skills .pg-panel-num { margin-bottom: 2cqi; }

/* projects */
.pgj-title { font-family: 'Reggae One', sans-serif; font-size: clamp(16px, 4.3cqi, 23px); line-height: 1.2; letter-spacing: 0.02em; }
.pgj-status { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.14em; }
.pgj-stat {
  display: flex; flex-direction: column; gap: 0.6cqi; padding: 2.2cqi 3cqi;
  border-left: 1.2cqi solid #9a4141; background: rgba(154,65,65,0.08);
  font-family: 'Reggae One', sans-serif; font-size: clamp(14px, 3.6cqi, 19px); line-height: 1.25; color: var(--page-ink);
}
.pgj-stat span { font-family: 'Oswald', sans-serif; font-weight: 600; font-size: clamp(9.5px, 2.2cqi, 11.5px); letter-spacing: 0.24em; text-transform: uppercase; color: #9a4141; }
.pgj-desc { line-height: 1.6; }
.pgj-arch { border: 1.5px dashed var(--page-ink); background: rgba(0,0,0,0.03); }
.pgj-arch-title { font-family: 'Oswald', sans-serif; font-weight: 600; text-transform: uppercase; letter-spacing: 0.2em; font-size: clamp(9.5px, 2.2cqi, 11.5px); color: #9a4141; }

/* contact + form */
.pgc-label { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; font-size: clamp(10.5px, 2.4cqi, 12.5px); display: flex; align-items: center; }
.pgc-base { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.2em; color: #9a4141; font-size: clamp(12px, 2.8cqi, 14px); }
.pgf-input { font-family: 'Nunito', sans-serif; }

/* contents + end pages */
.toc-vol { font-family: 'Reggae One', sans-serif; letter-spacing: 0.04em; }
.toc-list button { font-family: 'Nunito', sans-serif; font-size: clamp(12.5px, 2.9cqi, 15px); }
.toc-num { font-family: 'Anton', sans-serif; }
.toc-hint { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.18em; color: #9a4141; }
.pge-end { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.3em; }
.pge-sub { font-family: 'Kaisei Tokumin', serif; font-weight: 700; letter-spacing: 0.16em; }
.pge-tsuzuku { font-family: 'Yuji Boku', serif; color: #9a4141; -webkit-text-stroke: 0; }
.pga-line { font-family: 'Kaisei Tokumin', serif; font-weight: 800; }

/* reader chrome matches the shelf */
.reader-vol { font-family: 'Reggae One', sans-serif; font-size: 16px; letter-spacing: 0.04em; }
.reader-vol em { font-family: 'Oswald', sans-serif; font-weight: 600; background: #9a4141; }
.reader-close, .reader-nav button { font-family: 'Oswald', sans-serif; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; font-size: 14px; box-shadow: 4px 4px 0 #9a4141; }
.reader-label { font-family: 'Oswald', sans-serif; font-weight: 500; letter-spacing: 0.2em; font-size: 13px; }

/* project pages carry the most content: slightly tighter so a case file fits on its page */
.pg.pg-project { font-size: clamp(11.5px, 2.75cqi, 14.5px); line-height: 1.5; gap: 2.4cqi; padding-top: 8cqi; padding-bottom: 9.5cqi; }
.pg-project .pgj-arch { padding: 1.6cqi 2.4cqi; }
.pg-project .pgj-arch pre { font-size: clamp(9px, 1.95cqi, 11px); line-height: 1.45; }
.pg-project .pgj-stat { padding: 1.6cqi 2.6cqi; }
.lib-tag { font-size: clamp(14px, 1.15vw, 17px); }
`;
