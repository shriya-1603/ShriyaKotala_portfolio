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

/* ---------- REDUCED MOTION ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    animation-delay: 0s !important;
    transition-duration: 0.01ms !important; transition-delay: 0s !important;
  }
  html { scroll-behavior: auto; }
}
`;
