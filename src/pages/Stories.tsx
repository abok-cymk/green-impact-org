import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react"
import useSWR from "swr"

type Video = { id: string; title: string; published?: string }

/** Accepts a YouTube playlist link (…?list=PL…) or a channel link (…/channel/UC…). */
function sourceQuery(url?: string): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const list = u.searchParams.get("list")
    if (list) return `playlist=${encodeURIComponent(list)}`
    const channel = u.pathname.match(/\/channel\/(UC[\w-]{20,})/)
    if (channel) return `channel=${channel[1]}`
  } catch {
    // fall through
  }
  if (import.meta.env.DEV) {
    console.warn(
      "Stories: use a playlist link (…?list=PL…) or a channel link (…/channel/UC…). @handle links can't be read."
    )
  }
  return null
}

const fetchVideos = (key: string) =>
  fetch(key).then((r) => {
    if (!r.ok) throw new Error("Failed to load stories")
    return r.json() as Promise<{ videos: Video[] }>
  })

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hq720.jpg`

function StoryCard({ video, onOpen }: { video?: Video; onOpen?: (v: Video) => void }) {
  if (!video) {
    return (
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden rounded-2xl border border-brand-green/20 bg-linear-to-br from-brand-green/20 via-brand-green/10 to-white shadow-lg"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-brand-green shadow motion-safe:animate-pulse">
            <Play className="h-5 w-5 fill-current" />
          </span>
          <span className="text-xs font-semibold tracking-wider text-brand-green uppercase">
            Coming soon
          </span>
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onOpen?.(video)}
      className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-2xl bg-slate-900 text-left shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
    >
      <img
        src={thumb(video.id)}
        onError={(e) => {
          e.currentTarget.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
        }}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-green shadow transition-transform group-hover:scale-110">
        <Play className="h-5 w-5 fill-current" />
      </span>
      <span className="absolute inset-x-0 bottom-0 p-3 text-sm leading-snug font-medium text-white">
        <span className="line-clamp-2">{video.title}</span>
        {video.published && (
          <span className="mt-1 block text-xs font-normal text-white/70">
            {new Date(video.published).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        )}
      </span>
      <span className="sr-only">Play video</span>
    </button>
  )
}

function Player({ video, onClose }: { video: Video; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      aria-label={video.title}
      className="m-auto w-[min(92vw,calc(85vh*9/16))] overflow-visible bg-transparent p-0 backdrop:bg-black/70"
    >
      <button
        type="button"
        onClick={() => ref.current?.close()}
        aria-label="Close video"
        className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="aspect-9/16 w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </dialog>
  )
}

// Where each card sits in the fan: left, centre (in front), right
const fan = [
  { left: "2%", top: "7%", rotate: -9, z: 10, delay: 0.2, pick: 1 },
  { left: "27%", top: "0%", rotate: 0, z: 20, delay: 0, pick: 0 },
  { left: "52%", top: "7%", rotate: 10, z: 10, delay: 0.35, pick: 2 },
]

function StoriesShelf({ videos, onOpen }: { videos: Video[]; onOpen: (video: Video) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ left: false, right: false })
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const element = track.current
    if (!element) return
    const update = () => setEdges({
      left: element.scrollLeft > 2,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 2,
    })
    update()
    element.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => {
      element.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [videos.length])

  const move = (direction: number) => {
    const element = track.current
    if (element) element.scrollBy({
      left: direction * element.clientWidth * 0.8,
      behavior: reduceMotion ? "instant" : "smooth",
    })
  }

  return (
    <div className="mt-20">
      <h2 className="mb-6 text-2xl font-bold text-slate-900">More stories</h2>
      <div className="relative">
        <div ref={track} className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 motion-reduce:scroll-auto">
          {videos.map((video) => (
            <div key={video.id} className="aspect-[9/16] w-[44%] shrink-0 snap-start sm:w-[28%] lg:w-[20%]">
              <StoryCard video={video} onOpen={onOpen} />
            </div>
          ))}
        </div>
        {edges.left && <button type="button" aria-label="Previous stories" onClick={() => move(-1)}
          className="absolute top-1/2 left-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg"><ChevronLeft /></button>}
        {edges.right && <button type="button" aria-label="Next stories" onClick={() => move(1)}
          className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg"><ChevronRight /></button>}
      </div>
    </div>
  )
}

/**
 * Pass `youtubeUrl` (playlist or channel link) or set VITE_STORIES_YOUTUBE_URL.
 * With neither, or while the channel is empty, "coming soon" cards are shown.
 */
export default function Stories({ youtubeUrl }: { youtubeUrl?: string }) {
  const reduceMotion = useReducedMotion()
  const query = sourceQuery(youtubeUrl ?? import.meta.env.VITE_STORIES_YOUTUBE_URL)
  const { data } = useSWR(query ? `/api/youtube?${query}` : null, fetchVideos, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })

  const videos = data?.videos ?? []
  const rest = videos.slice(3)
  const [playing, setPlaying] = useState<Video | null>(null)

  return (
    <section className="mx-auto max-w-6xl px-6 pt-32 pb-20 md:px-12 md:pt-40">
      <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-20">
        <div>
          <p className="mb-4 inline-block rounded-full bg-brand-green/10 px-3 py-1 text-sm font-semibold text-brand-green">
            Field stories
          </p>
          <h1 className="font-display text-4xl leading-[1.1] font-bold tracking-tight text-slate-900 md:text-5xl">
            Stories from the field
          </h1>
          <p className="mt-4 max-w-md text-lg text-slate-600">
            Short videos from our forest gardens, classrooms and community days.
          </p>
          {videos.length === 0 && (
            <p className="mt-6 max-w-md text-slate-600">
              Our first stories are on the way. Check back soon.
            </p>
          )}
          <Link
            to="/contact"
            className="mt-6 inline-block text-sm font-medium text-brand-green hover:underline"
          >
            Want your story featured? Get in touch
          </Link>
        </div>

        {/* Stacked, tilted cards */}
        <div className="relative mx-auto aspect-10/9 w-full max-w-md">
          {fan.map((slot) => (
            <motion.div
              key={slot.pick}
              initial={reduceMotion ? false : { opacity: 0, rotate: 0, y: 24 }}
              animate={{ opacity: 1, rotate: slot.rotate, y: 0 }}
              whileHover={reduceMotion ? undefined : { y: -8 }}
              transition={{ duration: 0.6, delay: slot.delay }}
              style={{ left: slot.left, top: slot.top, zIndex: slot.z, width: "46%" }}
              className="absolute aspect-9/16"
            >
              <StoryCard video={videos[slot.pick]} onOpen={setPlaying} />
            </motion.div>
          ))}
        </div>
      </div>

      {rest.length > 0 && <StoriesShelf videos={rest} onOpen={setPlaying} />}

      {playing && <Player video={playing} onClose={() => setPlaying(null)} />}
    </section>
  )
}
