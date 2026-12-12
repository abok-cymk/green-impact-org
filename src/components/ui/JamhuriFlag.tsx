// "on", "off", or "auto" (shows only on 12 December, Jamhuri Day)
const MODE: "on" | "off" | "auto" = "auto"

const STRIPS = 32
const W = 100 / STRIPS
const css = `
.jh-s{animation:jh-wave 1.8s ease-in-out infinite}
@keyframes jh-wave{0%,100%{transform:translateY(-2.2px)}50%{transform:translateY(2.2px)}}
@media (prefers-reduced-motion:reduce){.jh-s{animation:none}}
`

export default function JamhuriFlag() {
  const d = new Date()
  if (MODE === "off" || (MODE === "auto" && !(d.getMonth() === 11 && d.getDate() === 12))) return null
  const title = `Kenya Independence Day ${d.getFullYear()}`

  return (
    <div className="group relative inline-flex cursor-default" role="img" aria-label={title}>
      <style>{css}</style>
      <svg viewBox="0 0 116 84" className="h-12 w-auto overflow-visible" aria-hidden="true">
        <defs>
          <g id="jh-flag">
            <rect x="10" y="8" width="100" height="20" fill="#111" />
            <rect x="10" y="28" width="100" height="2" fill="#fff" />
            <rect x="10" y="30" width="100" height="22" fill="#bb0000" />
            <rect x="10" y="52" width="100" height="2" fill="#fff" />
            <rect x="10" y="54" width="100" height="20" fill="#006600" />
            <path d="M44 26L76 58M76 26L44 58" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M60 25C70 27 72 36 70 42C68 49 65 52 60 55C55 52 52 49 50 42C48 36 50 27 60 25Z" fill="#bb0000" stroke="#fff" strokeWidth="1" />
            <path d="M60 25C70 27 72 36 70 42C68 49 65 52 60 55C55 52 52 49 50 42C48 36 50 27 60 25Z" fill="none" />
            <ellipse cx="60" cy="40" rx="4.2" ry="14" fill="#fff" />
            <ellipse cx="60" cy="40" rx="2" ry="9" fill="#111" />
            <path d="M54 33h-3M54 40h-3M54 47h-2M66 33h3M66 40h3M66 47h2" stroke="#fff" strokeWidth="1.4" />
          </g>
          {Array.from({ length: STRIPS }, (_, i) => (
            <clipPath key={i} id={`jh-c${i}`}>
              <rect x={10 + i * W} y="-10" width={W + 0.4} height="100" />
            </clipPath>
          ))}
        </defs>
        {/* Pole */}
        <rect x="5" y="5" width="3" height="76" rx="1.5" fill="#3a3a3a" />
        <circle cx="6.5" cy="4" r="3" fill="#f2b705" />
        {/* Flag, cut into strips that rise and fall one after another */}
        {Array.from({ length: STRIPS }, (_, i) => (
          <g key={i} clipPath={`url(#jh-c${i})`} className="jh-s" style={{ animationDelay: `-${(i * 0.06).toFixed(2)}s` }}>
            <use href="#jh-flag" />
          </g>
        ))}
      </svg>
      <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-1 -translate-x-1/2 border border-slate-400 bg-white px-2 py-0.5 text-xs whitespace-nowrap text-slate-800 opacity-0 transition-opacity group-hover:opacity-100">
        {title}
      </span>
    </div>
  )
}