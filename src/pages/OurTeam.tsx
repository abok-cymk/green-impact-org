import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { team, type TeamMember } from "@/data/team"
import "./our-team.css"
import { AppImage } from "@/components/ui/AppImage"

const words = ["Green", "Impact", "Innovators"]
// [left %, top %, width %, tilt deg]
const slots = [
  [5, 8, 11, -9],
  [27, 9, 9, -4],
  [67, 7, 8, 3],
  [84, 8, 11, 9],
  [3, 48, 11, -7],
  [18, 30, 8, 3],
  [75, 33, 8, 5],
  //   [86, 49, 11, 10], [20, 65, 7.5, -4],
]
// Emoji stand-ins until real 3D prop images are ready: [icon, left %, top %, size rem]
const props = [
  ["🪴", 12, 70, 5],
  ["🎄", 79, 62, 4],
  ["🍃", 23, 24, 3],
  ["🥉", 5, 90, 2.5],
  ["🥈", 20, 92, 2.5],
  ["♻️", 38, 90, 2],
  ["🌱", 60, 91, 2.5],
  ["🌿", 77, 89, 3],
  ["🍃", 92, 91, 2.5],
]

const DEFAULT_ID = "ambrose"

function Profile({ member }: { member: TeamMember }) {
  const linkedin = member.linkedinUrl ? (
    <a
      className="text-brand-green underline"
      href={member.linkedinUrl}
      target="_blank"
      rel="noreferrer"
    >
      {member.linkedinName ?? "View profile"}
    </a>
  ) : undefined

  // Drops blank entries such as [""]
  const highlights = member.highlights?.filter((item) => item.trim())
  const highlightList = highlights?.length ? (
    <ul className="list-disc space-y-1 pl-5">
      {highlights.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ) : undefined

  const rows = [
    ["Full name", member.name],
    ["LinkedIn", linkedin],
    ["Major / background", member.background],
    ["Current role", member.role],
    ["What I do at GII", member.contribution],
    ["Additional highlights", highlightList],
  ] as const
  return (
    <div className="grid gap-10 md:grid-cols-[2fr_3fr]">
      <AppImage
        key={member.id}
        src={member.fullPhoto}
        alt={member.name}
        className="w-full rounded-3xl object-cover"
      />
      <dl className="divide-y divide-slate-200">
        {rows.map(([label, value]) => (
          <div key={label} className="py-4">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-lg">
              {value || <span className="text-slate-400">To be added</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function OurTeam() {
  const [params, setParams] = useSearchParams()
  const [word, setWord] = useState(0)
  const [query, setQuery] = useState("")
  const [loaded, setLoaded] = useState<string[]>([DEFAULT_ID])
  const [step, setStep] = useState(0)
  const profileRef = useRef<HTMLElement>(null)

  const memberParam = params.get("member")
  const selected =
    team.find((m) => m.id === memberParam) ??
    team.find((m) => m.id === DEFAULT_ID) ??
    team[0]
  const loading = !loaded.includes(selected.id)

  const matches = (m: TeamMember) =>
    `${m.name} ${m.role}`.toLowerCase().includes(query.trim().toLowerCase())

  useEffect(() => {
    const previous = document.title
    document.title = "Meet Our Team | Green Impact Innovators"
    window.scrollTo(0, 0)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = reduce
      ? 0
      : window.setInterval(() => setWord((w) => (w + 1) % words.length), 1000)
    return () => {
      window.clearInterval(timer)
      document.title = previous
    }
  }, [])

   useEffect(() => {
    if (memberParam) profileRef.current?.scrollIntoView({ behavior: "smooth" })
    if (!loading) return
    setStep(0)
    const a = window.setTimeout(() => setStep(1), 400)
    const b = window.setTimeout(() => setLoaded((l) => [...l, selected.id]), 900)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [memberParam, selected, loading])

  const open = (id: string) => {
    setParams({ member: id }, { preventScrollReset: true })
    profileRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <>
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Fraunces:opsz,wght@9..144,900&family=Pixelify+Sans:wght@600&display=swap"
      />
      <section className="team-hero md:mt-25 max-sm:-mt-8">
        <div className="team-cards">
          {slots.map(([x, y, w, r], i) => {
            const m = team[i]
            const style = {
              left: `${x}%`,
              top: `${y}%`,
              width: `${w}%`,
              rotate: `${r}deg`,
              animationDelay: `${-i * 0.7}s`,
            }
            return m ? (
              <button
                key={m.id}
                className="team-card"
                style={{ ...style, opacity: matches(m) ? 1 : 0.2 }}
                onClick={() => open(m.id)}
                aria-label={`View ${m.name}’s profile`}
              >
                <AppImage key={m.id} src={m.photo} alt={m.name} priority />
              </button>
            ) : (
              <div
                key={i}
                className="team-card team-filler"
                style={style}
                aria-hidden
              >
                🌿
              </div>
            )
          })}
        </div>
        {props.map(([icon, x, y, size], i) => (
          <span
            key={i}
            aria-hidden
            className="team-prop"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              fontSize: `${size}rem`,
              animationDelay: `${-i}s`,
            }}
          >
            {icon}
          </span>
        ))}

        <div className="team-centre">
          <div className="team-word-area" aria-hidden>
            <span className={`team-word team-word-${word}`}>{words[word]}</span>
          </div>
          <h1 className="text-3xl md:text-4xl">Meet our team</h1>
          <p className="text-slate-500">
            The Green Impact Innovators growing school forest gardens.
          </p>
          <button
            className="rounded-full bg-white px-5 py-2 text-sm font-medium shadow-sm"
            onClick={() => open(team[0].id)}
          >
            Explore
          </button>
          <input
            className="w-full rounded-full bg-white px-6 py-4 shadow-lg"
            placeholder="Find a teammate"
            aria-label="Find a teammate by name or role"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              const hit = team.find(matches)
              if (e.key === "Enter" && hit) open(hit.id)
            }}
          />
          {!team.some(matches) && (
            <p role="status">
              No teammate matches. Try a first name or a role.
            </p>
          )}
        </div>
      </section>

    <section ref={profileRef} className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16" aria-live="polite">
        {loading ? (
          <>
            <p className="mb-6">{step ? `Building ${selected.name.split(" ")[0]}’s profile…` : "Fetching profile…"}</p>
            <div className="grid gap-10 md:grid-cols-[2fr_3fr]">
              <Skeleton className="aspect-4/5 rounded-3xl" />
              <div className="space-y-6">
                {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12" />)}
              </div>
            </div>
          </>
        ) : (
          <Profile key={selected.id} member={selected} />
        )}
      </section>
    </>
  )
}
