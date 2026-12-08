import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PatrickHand";

const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

const INK = "#1a1a1a";
const PAPER = "#fbfaf5";
const RED = "#d62828";
const BLUE = "#1d4ed8";
const WOBBLE = "255px 15px 225px 15px / 15px 225px 15px 255px";

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const prog = (frame: number, start: number, len: number) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

// ---------- drawing primitives ----------
const Stroke: React.FC<{ d: string; p: number; w?: number; color?: string }> = ({
  d,
  p,
  w = 3,
  color = INK,
}) => (
  <path
    d={d}
    pathLength={1}
    strokeDasharray={1}
    strokeDashoffset={1 - p}
    stroke={color}
    strokeWidth={w}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    opacity={p > 0 ? 1 : 0}
  />
);

const DOODLES: Record<string, string[]> = {
  arrow: ["M12 80 C20 40 50 20 80 28", "M66 14 L82 28 L64 40"],
  clock: [
    "M50 8 A42 42 0 1 1 49.9 8",
    "M50 50 L50 24",
    "M50 50 L68 58",
    "M50 12 L50 18",
    "M88 50 L82 50",
    "M50 88 L50 82",
    "M12 50 L18 50",
  ],
  chart: [
    "M14 12 L14 86 L90 86",
    "M26 86 L26 60 L38 60 L38 86",
    "M46 86 L46 42 L58 42 L58 86",
    "M66 86 L66 24 L78 24 L78 86",
    "M20 50 L45 30 L58 38 L84 14",
    "M72 14 L84 14 L84 26",
  ],
  bulb: [
    "M50 10 C28 10 20 30 28 46 C33 55 36 60 36 68 L64 68 C64 60 67 55 72 46 C80 30 72 10 50 10 Z",
    "M38 76 L62 76",
    "M42 84 L58 84",
    "M44 60 L44 46 L50 40 L56 46 L56 60",
    "M14 22 L22 28",
    "M86 22 L78 28",
    "M6 50 L16 50",
    "M94 50 L84 50",
  ],
  check: ["M50 8 A42 42 0 1 1 49.9 8", "M30 52 L44 66 L72 34"],
  star: ["M50 8 L61 38 L93 38 L67 57 L77 88 L50 69 L23 88 L33 57 L7 38 L39 38 Z"],
  coin: [
    "M50 8 A42 42 0 1 1 49.9 8",
    "M50 20 A30 30 0 1 1 49.9 20",
    "M58 36 C50 28 38 32 40 42 C42 52 60 50 60 60 C60 70 46 72 40 64",
    "M50 24 L50 76",
  ],
  globe: [
    "M50 8 A42 42 0 1 1 49.9 8",
    "M50 10 C30 28 30 72 50 90 C70 72 70 28 50 10",
    "M10 50 L90 50",
    "M16 30 L84 30",
    "M16 70 L84 70",
  ],
  book: [
    "M10 22 L48 28 L48 84 L10 78 Z",
    "M90 22 L52 28 L52 84 L90 78 Z",
    "M18 40 L40 44",
    "M18 54 L40 58",
    "M82 40 L60 44",
    "M82 54 L60 58",
  ],
};

const Doodle: React.FC<{ name: string; p: number }> = ({ name, p }) => {
  const parts = DOODLES[name] || DOODLES.star;
  const n = parts.length;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: "visible" }}>
      {parts.map((d, i) => (
        <Stroke key={i} d={d} p={clamp01(p * n - i)} w={3.2} color={i % 3 === 2 ? RED : INK} />
      ))}
    </svg>
  );
};

const FIGURE = [
  "M60 14 A18 18 0 1 1 59.9 14",
  "M48 8 Q60 -4 72 8",
  "M53 28 L53 31",
  "M67 28 L67 31",
  "M51 38 Q60 48 69 38",
  "M60 50 L60 122",
  "M60 122 L42 190",
  "M60 122 L78 190",
  "M42 190 L28 190",
  "M78 190 L92 190",
  "M60 70 L88 108",
];

const Figure: React.FC<{ frame: number }> = ({ frame }) => {
  const p = prog(frame, 4, 50);
  const n = FIGURE.length;
  const pointP = prog(frame, 36, 22);
  const wave = Math.sin(frame / 9) * 6;
  return (
    <svg viewBox="0 0 120 200" width="100%" height="100%" style={{ overflow: "visible" }}>
      {FIGURE.map((d, i) => (
        <Stroke key={i} d={d} p={clamp01(p * n - i)} w={4} />
      ))}
      <g transform={`rotate(${wave} 60 70)`}>
        <Stroke d="M60 70 L14 56" p={pointP} w={4} />
        <Stroke d="M14 56 L4 50" p={clamp01(pointP * 2 - 1)} w={4} color={RED} />
      </g>
    </svg>
  );
};

const MiniArrow: React.FC<{ p: number }> = ({ p }) => (
  <svg viewBox="0 0 44 40" width={44} height={40} style={{ flexShrink: 0 }}>
    <Stroke d="M4 20 L38 20" p={clamp01(p * 2)} w={4} color={RED} />
    <Stroke d="M26 8 L40 20 L26 32" p={clamp01(p * 2 - 1)} w={4} color={RED} />
  </svg>
);

const Scribble: React.FC<{ p: number }> = ({ p }) => (
  <svg viewBox="0 0 400 16" preserveAspectRatio="none" style={{ width: "55%", height: 14, display: "block", marginTop: 4 }}>
    <path
      d="M4 10 C 80 2, 160 14, 240 6 S 360 12, 396 6"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
      stroke={RED}
      strokeWidth={4}
      fill="none"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      opacity={p > 0 ? 1 : 0}
    />
  </svg>
);

// text that "writes in" from left to right
const WriteIn: React.FC<{
  start: number;
  len?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ start, len = 24, style, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, len);
  return (
    <div
      style={{
        clipPath: `inset(-10% ${(1 - p) * 100}% -10% 0)`,
        opacity: p > 0 ? 1 : 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Row: React.FC<{ start: number; size: number; color?: string; children: React.ReactNode }> = ({
  start,
  size,
  color = RED,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 14);
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 16 }}>
      <svg viewBox="0 0 40 40" width={32} height={32} style={{ flexShrink: 0, marginTop: 4 }}>
        <Stroke d="M20 4 A16 16 0 1 1 19.9 4" p={p} w={4} color={color} />
        <circle cx="20" cy="20" r="5" fill={color} opacity={clamp01((p - 0.7) / 0.3)} />
      </svg>
      <WriteIn
        start={start + 6}
        len={26}
        style={{ fontSize: size, lineHeight: 1.3, color: INK, WebkitTextStroke: "0.5px " + INK }}
      >
        {children}
      </WriteIn>
    </div>
  );
};

// ---------- picking doodles from the slide text ----------
const RULES: [RegExp, string][] = [
  [/money|earn|income|price|cost|pay|cash|profit|financ|rupee|dollar|salary|revenue|sell/i, "coin"],
  [/time|year|history|day|hour|schedule|when|age|decade|century/i, "clock"],
  [/data|stat|growth|percent|number|chart|analytic|rate|increase|result|metric/i, "chart"],
  [/idea|learn|think|know|brain|creativ|tip|concept|smart|intelligen/i, "bulb"],
  [/correct|done|step|goal|success|complet|solve|achiev|rule|check/i, "check"],
  [/best|top|win|quality|award|star|popular|famous|rating/i, "star"],
  [/world|global|language|internet|web|online|communit|social|network|country/i, "globe"],
  [/read|book|study|school|lesson|course|defin|term|student|teach|guide/i, "book"],
];
const FALLBACK = ["bulb", "arrow", "star", "check", "globe", "book", "chart", "coin", "clock"];

const pickDoodles = (text: string, count: number): string[] => {
  const out: string[] = [];
  for (const [re, name] of RULES) {
    if (re.test(text) && out.indexOf(name) === -1) out.push(name);
  }
  for (const f of FALLBACK) {
    if (out.length >= count) break;
    if (out.indexOf(f) === -1) out.push(f);
  }
  return out.slice(0, count);
};

const allText = (s: any): string =>
  [
    s.topic, s.term, s.heading, s.explanation, s.description, s.quote, s.summary, s.label, s.suffix,
    ...(s.points || []),
    ...(s.steps || []),
    ...(s.leftPoints || []),
    ...(s.rightPoints || []),
    ...(Array.isArray(s.events) ? s.events.map((e: any) => e.label) : []),
  ]
    .filter(Boolean)
    .join(" ");

const list = (v: any): string[] =>
  Array.isArray(v) ? v.map((x) => String(x)).filter((x) => x.trim()) : [];

const card = (color: string): React.CSSProperties => ({
  border: `3px solid ${color}`,
  borderRadius: WOBBLE,
  padding: "16px 22px",
  background: "rgba(255,255,255,0.6)",
});

// ---------- the scene ----------
// padL / padR = space taken by a picture or character on the left / right edge,
// so the slide's text keeps out of its way.
export const WhiteboardScene: React.FC<{
  scene: any;
  span: number;
  padL?: number;
  padR?: number;
  padB?: number;
}> = ({ scene, span, padL = 0, padR = 0, padB = 0 }) => {
  const frame = useCurrentFrame();
  const names = pickDoodles(allText(scene), 6);
  const BASE = 46;
  const stg = (n: number) =>
    Math.max(16, Math.min(80, Math.floor((span * 0.6 - BASE) / Math.max(1, n))));

  const heading = (t: string, size: number) => (
    <div style={{ marginBottom: 22 }}>
      <WriteIn
        start={4}
        len={22}
        style={{ fontSize: size, lineHeight: 1.1, color: INK, WebkitTextStroke: "0.8px " + INK }}
      >
        {t}
      </WriteIn>
      <Scribble p={prog(frame, 22, 24)} />
    </div>
  );

  let body: React.ReactNode = null;

  switch (scene.type) {
    case "TitleIntro": {
      body = (
        <>
          <WriteIn start={2} len={14} style={{ fontSize: 24, color: RED, letterSpacing: 3, marginBottom: 14 }}>
            TODAY'S TOPIC
          </WriteIn>
          {heading(String(scene.topic || ""), 84)}
        </>
      );
      break;
    }
    case "DefinitionScene": {
      body = (
        <>
          {heading(String(scene.term || ""), 72)}
          <WriteIn
            start={BASE - 10}
            len={34}
            style={{ ...card(BLUE), fontSize: 34, lineHeight: 1.35, color: INK }}
          >
            {String(scene.explanation || "")}
          </WriteIn>
        </>
      );
      break;
    }
    case "BulletScene": {
      const pts = list(scene.points);
      const s = stg(pts.length);
      body = (
        <>
          {heading(String(scene.heading || ""), 56)}
          {pts.map((t, i) => (
            <Row key={i} start={BASE + i * s} size={pts.length > 5 ? 26 : 32}>
              {t}
            </Row>
          ))}
        </>
      );
      break;
    }
    case "ComparisonScene": {
      const l = list(scene.leftPoints);
      const r = list(scene.rightPoints);
      const s = stg(Math.max(l.length, r.length));
      body = (
        <>
          {heading(String(scene.heading || ""), 52)}
          <div style={{ display: "flex", gap: 20 }}>
            <div style={{ ...card(BLUE), flex: 1 }}>
              <WriteIn start={BASE - 14} len={16} style={{ fontSize: 38, color: BLUE, marginBottom: 10 }}>
                {String(scene.leftTitle || "")}
              </WriteIn>
              {l.map((t, i) => (
                <Row key={i} start={BASE + i * s} size={25} color={BLUE}>
                  {t}
                </Row>
              ))}
            </div>
            <div style={{ ...card(RED), flex: 1 }}>
              <WriteIn start={BASE - 8} len={16} style={{ fontSize: 38, color: RED, marginBottom: 10 }}>
                {String(scene.rightTitle || "")}
              </WriteIn>
              {r.map((t, i) => (
                <Row key={i} start={BASE + Math.floor(s / 2) + i * s} size={25}>
                  {t}
                </Row>
              ))}
            </div>
          </div>
        </>
      );
      break;
    }
    case "DiagramScene": {
      const steps = list(scene.steps);
      const s = stg(steps.length);
      body = (
        <>
          {heading(String(scene.heading || ""), 54)}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            {steps.map((t, i) => (
              <React.Fragment key={i}>
                <WriteIn
                  start={BASE + i * s}
                  len={20}
                  style={{ ...card(i % 2 ? RED : BLUE), fontSize: 25, maxWidth: 230, color: INK }}
                >
                  <div style={{ color: RED, fontSize: 30 }}>{i + 1}</div>
                  {t}
                </WriteIn>
                {i < steps.length - 1 && <MiniArrow p={prog(frame, BASE + i * s + 14, 14)} />}
              </React.Fragment>
            ))}
          </div>
        </>
      );
      break;
    }
    case "TimelineScene": {
      const events: { year: string; label: string }[] = Array.isArray(scene.events) ? scene.events : [];
      const s = stg(events.length);
      body = (
        <>
          {heading(String(scene.heading || ""), 54)}
          {events.map((e, i) => (
            <WriteIn
              key={i}
              start={BASE + i * s}
              len={22}
              style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14, fontSize: 30, color: INK }}
            >
              <span style={{ ...card(RED), padding: "4px 14px", color: RED, minWidth: 100, textAlign: "center" }}>
                {e.year}
              </span>
              <span>{e.label}</span>
            </WriteIn>
          ))}
        </>
      );
      break;
    }
    case "StatsScene": {
      const target = Number(scene.number);
      const cp = prog(frame, 14, 50);
      const shown = isNaN(target)
        ? String(scene.number ?? "")
        : Number.isInteger(target)
        ? String(Math.round(target * cp))
        : (target * cp).toFixed(1);
      body = (
        <>
          <WriteIn start={2} len={14} style={{ fontSize: 26, color: RED, letterSpacing: 3 }}>
            {String(scene.label || "Did You Know?").toUpperCase()}
          </WriteIn>
          <div style={{ fontSize: 150, lineHeight: 1.05, color: BLUE, WebkitTextStroke: "1px " + BLUE }}>
            {shown}
            <span style={{ fontSize: 56, color: RED, marginLeft: 14 }}>{String(scene.suffix || "")}</span>
          </div>
          <Scribble p={prog(frame, 40, 24)} />
          <WriteIn start={64} len={30} style={{ fontSize: 34, lineHeight: 1.35, marginTop: 18, color: INK }}>
            {String(scene.description || "")}
          </WriteIn>
        </>
      );
      break;
    }
    case "IconGridScene": {
      const s = Math.min(30, stg(6));
      body = (
        <>
          {heading(String(scene.heading || ""), 54)}
          <WriteIn start={BASE - 14} len={26} style={{ fontSize: 28, lineHeight: 1.35, maxWidth: 700, color: INK }}>
            {String(scene.description || "")}
          </WriteIn>
          <div style={{ display: "flex", gap: 22, marginTop: 24, flexWrap: "wrap" }}>
            {names.map((n, i) => (
              <div key={i} style={{ width: 110, height: 110 }}>
                <Doodle name={n} p={prog(frame, BASE + i * s, 30)} />
              </div>
            ))}
          </div>
        </>
      );
      break;
    }
    case "QuoteScene": {
      body = (
        <>
          <div style={{ fontSize: 150, color: RED, lineHeight: 0.6, height: 70 }}>“</div>
          <WriteIn start={8} len={44} style={{ fontSize: 50, lineHeight: 1.25, color: INK, WebkitTextStroke: "0.6px " + INK }}>
            {String(scene.quote || "")}
          </WriteIn>
          <Scribble p={prog(frame, 50, 24)} />
          <WriteIn start={64} len={16} style={{ fontSize: 26, color: RED, marginTop: 12 }}>
            {String(scene.attribution || "")}
          </WriteIn>
        </>
      );
      break;
    }
    case "OutroScene": {
      const pulse = 1 + 0.04 * Math.sin(frame / 8);
      body = (
        <>
          <WriteIn start={6} len={40} style={{ fontSize: 44, lineHeight: 1.3, color: INK, WebkitTextStroke: "0.6px " + INK }}>
            {String(scene.summary || "")}
          </WriteIn>
          <div
            style={{
              marginTop: 30,
              display: "inline-block",
              alignSelf: "flex-start",
              transform: `scale(${pulse})`,
              transformOrigin: "left center",
              background: RED,
              color: "#ffffff",
              fontSize: 36,
              padding: "12px 34px",
              borderRadius: WOBBLE,
              opacity: prog(frame, BASE + 30, 14),
            }}
          >
            {String(scene.ctaText || "Watch Next Video")}
          </div>
        </>
      );
      break;
    }
    default:
      body = null;
  }

  return (
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(0deg, transparent 0px, transparent 39px, rgba(0,0,0,0.045) 39px, rgba(0,0,0,0.045) 40px), " +
          PAPER,
        fontFamily,
        color: INK,
        paddingTop: 52,
        paddingBottom: Math.max(84, padB),
        paddingLeft: Math.max(64, padL),
        paddingRight: padR > 0 ? padR : 64,
        flexDirection: "row",
        gap: 40,
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {body}
      </div>

      {/* doodle + stick figure column: hidden when a picture / character sits on the right */}
      {padR === 0 && (
        <div
          style={{
            width: 250,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 10,
          }}
        >
          <div style={{ width: 190, height: 190 }}>
            <Doodle name={names[0]} p={prog(frame, 12, 40)} />
          </div>
          <div style={{ width: 210, height: 300 }}>
            <Figure frame={frame} />
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: Math.max(64, padL),
          bottom: 28,
          fontSize: 18,
          color: "#9a9a9a",
          letterSpacing: 2,
        }}
      >
        VIDORA • LEARN VISUALLY
      </div>
    </AbsoluteFill>
  );
};