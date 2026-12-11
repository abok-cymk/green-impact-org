import type { CSSProperties, ReactNode } from "react";

// "on", "off", or "auto" (1 Dec to 6 Jan)
const MODE: "on" | "off" | "auto" = "on";

const isSeason = () => {
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
};

const css = `
.xm-wrap{position:relative;display:inline-block;line-height:0}
.xm-wrap svg.xm{position:absolute;z-index:1;pointer-events:none;overflow:visible;max-width:none}
.xm-wrap svg.xm-lights{left:-4%;top:-22%;width:108%;height:34%}
.xm-wrap svg.xm-tree{bottom:-6%;height:90%;width:auto}
.xm-wrap svg.xm-l{right:97%}
.xm-wrap svg.xm-r{left:97%}
.xm-b{animation:xm 1.6s ease-in-out infinite}
@keyframes xm{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.xm-b{animation:none}}
`;

const colors = ["#d62828", "#f4b400", "#1d6fd1", "#2a9d43"];
const delay = (s: number): CSSProperties => ({ animationDelay: `-${s}s` });

const bulbs = [0, 1, 2].flatMap((s) =>
  [0.15, 0.38, 0.62, 0.85].map((t) => ({ x: s * 100 + 100 * t, y: 11 + 60 * t * (1 - t) })),
);

const Tree = ({ side }: { side: "xm-l" | "xm-r" }) => (
  <svg className={`xm xm-tree ${side}`} viewBox="0 0 40 60" aria-hidden="true">
    <path fill="#7a4a21" d="M17 50h6v9h-6z" />
    <path fill="#2e6b30" d="M20 8L31 24H26L35 38H29L39 52H1L11 38H5L14 24H9Z" />
    <path fill="#f4b400" d="M20 0l2 5h6l-5 3 2 6-5-4-5 4 2-6-5-3h6z" />
    <circle className="xm-b" cx="18" cy="22" r="2.5" fill="#d62828" />
    <circle className="xm-b" cx="25" cy="34" r="2.5" fill="#fff" style={delay(0.5)} />
    <circle className="xm-b" cx="12" cy="45" r="2.5" fill="#f4b400" style={delay(1)} />
    <circle className="xm-b" cx="28" cy="47" r="2.5" fill="#d62828" />
  </svg>
);

export default function ChristmasLogo({ children }: { children: ReactNode }) {
  if (MODE === "off" || (MODE === "auto" && !isSeason())) return <>{children}</>;

  return (
    <span className="xm-wrap">
      <style>{css}</style>
      {children}
      <svg className="xm xm-lights" viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 5Q50 35 100 5Q150 35 200 5Q250 35 300 5" fill="none" stroke="#2f4a22" strokeWidth="1.5" />
        {bulbs.map((b, i) => (
          <ellipse key={i} className="xm-b" cx={b.x} cy={b.y} rx="4" ry="6"
            fill={colors[i % 4]} style={delay((i % 4) * 0.4)} />
        ))}
      </svg>
      <Tree side="xm-l" />
      <Tree side="xm-r" />
    </span>
  );
}
