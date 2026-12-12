import type { CSSProperties, ReactNode } from "react"

// "auto" picks by date: 12 Dec = Jamhuri Day, 13 Dec to 6 Jan = Christmas, otherwise your normal logo.
// Or force one: "jamhuri" | "christmas" | "none"
const MODE: "auto" | "jamhuri" | "christmas" | "none" = "auto"

// Set to true to outline where the decorations sit, then tune the numbers below
const DEBUG = false

// Where things are on your logo, as % of its width (x) and height (y)
const I = { x: 46.6, w: 2.4 } // the "I" of IMPACT
const A_X = 72.6 // centre of the "A" of IMPACT
const CAP_TOP = 33 // top edge of the capital letters

const pick = () => {
  if (MODE !== "auto") return MODE
  const d = new Date()
  const m = d.getMonth(), day = d.getDate()
  if (m === 11 && day === 12) return "jamhuri"
  if (m === 11 || (m === 0 && day <= 6)) return "christmas"
  return "none"
}

const STRIPS = 28
const css = `
.sl-s{animation:sl-wave 1.8s ease-in-out infinite}
@keyframes sl-wave{0%,100%{transform:translateY(-2px)}50%{transform:translateY(2px)}}
.sl-b{animation:sl-tw 1.6s ease-in-out infinite}
@keyframes sl-tw{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.sl-s,.sl-b{animation:none}}
`

const box = (s: CSSProperties): CSSProperties => ({
  position: "absolute",
  pointerEvents: "none",
  outline: DEBUG ? "1px solid red" : undefined,
  ...s,
})

function Flag({ title }: { title: string }) {
  const poleH = 30
  return (
    <>
      {/* The "I" grows up into a flagpole */}
      <div style={box({ left: `${I.x}%`, width: `${I.w}%`, top: `${CAP_TOP - poleH}%`, height: `${poleH + 1}%`, background: "#2e5a27", borderRadius: "2px 2px 0 0" })} />
      <div style={box({ left: `${I.x + I.w / 2 - 1}%`, top: `${CAP_TOP - poleH - 5}%`, width: "2%", aspectRatio: "1", background: "#f2b705", borderRadius: "50%" })} />
      <div className="group" style={box({ left: `${I.x + I.w}%`, top: `${CAP_TOP - poleH}%`, width: "13%", pointerEvents: "auto", cursor: "default" })} role="img" aria-label={title}>
        <svg viewBox="10 4 100 74" style={{ display: "block", width: "100%", overflow: "visible" }} aria-hidden="true">
          <defs>
            <g id="sl-flag">
              <rect x="10" y="8" width="100" height="20" fill="#111" />
              <rect x="10" y="28" width="100" height="2" fill="#fff" />
              <rect x="10" y="30" width="100" height="22" fill="#bb0000" />
              <rect x="10" y="52" width="100" height="2" fill="#fff" />
              <rect x="10" y="54" width="100" height="20" fill="#006600" />
              <path d="M44 26L76 58M76 26L44 58" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              <path d="M60 25C70 27 72 36 70 42C68 49 65 52 60 55C55 52 52 49 50 42C48 36 50 27 60 25Z" fill="#bb0000" stroke="#fff" strokeWidth="1.2" />
              <ellipse cx="60" cy="40" rx="4.2" ry="14" fill="#fff" />
              <ellipse cx="60" cy="40" rx="2" ry="9" fill="#111" />
            </g>
            {Array.from({ length: STRIPS }, (_, i) => (
              <clipPath key={i} id={`sl-c${i}`}>
                <rect x={10 + (i * 100) / STRIPS} y="-10" width={100 / STRIPS + 0.4} height="100" />
              </clipPath>
            ))}
          </defs>
          {Array.from({ length: STRIPS }, (_, i) => (
            <g key={i} clipPath={`url(#sl-c${i})`} className="sl-s" style={{ animationDelay: `-${(i * 0.07).toFixed(2)}s` }}>
              <use href="#sl-flag" />
            </g>
          ))}
        </svg>
        <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-1 -translate-x-1/2 border border-slate-400 bg-white px-2 py-0.5 text-xs whitespace-nowrap text-slate-800 opacity-0 transition-opacity group-hover:opacity-100">
          {title}
        </span>
      </div>
    </>
  )
}

const colors = ["#d62828", "#f4b400", "#1d6fd1", "#2a9d43"]

function Christmas() {
  const bulbs = [0, 1, 2].flatMap((s) =>
    [0.15, 0.38, 0.62, 0.85].map((t) => ({ x: s * 100 + 100 * t, y: 11 + 60 * t * (1 - t) }))
  )
  const hatW = 9
  return (
    <>
      <svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true" style={box({ left: "-2%", top: "-18%", width: "104%", height: "30%", overflow: "visible" })}>
        <path d="M0 5Q50 35 100 5Q150 35 200 5Q250 35 300 5" fill="none" stroke="#2f4a22" strokeWidth="1.5" />
        {bulbs.map((b, i) => (
          <ellipse key={i} className="sl-b" cx={b.x} cy={b.y} rx="4" ry="6" fill={colors[i % 4]} style={{ animationDelay: `-${(i % 4) * 0.4}s` }} />
        ))}
      </svg>
      {/* Santa hat on the "I" */}
      <svg viewBox="0 0 40 34" aria-hidden="true" style={box({ left: `${I.x + I.w / 2 - hatW / 2 + 1}%`, width: `${hatW}%`, top: `${CAP_TOP - 17}%`, transform: "rotate(-10deg)" })}>
        <path d="M6 30C8 10 20 2 34 8C30 14 28 22 30 30Z" fill="#d62828" />
        <rect x="3" y="27" width="34" height="7" rx="3.5" fill="#fff" stroke="#e5e5e5" />
        <circle cx="35" cy="8" r="4.5" fill="#fff" stroke="#e5e5e5" />
      </svg>
      {/* Star on the "A" */}
      <svg viewBox="0 0 24 24" aria-hidden="true" style={box({ left: `${A_X - 2.2}%`, top: `${CAP_TOP - 14}%`, width: "4.4%" })}>
        <path className="sl-b" d="M12 1l3.2 7.3 7.8.7-5.9 5.2 1.8 7.8L12 17.8 5.1 22l1.8-7.8L1 9l7.8-.7z" fill="#f4b400" />
      </svg>
    </>
  )
}

export default function SeasonalLogo({ children }: { children: ReactNode }) {
  const mode = pick()
  if (mode === "none") return <>{children}</>
  return (
    <span style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
      <style>{css}</style>
      {children}
      {mode === "jamhuri" && <Flag title={`Kenya Independence Day ${new Date().getFullYear()}`} />}
      {mode === "christmas" && <Christmas />}
    </span>
  )
}