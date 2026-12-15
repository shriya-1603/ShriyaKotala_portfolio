// Manga palette: ink on paper with a red accent, applied over the base comic styles.
export const MANGA_STYLES = `
/* ---------- PALETTE: ink on paper, red accent ---------- */
:root {
  --cream: #f5f1e6;
  --ink: #111111;
  --yellow: #e2ddd0;
  --coral: #d7263d;
  --teal: #5c5c5c;
  --panel-bg: #fbf9f3;
  --text-muted: #3a3a3a;
  --halftone: radial-gradient(circle, rgba(17,17,17,0.10) 1px, transparent 0);
  --panel-shadow: 5px 5px 0 var(--ink);
  --panel-shadow-lg: 8px 8px 0 var(--ink);
  --paper: #fbfaf6;
}
[data-theme="dark"] {
  --cream: #0e0e10;
  --ink: #f0ece2;
  --yellow: #2a2a2e;
  --coral: #ff4d5e;
  --teal: #a8a8a8;
  --panel-bg: #151518;
  --text-muted: #c4c4c4;
  --halftone: radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 0);
}
.btn-primary { background: var(--ink); color: var(--cream); box-shadow: 6px 6px 0 var(--coral); }
[data-theme="dark"] .btn-primary { color: var(--cream); }
.btn-primary:hover { box-shadow: 10px 10px 0 var(--coral); }
.status-badge, .project-arch-btn { color: #fff; }
[data-theme="dark"] .status-badge, [data-theme="dark"] .project-arch-btn { color: #111; }
.custom-cursor { background: var(--coral); }
#skills {
  background-color: var(--yellow);
  background-image: radial-gradient(circle, rgba(17,17,17,0.13) 1.2px, transparent 0);
  background-size: 9px 9px;
}
[data-theme="dark"] #skills { background-image: radial-gradient(circle, rgba(255,255,255,0.08) 1.2px, transparent 0); }
#contact .section-title { color: var(--cream); }

`;
