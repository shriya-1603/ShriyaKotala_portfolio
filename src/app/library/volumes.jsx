"use client";
// The five manga volumes on the shelf: spine/cover design plus the pages inside.
// Each volume's pages() returns [{ title, node }]; the first page is always the
// dramatic chapter intro (splash).
import { experiences, projects, skillCategories, badges, contacts } from "./data";

/* ---------- shared page pieces ---------- */

/**
 * Romanized titles with long vowels (SHUGYŌ, SŌZŌ). The display fonts have no
 * precomposed Ō, so the macron is drawn as a bar over a plain O. Screen
 * readers still get the real spelling.
 */
export function Romaji({ text }) {
  if (!/[ĀĒĪŌŪ]/i.test(text)) return text;
  const plain = { Ā: "A", Ē: "E", Ī: "I", Ō: "O", Ū: "U", ā: "a", ē: "e", ī: "i", ō: "o", ū: "u" };
  return (
    <span aria-label={text}>
      {[...text].map((ch, i) => plain[ch]
        ? <span key={i} className="macron" aria-hidden="true">{plain[ch]}</span>
        : <span key={i} aria-hidden="true">{ch}</span>)}
    </span>
  );
}

export function SplashPage({ splash }) {
  return (
    <div className="pg pg-splash">
      <div className="pgs-lines" aria-hidden="true" />
      <div className="pgs-body">
        <div className="pgs-jp">{splash.jp}</div>
        <div className="pgs-ch">{splash.chapter}</div>
        <div className="pgs-title">{splash.title}</div>
        <div className="pgs-caption">{splash.caption}</div>
      </div>
      <div className="pgs-sfx" aria-hidden="true">{splash.sfx}</div>
    </div>
  );
}

function Page({ children, className = "", kicker }) {
  return (
    <div className={`pg ${className}`}>
      {kicker && <div className="pg-kicker">{kicker}</div>}
      {children}
    </div>
  );
}

function EndPage({ vol, next, onNext, onClose }) {
  return (
    <div className="pg pg-end">
      <div className="pge-end">— END OF VOL.{vol} —</div>
      <div className="pge-tsuzuku">つづく</div>
      <div className="pge-sub">TO BE CONTINUED…</div>
      <div className="pge-actions">
        {next && (
          <button className="pg-btn pg-btn-ink" onClick={(e) => { e.stopPropagation(); onNext(); }}>
            NEXT: VOL.{next.vol} <Romaji text={next.title} /> ({next.label}) →
          </button>
        )}
        <button className="pg-btn" onClick={(e) => { e.stopPropagation(); onClose(); }}>
          ↩ BACK TO THE SHELF
        </button>
      </div>
    </div>
  );
}

/* A decorative page used to keep the end page on the right-hand side of a spread. */
function ArtPage({ sfx, line }) {
  return (
    <div className="pg pg-art">
      <div className="pgs-lines" aria-hidden="true" />
      <div className="pga-sfx">{sfx}</div>
      <div className="pga-line">{line}</div>
    </div>
  );
}

/* ---------- Vol.01: everything about Shriya ---------- */

function ProfilePage() {
  const stats = [
    ["NAME", "Shriya Kotala"],
    ["CLASS", "AI/ML & Software Engineer"],
    ["BASE", "Atlanta, Georgia"],
    ["TRAINING", "MS Computer Science, Georgia State (3.99) · B.Tech CS (AI & ML), KMIT (3.7)"],
    ["GUILD HISTORY", "Graduate Research Assistant @ GSU · Former Associate SWE @ Micron"],
    ["QUEST", "AI/ML Engineer, AI Engineer & SWE roles"],
  ];
  return (
    <Page className="pg-profile" kicker="Character profile">
      <div className="pgp-top">
        <div className="pgp-photo">
          <img src="/headshot.jpg" alt="Shriya Kotala" />
          <span className="pgp-kana" aria-hidden="true">シュリヤ</span>
        </div>
        <div className="pgp-quote">
          “I turn messy, real-world problems into AI that people can actually use.”
        </div>
      </div>
      <dl className="pgp-stats">
        {stats.map(([k, v]) => (
          <div key={k} className="pgp-row"><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="pgp-moves">
        <span className="pgp-moves-label">SPECIAL MOVES</span>
        {["LLMs", "RAG", "Computer Vision", "Agentic AI", "Backend APIs"].map((m) => (
          <span key={m} className="pg-sticker">{m}</span>
        ))}
      </div>
    </Page>
  );
}

function PanelsPage({ panels, kicker }) {
  return (
    <Page className="pg-panels" kicker={kicker}>
      {panels.map((p, i) => (
        <div key={p.title} className={`pg-panel${i % 2 ? " tilt-r" : " tilt-l"}`}>
          <div className="pg-panel-num">{p.title}</div>
          <p>{p.text}</p>
        </div>
      ))}
    </Page>
  );
}

function CredentialsPage() {
  return (
    <Page className="pg-panels" kicker="Power-ups collected">
      <div className="pg-panel tilt-l">
        <div className="pg-panel-num">[03] THE BUILDER</div>
        <p>
          From agentic LLM pipelines and medical imaging systems to containerized CV platforms and
          full-stack applications, I build systems that ship. A natural problem-solver who thrives when
          cutting-edge research meets real-world engineering constraints.
        </p>
      </div>
      <div className="pg-badges">
        {badges.map((b) => (
          <span key={b.t} className="pg-badge" style={{ background: b.bg }}>{b.t}</span>
        ))}
      </div>
      <div className="pg-bubble">Right now: researching how AI understands driver takeovers at Georgia State’s HESTIA Lab.</div>
    </Page>
  );
}

/* ---------- Vol.02: experience ---------- */

function RolePage({ exp, idx, total }) {
  const year = exp.period.split(" ")[1];
  const now = exp.period.includes("Present");
  return (
    <Page className="pg-role" kicker={`Episode ${String(total - idx).padStart(2, "0")}`}>
      <div className="pgr-head">
        <div className="pgr-stamp">
          <span className="pgr-year">{year}</span>
          <span className="pgr-tag">{now ? "NOW" : "ARC"}</span>
        </div>
        <div>
          <h3 className="pgr-role">{exp.role}</h3>
          <div className="pgr-company">{exp.company}</div>
          <div className="pgr-meta">{exp.period} · {exp.location}</div>
        </div>
      </div>
      <ul className="pgr-bullets">
        {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
    </Page>
  );
}

/* ---------- Vol.03: skills ---------- */

function SkillsPage({ cats, kicker }) {
  return (
    <Page className="pg-skills" kicker={kicker}>
      {cats.map((c) => (
        <div key={c.title} className="pg-panel">
          <div className="pg-panel-num">{c.emoji} {c.title}</div>
          <div className="pgk-tags">
            {c.tags.map((t, i) => (
              <span key={t} className="pg-sticker" style={{ "--i": i }}>{t}</span>
            ))}
          </div>
        </div>
      ))}
    </Page>
  );
}

/* ---------- Vol.04: projects ---------- */

function ProjectPage({ p }) {
  return (
    <Page className="pg-project" kicker={`Case file #${p.id}`}>
      <div className="pgj-top">
        <h3 className="pgj-title">{p.title}</h3>
        <span className="pgj-status" style={{ background: p.statusColor }}>{p.status}</span>
      </div>
      <div className="pgj-stat"><span>Key result</span>{p.metric}</div>
      <p className="pgj-desc">{p.description}</p>
      <div className="pgj-tags">{p.tags.map((t) => <span key={t} className="pg-sticker">{t}</span>)}</div>
      {p.architecture && (
        <div className="pgj-arch">
          <div className="pgj-arch-title">System architecture</div>
          <pre>{p.architecture}</pre>
        </div>
      )}
      <div className="pgj-links">
        <a className="pg-btn pg-btn-ink" href={p.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>View on GitHub →</a>
        {p.demo && <a className="pg-btn" href={p.demo} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Live demo →</a>}
      </div>
    </Page>
  );
}

/* ---------- Vol.05: contact ---------- */

function ContactPage() {
  return (
    <Page className="pg-contact" kicker="How to reach me">
      <div className="pg-bubble big">Currently seeking AI/ML Engineer, AI Engineer, and SWE opportunities!</div>
      <ul className="pgc-list">
        {contacts.map((c) => (
          <li key={c.label}>
            <span className="pgc-label">{c.label}</span>
            <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" onClick={(e) => e.stopPropagation()}>{c.value}</a>
          </li>
        ))}
      </ul>
      <div className="pgc-base">📍 ATLANTA, GEORGIA</div>
    </Page>
  );
}

function FormPage({ formData, setFormData, handleSend }) {
  const stop = (e) => e.stopPropagation();
  return (
    <Page className="pg-form" kicker="Send a message">
      <div className="pgf-fields" onPointerDown={stop}>
        <input className="pgf-input" placeholder="YOUR NAME" value={formData.name}
          onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))} />
        <input className="pgf-input" placeholder="YOUR EMAIL" value={formData.email}
          onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))} />
        <textarea className="pgf-input pgf-area" placeholder="TRANSMIT MESSAGE..." value={formData.msg}
          onChange={(e) => setFormData((f) => ({ ...f, msg: e.target.value }))} />
        <button className="pg-btn pg-btn-ink pgf-send" onClick={(e) => { stop(e); handleSend(); }}>SEND IT →</button>
      </div>
    </Page>
  );
}

/* ---------- the volumes ---------- */

export const VOLUMES = [
  {
    id: "about", vol: "01", title: "HAJIMARI", jp: "始まり", subtitle: "WHERE IT ALL BEGAN", label: "About Me",
    bg: "#9a4141", h: 0.96, w: 102, fg: "#f3ecdc", accent: "#f3ecdc",
    coverArt: { photo: true, kanji: "始" }, expression: "thinking",
    splash: { jp: "第1章", chapter: "CHAPTER 01", title: "MISSION PROFILE", caption: "OUR STORY BEGINS…", sfx: "ドン!" },
    pages: () => [
      { title: "Character profile", node: <ProfilePage /> },
      { title: "The engineer", node: (
        <PanelsPage kicker="Origin story" panels={[
          { title: "[01] THE ENGINEER", text: "AI/ML engineer with experience building production-ready ML systems, evaluation pipelines, and scalable software solutions. I work at the intersection of Artificial Intelligence and Software Engineering, bridging research-grade models with robust, production-ready applications. MS Computer Science at Georgia State University (3.99 GPA)." },
          { title: "[02] PRODUCTION-READY", text: "As an Associate Software Engineer at Micron Technology, I engineered core backend REST APIs using ASP.NET Web API and C#, and integrated high-throughput Snowflake analytics pipelines. I specialize in end-to-end systems that are not just technically advanced, but genuinely reliable, maintainable, and scalable in real-world settings." },
        ]} />
      ) },
      { title: "Power-ups collected", node: <CredentialsPage /> },
    ],
  },
  {
    id: "experience", vol: "02", title: "SHUGYŌ", jp: "修行", subtitle: "THE PATH TO MASTERY", label: "Experience",
    bg: "#374b68", h: 0.9, w: 104, fg: "#f3ecdc", accent: "#f3ecdc",
    coverArt: { kanji: "修行" }, expression: "thinking",
    splash: { jp: "第2章", chapter: "CHAPTER 02", title: "SERVICE RECORD", caption: "MEANWHILE, ON THE JOB…", sfx: "ゴゴゴ" },
    pages: () => experiences.map((exp, i) => ({
      title: exp.company.split(",")[0], node: <RolePage exp={exp} idx={i} total={experiences.length} />,
    })),
  },
  {
    id: "skills", vol: "03", title: "KAKUSEI", jp: "覚醒", subtitle: "THE AWAKENING", label: "Skills",
    bg: "#ad8b4f", h: 0.87, w: 94, fg: "#f3ecdc", accent: "#f3ecdc",
    coverArt: { kanji: "覚醒" }, expression: "serious",
    splash: { jp: "第3章", chapter: "CHAPTER 03", title: "POWER LEVELS", caption: "AFTER YEARS OF TRAINING…", sfx: "ドドド" },
    pages: () => [
      { title: "AI / ML & Backend", node: <SkillsPage kicker="TECHNIQUE SCROLL I" cats={skillCategories.slice(0, 2)} /> },
      { title: "Data & Cloud", node: <SkillsPage kicker="TECHNIQUE SCROLL II" cats={skillCategories.slice(2, 4)} /> },
      { title: "Fundamentals", node: <SkillsPage kicker="TECHNIQUE SCROLL III" cats={skillCategories.slice(4)} /> },
    ],
  },
  {
    id: "projects", vol: "04", title: "SŌZŌ", jp: "創造", subtitle: "THE ART OF CREATION", label: "Projects",
    bg: "#4a6352", h: 1, w: 108, fg: "#f3ecdc", accent: "#f3ecdc",
    coverArt: { kanji: "創造" }, expression: "excited",
    splash: { jp: "第4章", chapter: "CHAPTER 04", title: "CASE FILES", caption: "AND THEN SHE STARTED BUILDING…", sfx: "バン!" },
    pages: () => projects.map((p) => ({ title: p.title.split(":")[0], node: <ProjectPage p={p} /> })),
  },
  {
    id: "contact", vol: "05", title: "NAKAMA", jp: "仲間", subtitle: "WHEN OUR PATHS CROSS", label: "Contact",
    bg: "#725169", h: 0.88, w: 96, fg: "#f3ecdc", accent: "#f3ecdc",
    coverArt: { kanji: "仲間" }, expression: "bye",
    splash: { jp: "第5章", chapter: "CHAPTER 05", title: "LET'S CONNECT", caption: "TO BE CONTINUED… WITH YOU?", sfx: "ドキッ" },
    pages: (ctx) => [
      { title: "How to summon me", node: <ContactPage /> },
      { title: "Transmit a message", node: <FormPage {...ctx} /> },
    ],
  },
];

/* Vol.06 sits on the shelf as a dashed "coming soon" placeholder; it can't be opened. */
export const TEASER = {
  id: "mirai", vol: "06", title: "MIRAI", jp: "未来", subtitle: "THE UNWRITTEN FUTURE", label: "Coming Soon",
  h: 0.86, w: 92,
};

/**
 * Full page list for a volume: splash, its pages, then the end page.
 * In a two-page spread the end page must land on a right-hand page, so an
 * art page is slipped in when the count would put it on the left.
 */
export function buildPages(volume, ctx, { spread }) {
  const idx = VOLUMES.findIndex((v) => v.id === volume.id);
  const next = VOLUMES[idx + 1];
  const body = [
    { title: volume.splash.title, node: <SplashPage splash={volume.splash} /> },
    ...volume.pages(ctx),
  ];
  // Right-hand pages are the even indexes (0 = splash, opposite the contents page),
  // so the end page (index body.length) needs body.length to be even.
  if (spread && body.length % 2 === 1) {
    body.push({ title: "Interlude", node: <ArtPage sfx="★" line="THANKS FOR READING THIS FAR!" /> });
  }
  body.push({
    title: "To be continued",
    node: <EndPage vol={volume.vol} next={next} onNext={() => ctx.openVolume(next.id)} onClose={ctx.onClose} />,
  });
  return body;
}
