// Motion layer: scroll-driven storytelling on top of the comic theme.
// Scroll-linked values arrive as CSS variables set by useScrollFx in portfolio.jsx:
//   --scroll-p (page), --hp (hero exit), --bp (caption band), --tp (timeline), --pp (projects pin).
export const MOTION_STYLES = `
/* Off-screen slide-in panels must not widen the page (clip keeps position: sticky working) */
html, body { overflow-x: clip; }

/* ---------- READING PROGRESS (under the navbar) ---------- */
.page-progress {
  position: absolute; left: 0; right: 0; bottom: -8px; height: 8px;
  pointer-events: none; overflow: hidden;
}
.page-progress-fill {
  height: 100%; width: 100%;
  transform-origin: left center; transform: scaleX(var(--scroll-p, 0));
  background: var(--coral);
  background-image: repeating-linear-gradient(-45deg, rgba(26,26,46,0.22) 0 6px, transparent 6px 12px);
  border-bottom: 2.5px solid var(--ink); border-right: 2.5px solid var(--ink);
}

/* ---------- CHAPTER HUD (bottom-left) ---------- */
.chapter-hud {
  position: fixed; left: 24px; bottom: 24px; z-index: 950;
  display: flex; align-items: stretch; pointer-events: none;
  font-family: 'Bangers', cursive; perspective: 400px;
  transition: opacity 0.4s ease, translate 0.5s var(--cb-pop);
}
.chapter-hud.is-hidden { opacity: 0; translate: -24px 0; }
.chapter-hud-num {
  background: var(--ink); color: var(--cream);
  border: 2.5px solid var(--ink);
  padding: 6px 10px; font-size: 14px; letter-spacing: 1.5px;
  display: flex; align-items: center;
}
.chapter-hud-title {
  background: var(--yellow); color: #1a1a2e;
  border: 2.5px solid var(--ink); border-left: none;
  box-shadow: 4px 4px 0 var(--ink);
  padding: 6px 14px; font-size: 18px; letter-spacing: 1.5px;
  transform-origin: top center;
  animation: hud-flip 0.55s var(--cb-pop);
}
[data-theme="dark"] .chapter-hud-title { color: #fff; }
@keyframes hud-flip {
  from { transform: rotateX(-90deg); opacity: 0; }
  to { transform: none; opacity: 1; }
}
@media (max-width: 700px) { .chapter-hud { display: none; } }

/* ---------- SPLIT LETTERS ---------- */
.split-word { display: inline-block; white-space: nowrap; }
.split-char { display: inline-block; }
.split-inner { display: inline-block; transition: transform 0.25s var(--cb-pop), color 0.2s; }
@keyframes letter-drop {
  0%   { opacity: 0; transform: translateY(-0.7em) rotate(-14deg) scale(1.4); }
  60%  { opacity: 1; transform: translateY(0.06em) rotate(3deg) scale(0.95); }
  100% { opacity: 1; transform: none; }
}
.hero-title .split-char {
  animation: letter-drop 0.7s var(--cb-pop) backwards;
  animation-delay: calc(1.45s + var(--i) * 60ms);
}
.hero-title .split-inner:hover {
  transform: translateY(-0.12em) rotate(-8deg) scale(1.12);
  color: var(--yellow);
}

/* Section titles: letters drop in once the title is on screen */
.section-title.visible { animation: none; }
.section-title.visible .split-char {
  animation: letter-drop 0.6s var(--cb-pop) backwards;
  animation-delay: calc(0.15s + var(--i) * 35ms);
}
.section-title::after {
  transform: skewX(-15deg) scaleX(0); transform-origin: left center;
  transition: transform 0.6s var(--cb-pop) 0.45s;
}
.section-title.visible::after { transform: skewX(-15deg) scaleX(1); }
.section-title[data-chapter] { margin-top: 30px; }
.section-title[data-chapter]::before {
  content: attr(data-chapter);
  position: absolute; left: 0; top: -30px;
  font-size: 14px; letter-spacing: 2px; line-height: 1;
  background: var(--ink); color: var(--cream);
  padding: 5px 10px; white-space: nowrap;
  rotate: -3deg; opacity: 0; translate: -12px 0;
  transition: opacity 0.4s ease 0.1s, translate 0.5s var(--cb-pop) 0.1s;
}
.section-title.visible[data-chapter]::before { opacity: 1; translate: 0 0; }
#contact .section-title[data-chapter]::before { background: var(--coral); color: #1a1a2e; }

/* ---------- HERO: cover peels away on scroll ---------- */
.scroll-cue {
  position: absolute; bottom: 26px; left: 50%; translate: -50% 0;
  z-index: 10; pointer-events: none;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  font-family: 'Bangers', cursive; font-size: 16px; letter-spacing: 3px;
  color: var(--ink);
  animation: cue-in 0.6s ease 2.6s backwards;
}
.scroll-cue-arrow {
  display: block; font-size: 22px;
  animation: bob 1.4s ease-in-out infinite;
}
@keyframes cue-in { from { opacity: 0; translate: -50% 12px; } }
@media (prefers-reduced-motion: no-preference) {
  .hero-content {
    translate: calc(var(--hp, 0) * -70px) calc(var(--hp, 0) * -110px);
    opacity: calc(1 - var(--hp, 0) * 1.3);
  }
  .hero-portrait {
    translate: 0 calc(var(--hp, 0) * 170px);
    rotate: calc(var(--hp, 0) * 12deg);
    scale: calc(1 - var(--hp, 0) * 0.22);
  }
  .hero-symbols { translate: 0 calc(var(--hp, 0) * -220px); }
  .scroll-cue { opacity: calc(1 - var(--hp, 0) * 5); }
}
@media (max-width: 1100px) {
  #hero { padding: 120px 6% 90px; }
  .hero-portrait {
    position: relative; left: auto; top: auto;
    margin: 36px auto 0;
    width: min(320px, 78vw); height: min(320px, 78vw);
  }
  .hero-actions { flex-wrap: wrap; }
}

/* ---------- CAPTION BANDS between chapters ---------- */
.caption-band {
  position: relative; overflow: hidden;
  background: #1a1a2e;
  border-top: 3px solid var(--ink); border-bottom: 3px solid var(--ink);
  padding: 22px 0;
}
[data-theme="dark"] .caption-band { background: #05070b; border-color: var(--yellow); }
.caption-band::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(circle, rgba(255,255,255,0.09) 1.2px, transparent 0);
  background-size: 12px 12px;
}
.caption-marquee {
  display: flex; white-space: nowrap; width: max-content;
  font-family: 'Bangers', cursive; line-height: 1.02;
  font-size: clamp(46px, 8vw, 112px); letter-spacing: 4px;
  color: transparent; -webkit-text-stroke: 2px var(--yellow);
  will-change: translate;
  translate: calc(var(--bp, 0.5) * -28%) 0;
}
.caption-marquee.rev {
  -webkit-text-stroke-color: var(--coral);
  translate: calc(-36% + var(--bp, 0.5) * 28%) 0;
}
.caption-marquee span { padding-right: 0.5em; }
.caption-box {
  position: absolute; left: 50%; top: 50%; z-index: 2;
  translate: -50% -50%; rotate: -2deg;
  background: #ffd60a; color: #1a1a2e;
  border: 3px solid #1a1a2e; box-shadow: 6px 6px 0 #ff6b6b;
  font-family: 'Bangers', cursive; letter-spacing: 2px;
  font-size: clamp(20px, 3vw, 34px);
  padding: 10px 28px; white-space: nowrap;
}
@media (max-width: 640px) {
  .caption-box { white-space: normal; width: max-content; max-width: 86vw; text-align: center; }
}

/* ---------- PANEL REVEALS (comic panels being inked in) ---------- */
/* see .reveal rules in STYLES; these tune specific pieces */
.caption-box.reveal { transform: scale(0.6) rotate(-8deg); }
.caption-box.reveal.visible { transform: none; animation: none; }

/* ---------- EXPERIENCE TIMELINE ---------- */
.timeline { position: relative; max-width: 1120px; margin: 0 auto; --tp: 0; }
.timeline-spine {
  position: absolute; top: 10px; bottom: 10px; left: 50%; width: 10px;
  translate: -50% 0; border: 2.5px solid var(--ink); border-radius: 6px;
  background: rgba(128,128,128,0.14); overflow: hidden;
}
.timeline-spine-fill {
  position: absolute; inset: 0;
  background: repeating-linear-gradient(-45deg, var(--coral) 0 8px, var(--yellow) 8px 16px);
  transform-origin: top center; transform: scaleY(var(--tp));
}
.timeline-item {
  position: relative;
  display: grid; grid-template-columns: 1fr 104px 1fr; align-items: start;
  margin-bottom: 40px;
}
.timeline-item:last-child { margin-bottom: 0; }
.timeline-item .timeline-card { grid-row: 1; }
.timeline-item.left .timeline-card { grid-column: 1; }
.timeline-item.right .timeline-card { grid-column: 3; }
.timeline-node {
  grid-column: 2; grid-row: 1; justify-self: center; margin-top: 16px; z-index: 2;
  width: 76px; height: 76px; border-radius: 50%;
  background: var(--yellow); color: #1a1a2e;
  border: 3px solid var(--ink); box-shadow: 4px 4px 0 var(--ink);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-family: 'Bangers', cursive; line-height: 1;
}
[data-theme="dark"] .timeline-node { color: #fff; }
.timeline-node-year { font-size: 22px; letter-spacing: 1px; }
.timeline-node-tag { font-size: 11px; letter-spacing: 1px; opacity: 0.8; }
.timeline-node.reveal {
  opacity: 0; transform: scale(0) rotate(-60deg);
  transition: transform 0.6s var(--cb-pop), opacity 0.3s ease;
}
.timeline-node.reveal.visible { opacity: 1; transform: none; animation: none; }
.timeline-card { transition: transform 0.8s var(--cb-pop), box-shadow 0.25s, opacity 0.5s ease; }
.timeline-card.visible:hover { transform: translate(-4px, -4px) rotate(-0.4deg); box-shadow: 10px 10px 0 var(--yellow) !important; }
@media (max-width: 960px) {
  .timeline-item { grid-template-columns: 62px 1fr; margin-bottom: 28px; }
  .timeline-spine { left: 31px; }
  .timeline-item.left .timeline-card, .timeline-item.right .timeline-card { grid-column: 2; }
  .timeline-node { grid-column: 1; width: 54px; height: 54px; margin-top: 12px; }
  .timeline-node-year { font-size: 16px; }
  .timeline-node-tag { display: none; }
  #experience { padding-left: 20px !important; padding-right: 20px !important; }
}

/* ---------- SKILLS: stickers slap on ---------- */
@keyframes sticker-pop {
  0%   { opacity: 0; transform: scale(0.3) rotate(-18deg); }
  70%  { opacity: 1; transform: scale(1.12) rotate(4deg); }
  100% { opacity: 1; transform: none; }
}
.skill-category-panel:not(.visible) .skill-tag { opacity: 0; }
.skill-category-panel.visible .skill-tag {
  animation: sticker-pop 0.45s var(--cb-pop) backwards;
  animation-delay: calc(0.35s + var(--i, 0) * 45ms);
}
.skill-tag:hover { rotate: -4deg; }

/* ---------- PROJECTS: flip cards + pinned horizontal reel ---------- */
.project-card {
  background: none; border: none; padding: 0; box-shadow: none;
  overflow: visible; backdrop-filter: none; perspective: 1600px;
}
.project-card:hover { box-shadow: none; border-color: transparent; }
.project-card-inner {
  display: grid; height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.85s var(--cb-pop);
}
/* flip state lives in data-flipped: React must not rewrite className, or it drops .visible */
.project-card[data-flipped="true"] .project-card-inner { transform: rotateY(180deg); }
.project-face {
  grid-area: 1 / 1;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  background: var(--panel-bg); border: 2.5px solid var(--ink); border-radius: 4px;
  box-shadow: var(--panel-shadow);
  padding: 30px; display: flex; flex-direction: column;
  position: relative; overflow: hidden;
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
}
[data-theme="dark"] .project-face { background: #11151d; }
.project-card:hover .project-face { box-shadow: 12px 12px 0 var(--yellow); border-color: var(--yellow); }
.project-back {
  transform: rotateY(180deg);
  background-image: var(--halftone); background-size: 12px 12px;
}
.project-back .arch-title { font-size: 16px; margin: 0; }
.project-back .project-title { margin: 10px 0 14px; }
.project-back .arch-flow { font-size: 12.5px; flex-grow: 1; margin-bottom: 20px; }
.project-front .project-title { margin: 8px 0 12px; }

#projects.is-pinned { padding: 0; }
.projects-pin {
  position: sticky; top: 0; height: 100vh; overflow: hidden;
  display: flex; flex-direction: column; justify-content: center;
  padding-top: 56px;
}
.projects-head { text-align: center; position: relative; z-index: 1; }
.is-pinned .projects-head .section-subtitle { margin-bottom: 6px; }
.projects-bgword {
  position: absolute; top: 54%; left: 0; z-index: 0; pointer-events: none;
  translate: calc(var(--pp, 0) * -38vw) -50%;
  font-family: 'Bangers', cursive; font-size: 24vw; line-height: 1;
  white-space: nowrap; color: transparent;
  -webkit-text-stroke: 2px rgba(128,128,128,0.16);
}
.projects-counter {
  display: inline-flex; align-items: center; gap: 12px;
  font-family: 'Bangers', cursive; font-size: 18px; letter-spacing: 2px; color: var(--ink);
}
.projects-counter-num {
  background: var(--yellow); color: #1a1a2e;
  border: 2px solid var(--ink); box-shadow: 2px 2px 0 var(--ink);
  padding: 0 8px; min-width: 2.2em; text-align: center;
}
[data-theme="dark"] .projects-counter-num { color: #fff; }
.projects-hint { color: var(--coral); animation: nudge 1.2s ease-in-out infinite; }
@keyframes nudge { 50% { translate: 7px 0; } }
.projects-track {
  position: relative; z-index: 1;
  display: flex; align-items: stretch; gap: 48px;
  width: max-content; padding: 28px 10vw 34px;
  will-change: transform;
}
.projects-track .project-card { width: 440px; flex: none; }
.projects-track .project-card:nth-child(odd) { rotate: -1.2deg; }
.projects-track .project-card:nth-child(even) { rotate: 1deg; }
.projects-rail {
  position: relative; z-index: 1; margin: 0 auto;
  width: min(520px, 50vw); height: 10px;
  border: 2.5px solid var(--ink); border-radius: 6px; overflow: hidden;
  background: rgba(128,128,128,0.12);
}
.projects-rail-fill {
  height: 100%; background: var(--coral);
  transform-origin: left center; transform: scaleX(var(--pp, 0));
}

/* The cartoon guide is sized for desktop; keep it from covering content on phones */
@media (max-width: 640px) {
  .character-wrap { scale: 0.55; transform-origin: bottom right; right: 6px; }
}
/* Six links + the theme toggle don't fit on a phone: make them a swipeable strip */
@media (max-width: 760px) {
  .navbar { padding: 0 8px; }
  .navbar-logo { display: none; }
  .navbar-links {
    width: 100%; overflow-x: auto; gap: 4px; padding: 6px 2px;
    scrollbar-width: none; -webkit-overflow-scrolling: touch;
  }
  .navbar-links::-webkit-scrollbar { display: none; }
  .nav-link { flex: none; font-size: 15px; padding: 4px 9px; }
  .theme-toggle { flex: none; width: 36px; height: 36px; margin-left: 4px; }
}

/* ---------- REDUCED MOTION ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
    transition-duration: 0.01ms !important; transition-delay: 0s !important;
  }
  html { scroll-behavior: auto; }
  .reveal.visible, .reveal-left.visible, .reveal-right.visible { animation: none !important; }
  .caption-marquee, .caption-marquee.rev { translate: -10% 0; }
}
`;
