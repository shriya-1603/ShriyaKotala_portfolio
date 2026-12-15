// Site-wide layout fixes and motion preferences shared by the library.
export const MOTION_STYLES = `
/* Nothing may widen the page sideways (clip, unlike hidden, keeps position: sticky working) */
html, body { overflow-x: clip; }

/* The cartoon guide: 15% smaller everywhere, and smaller still on phones */
.character-wrap { scale: 0.85; transform-origin: bottom right; }
@media (max-width: 640px) {
  .character-wrap { scale: 0.47; transform-origin: bottom right; right: 6px; }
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

/* ---------- CHARACTER MOMENTS (body[data-charfx] / [data-charpop], set briefly by TrackedCharacter) ---------- */

/* Landing: she bends forward in a bow (arms down, no wave), twice */
body[data-charfx="bow"] .character-svg {
  transform-origin: 50% 78%;
  animation: char-bow 2.7s ease-in-out 2 both;
}
@keyframes char-bow {
  0%, 100% { transform: none; }
  18% { transform: none; }
  38%, 62% { transform: perspective(520px) rotateX(-34deg) translateY(10px) scaleY(0.94); }
  82% { transform: perspective(520px) rotateX(4deg); }
}

/* Skills: thunder strikes down on her, small cracks spark across the screen */
.thunder-layer { position: fixed; inset: 0; z-index: 5040; pointer-events: none; overflow: hidden; }
.thunder-strike {
  position: absolute; right: 70px; bottom: 150px; width: 170px; height: 72vh;
  fill: none; stroke: #fffbe6; stroke-width: 6; stroke-linejoin: round; stroke-linecap: round;
  filter: drop-shadow(0 0 6px #ffe066) drop-shadow(0 0 18px #8fd0ff);
  animation: bolt-strike 0.55s ease-out both;
}
.thunder-strike .thin { stroke-width: 2.5; opacity: 0.8; }
.thunder-flash {
  position: absolute; inset: 0;
  background: radial-gradient(circle at 88% 78%, rgba(255,252,225,0.55), rgba(255,252,225,0) 42%);
  animation: bolt-flash 0.55s ease-out both;
}
.thunder-crack {
  position: absolute; transform-origin: 50% 0;
  fill: none; stroke: #fff6c2; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round;
  filter: drop-shadow(0 0 4px #ffd84a) drop-shadow(0 0 10px #8fd0ff);
  animation: bolt-crack 0.45s steps(1, end) both, bolt-fade 0.45s ease-out both;
}
@keyframes bolt-strike { 0% { opacity: 0; } 8% { opacity: 1; } 22% { opacity: 0.25; } 32% { opacity: 1; } 100% { opacity: 0; } }
@keyframes bolt-flash { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 0; } }
@keyframes bolt-crack { 0% { scale: 1 0.4; } 30% { scale: 1 1; } }
@keyframes bolt-fade { 0%, 40% { opacity: 1; } 100% { opacity: 0; } }
body[data-charfx="thunder"] .character-svg {
  filter: drop-shadow(0 0 6px #ffe066) drop-shadow(0 0 2px #ffffff);
  animation: zap 0.16s steps(2, end) infinite;
}
@keyframes zap { 50% { translate: 1.5px -1px; } }

/* Projects: anime pop-ins at the four corners, then home to hop */
body[data-charpop="tl"] .character-wrap { --tilt: -12deg; translate: calc(-100vw + 270px) calc(-100vh + 490px); }
body[data-charpop="tr"] .character-wrap { --tilt: 12deg; translate: -10px calc(-100vh + 490px); }
body[data-charpop="bl"] .character-wrap { --tilt: -8deg; translate: calc(-100vw + 270px) 0; }
body[data-charpop="br"] .character-wrap { --tilt: 8deg; translate: -10px 0; }
body[data-charpop] .character-wrap { animation: char-pop-a 1.15s cubic-bezier(0.34, 1.56, 0.64, 1) both !important; }
body[data-charpop-n="b"] .character-wrap { animation-name: char-pop-b !important; }
body[data-charpop] .character-wrap::before { /* anime speed-line burst behind each pop */
  content: ""; position: absolute; left: 50%; top: 52%; width: 460px; height: 460px; z-index: -1; pointer-events: none;
  translate: -50% -50%; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, rgba(17,17,17,0.75) 0deg 1.4deg, transparent 1.4deg 9deg);
  -webkit-mask-image: radial-gradient(circle, transparent 30%, #000 42%, transparent 70%);
  mask-image: radial-gradient(circle, transparent 30%, #000 42%, transparent 70%);
  animation: pop-burst 0.5s ease-out both;
}
[data-theme="dark"] body[data-charpop] .character-wrap::before { background: repeating-conic-gradient(from 0deg, rgba(255,255,255,0.6) 0deg 1.4deg, transparent 1.4deg 9deg); }
@keyframes pop-burst { from { opacity: 1; scale: 0.4; } to { opacity: 0; scale: 1.25; } }
@keyframes char-pop-a {
  0% { transform: scale(0) rotate(var(--tilt)); }
  20% { transform: scale(1.14) rotate(var(--tilt)); }
  30% { transform: scale(1) rotate(var(--tilt)); }
  48% { transform: translateY(-22px) rotate(var(--tilt)); }
  62% { transform: rotate(var(--tilt)); }
  84% { transform: scale(1) rotate(var(--tilt)); }
  100% { transform: scale(0) rotate(var(--tilt)); }
}
@keyframes char-pop-b {
  0% { transform: scale(0) rotate(var(--tilt)); }
  20% { transform: scale(1.14) rotate(var(--tilt)); }
  30% { transform: scale(1) rotate(var(--tilt)); }
  48% { transform: translateY(-22px) rotate(var(--tilt)); }
  62% { transform: rotate(var(--tilt)); }
  84% { transform: scale(1) rotate(var(--tilt)); }
  100% { transform: scale(0) rotate(var(--tilt)); }
}

body[data-charfx="land"] .character-wrap { animation: char-land 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both !important; }
@keyframes char-land {
  0% { transform: translateY(-90px) scale(0.6); opacity: 0; }
  55% { transform: translateY(6px) scale(1.04, 0.95); opacity: 1; }
  100% { transform: none; }
}

/* ---------- REDUCED MOTION ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
    transition-duration: 0.01ms !important; transition-delay: 0s !important;
  }
  html { scroll-behavior: auto; }
  .thunder-layer { display: none; }
}
`;
