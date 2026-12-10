# Project Overview: Green Impact Innovators

Prepared from checked-out files. `.env` was not read. Environment variable names appear only where useful; values are omitted. Anything the repository cannot confirm is marked **unknown**.

## 1. Stack, versions, package manager, scripts

Package manager: pnpm (`packageManager`: `pnpm@10.12.4`; lockfile v9). Dependency specs are ranges in `package.json`; exact resolutions below come from `pnpm-lock.yaml`. Runtime engine version is **unknown** (no `engines` entry).

| Technology | Declared | Locked |
|---|---:|---:|
| React / React DOM | ^19.2.6 | 19.2.8 |
| Vite | ^8 | 8.2.1 |
| TypeScript | ~6 | 6.0.3 |
| Tailwind CSS / Vite plugin | ^4 / ^4 | 4.3.3 / 4.3.3 |
| Framer Motion | ^12.42.2 | 12.43.0 |
| React Router DOM | ^7.18.1 | 7.18.2; installed but not used in the mounted app |
| Radix UI | ^1.6.2 | 1.6.7 |
| shadcn CLI | ^4.13.0 | 4.17.0; config style `radix-nova` |
| lucide-react | ^1.24.0 | 1.31.0 |
| Embla Carousel React | ^8.6.0 | 8.6.0 |
| tw-animate-css | ^1.4.0 | 1.4.0 |

Other UI packages include `@tabler/icons-react`, `class-variance-authority`, `clsx`, and `tailwind-merge`; see package/lock files for exact resolutions. Google Fonts Inter and Playfair Display are loaded by `index.html`. Geist variable is a declared dependency but is not imported in inspected app source.

Scripts: `dev` Vite; `build` `tsc && vite build`; `preview` Vite preview; `lint` ESLint; `format` Prettier write for TS/TSX; `typecheck` `tsc --noEmit`; `test` `vitest --run`; `test:watch` Vitest. Tests are present for SmoothScrollProvider and API mailer/validators/helpers. Test results/count are **unknown** (not run).

## 2. Annotated tree (src, public, api)

```text
src/
  main.tsx                         root mount; imports CSS and App
  App.tsx                          homepage shell and section sequence
  index.css                        Tailwind v4 CSS theme, base, animations
  vite-env.d.ts                    Vite env typings
  components/layout/
    Navbar.tsx                     fixed responsive navigation
    Footer.tsx                     newsletter, email, social links, copyright
    Section.tsx                    padded section/social rail wrapper
    SmoothScrollProvider.tsx       smooth-scroll wrapper
    SmoothScrollProvider.test.tsx  provider tests
  components/ui/                   app primitives and features
    AppImage.tsx / AppVideo.tsx    ImageKit image/video rendering
    button.tsx / skeleton.tsx      reusable controls and loading placeholder
    alert.tsx / input.tsx / sheet.tsx / carousel.tsx
    ContactForm.tsx / NewsletterForm.tsx / DonationModule.tsx
    ImageMarquee.tsx / SocialMediaPlatform.tsx / LinkedInPulseIcon.tsx
  data/                            content.ts, mission-vision.ts, awards.ts,
                                   marquees.ts, social.ts
  infrastructure/imagekit.ts      VITE_IMAGEKIT_ID lookup
  lib/                             helpers and class-name utilities
  sections/                        Hero, MissionVision, Problem, Solution, Impact,
                                   Community, Awards, Founder, CTA
    hero/                           desktop/mobile hero pieces
    mission-vision/                 mission/vision row component
  test/setup.ts                    Vitest setup
public/
  favicon.ico, og-share-image.webp
  social icons: SVGs plus linkedin.webp
  referenced images/ content files are not present in this checked-in folder
api/
  contact.ts / subscribe.tsx       Resend serverless handlers
  health.ts                        health endpoint
  pesapal-initiate.ts              PesaPal donation order initiation
  pesapal-ipn.ts                   PesaPal IPN/status handler
  _server/                          Resend, Upstash, email, validation helpers
  _server/*.test.ts                 API helper/validator/mailer tests
```

`node_modules` and `dist` excluded. The referenced `public/images/...` file availability elsewhere is **unknown**.

## 3. App composition and section order

`main.tsx` imports `index.css`, creates a root at `#root`, and mounts `<App />` within React `StrictMode`. `App.tsx` wraps a gradient full-height div in `SmoothScrollProvider`; it renders Navbar, then `<main>` in this order: Hero → MissionVision → lazy/Suspense group: Problem → Solution → Impact → ImageMarquee → Community → Awards → Founder → CTA. Footer comes after main. The fallback for lazy sections uses Skeleton. These are sections of one page, not routes.

## 4. Routing and anchors

No router is wired into the app: `react-router-dom` is installed, but no `BrowserRouter`, `Routes`, or `Route` usage was found. Add a router at the root and define `/` and `/our_team`, with shared Navbar/Footer as appropriate.

Current nav hrefs are bare fragments (`#mission-vision`, `#problem`, `#solution`, `#impact`, `#community`, `#awards`, `#support`). From `/our_team`, those resolve on that route and will not navigate to the homepage. Use `/#mission-vision` etc. for cross-route links, ensuring matching IDs on `/`. The mobile menu intercepts fragment links and scrolls to the found element with an 80px offset; desktop uses native anchors. Logo points to `#` (current route top).

## 5. Header, footer, layout source

### `src/components/layout/Navbar.tsx`

```tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppImage } from '../ui/AppImage';

const navLinks = [
  { name: 'Mission & Vision', href: '#mission-vision'},
  { name: 'Problem', href: '#problem' },
  { name: 'Solution', href: '#solution' },
  { name: 'Impact', href: '#impact' },
  { name: 'Community', href: '#community'},
  { name: 'Awards', href: '#awards' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled 
          ? 'bg-white/80 backdrop-blur-md border-b border-slate-200/50 py-4' 
          : 'bg-transparent py-6'
      )}
    >
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 group">
          {/* <div className="h-8 w-8 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-sm">
            GII
          </div>
          <span className={cn(
            "font-bold text-lg tracking-tight transition-colors",
            isScrolled ? "text-slate-900" : "text-slate-900" 
          )}>
            Green Impact
          </span> */}
          <AppImage src='images/logo.png' alt='Green Impact Innovators' 
          className='w-40 rounded-none bg-none mix-blend-multiply'/>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden sm:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-brand-green transition-colors"
            >
              {link.name}
            </a>
          ))}
          <a
            href="#support"
            className="inline-flex items-center justify-center rounded-full bg-brand-green px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-lime transition-colors"
          >
            Support Us
          </a>
        </nav>

        {/* Mobile Toggle */}
        <button
          className="sm:hidden p-2 text-slate-900"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle menu"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="sm:hidden bg-white border-b border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    const href = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
                    if (href && href.startsWith('#') && href.length > 1) {
                      e.preventDefault();
                      setIsMobileOpen(false);
                      requestAnimationFrame(() => {
                        const target = document.querySelector(href);
                        if (target) {
                          const offset = 80;
                          const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                          window.scrollTo({ top, behavior: 'smooth' });
                        }
                      });
                    } else {
                      setIsMobileOpen(false);
                    }
                  }}
                  className="text-base font-medium text-slate-700 hover:text-brand-green"
                >
                  {link.name}
                </a>
              ))}
              <a
                href="#support"
                onClick={(e) => {
                  const href = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
                  if (href && href.startsWith('#') && href.length > 1) {
                    e.preventDefault();
                    setIsMobileOpen(false);
                    requestAnimationFrame(() => {
                      const target = document.querySelector(href);
                      if (target) {
                        const offset = 80;
                        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                        window.scrollTo({ top, behavior: 'smooth' });
                      }
                    });
                  } else {
                    setIsMobileOpen(false);
                  }
                }}
                className="inline-flex items-center justify-center rounded-full bg-brand-green px-5 py-3 text-base font-medium text-white text-center"
              >
                Support Us
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
```

### `src/components/layout/Footer.tsx`

```tsx
// import { AppImage } from "@/components/ui/AppImage";
import NewsletterForm from "@/components/ui/NewsletterForm";
import { SocialMediaPlatform } from "@/components/ui/SocialMediaPlatform";
import { socialPlatforms } from "@/data/social";

export function Footer() {
  return (
    <footer className="border-t border-slate-100 px-6 py-12 text-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row">
        <div className="w-full md:max-w-md">
          {/* <div className="flex justify-start">
            <AppImage 
              src="images/logo.png" 
              alt="Green Impact Innovators" 
              className="w-40 h-auto rounded-none bg-none mix-blend-multiply" 
            />
          </div> */}
          {/* <p className="text-slate-600 text-sm leading-relaxed">
            Empowering learners and communities to tackle climate change through climate education and action.
          </p> */}
          
          {/* Form container - Ensure NewsletterForm styling uses green button accents */}
          <div className="mt-2 w-full">
            <NewsletterForm />
          </div>
        </div>

        <div className="flex w-full self-stretch flex-col items-start justify-between gap-5 md:w-auto md:items-end md:text-right">
          <div className="flex flex-col items-start gap-3 md:items-end">
            <a
              href="mailto:info@greenimpactinnovators.works"
              className="text-sm font-medium text-slate-700 transition-colors hover:text-emerald-600"
              aria-label="Email Green Impact Innovators"
            >
              info@greenimpactinnovators.works
            </a>

            <nav
              className="flex flex-wrap items-center gap-4"
              aria-label="Green Impact Innovators social media"
            >
              {socialPlatforms.map((platform) => (
                <SocialMediaPlatform
                  key={platform.name}
                  platform={platform}
                />
              ))}
            </nav>
          </div>

          <p className="mt-auto w-full border-t border-slate-200 pt-4 text-xs text-slate-500 md:w-auto md:border-none md:pt-0">
            &copy; {new Date().getFullYear()} Green Impact Innovators. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
```

### `src/components/layout/Section.tsx`

```tsx
import { cn } from "@/lib/utils";
import { SocialMediaPlatform } from "@/components/ui/SocialMediaPlatform"
import { socialPlatforms } from "@/data/social"

const heroPlatforms = socialPlatforms.filter(
  (platform) => platform.name !== "LinkedIn" && platform.name !== "WhatsApp"
);

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  dark?: boolean;
}

export function Section({ children, className, id, dark = false }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "w-full py-16 md:py-24 px-6 md:px-12",
        dark ? "text-white" : "text-slate-900",
        className
      )}
    >
      <div className="mx-auto max-w-6xl relative">
      <div className="hidden lg:flex flex-col gap-3.5 absolute left-8 xl:-left-30 top-1/2 -translate-y-1/2 z-20">
        {heroPlatforms.map((platform) => (
          <SocialMediaPlatform
            key={platform.name}
            platform={platform}
            iconClassName="h-8 w-8"
          />
        ))}
      </div>
        {children}
      </div>
    </section>
  );
}
```

## 6. Design system

Tailwind v4 is CSS-first via `@tailwindcss/vite` and `@theme inline` in `src/index.css`; no `tailwind.config.*` found. Brand colors: forest green `#1a4d2e`, lime `#4f772d`, gold `#e9c46a`, red `#e63946`; off-white `#f9f9f7`, white surface. Generic shadcn variables use neutral OKLCH values. Fonts: Inter sans, Playfair Display display/heading, loaded from Google Fonts. Radius base is 0.625rem with derived sizes. Spacing is utility-driven; no custom spacing scale override observed. No explicit `.dark` theme or theme toggle found in `index.css`; some generated components have `dark:` variants.

`components.json` uses shadcn `radix-nova`, CSS variables, neutral base, lucide icons, `src/index.css`, and aliases `@/components`, `@/lib/utils`, `@/components/ui`; Tailwind config path is empty. `index.css` has marquee and hero-wobble keyframes and reduced-motion handling. Skeleton is a pulsing muted-background div. Button uses CVA variants (default, outline, secondary, ghost, destructive, link), sizes (xs, sm, default, lg, icon variants), Radix Slot for `asChild`, and data attributes.

### Skeleton source

```tsx
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
```

### Button source

```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```

## 7. Content data shape

`src/data` exports objects and arrays used by sections. Example: `missionVision` has `vision` and `mission`, each with `eyebrow`, `title`, `description`, and image path; App passes both records to MissionVision. `awards` is typed `Award[]` with id, orgName, optional logoLink, logoSrc, title, description, and images array. `socialPlatforms` records `{name,label,href,icon}`. `content.ts` includes site/founder/location, hero strings, problem stats, solution pillars (including Lucide component references), and impact numbers.

## 8. Images and media

Physical raster inventory under src/public: `public/og-share-image.webp` (74,458 bytes), `public/linkedin.webp` (938 bytes), and `public/favicon.ico` (2,789 bytes). Other icons are SVG. Pixel dimensions are **unknown**. Data references many `images/*.webp`, `.png`, `.jpeg` paths (e.g. awards and mission/vision) but these files are absent from checked-in public/src. They may be ImageKit-hosted; that is **unknown**. `AppImage` maps relative paths to `https://ik.imagekit.io/${VITE_IMAGEKIT_ID}/...`, default transform width 800/q80/auto or supplied width, lazy/async by default, eager/sync/high priority with `priority`, and falls back to an Unsplash image. Largest remote image is **unknown**. AppVideo uses ImageKit-oriented URLs; media sizes unknown.

## 9. Vercel, API, PesaPal constraints

`vercel.json` builds with `pnpm run build` to `dist`, enables clean URLs, and rewrites `/api/resend/contact` → `/api/contact`, `/api/resend/subscribe` → `/api/subscribe`, `/api/pesapal/initiate` → `/api/pesapal-initiate`, `/api/pesapal/ipn` → `/api/pesapal-ipn`, plus `/api/(.*)` passthrough. API functions have maxDuration 15. Preserve route aliases and do not let a frontend fallback consume `/api/*`.

Initiation reads `PESAPAL_MODE`, `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`, `PESAPAL_IPN_ID`, optional `PESAPAL_CALLBACK_URL`. Fallback callback is `https://greenimpactinnovators.works/donation/success`. IPN handler expects PesaPal notification fields and requests transaction status before acknowledging. Preserve callback/IPN routes and status verification. A `/donation/success` frontend route is not found; behavior is **unknown**. `.env.example` names additionally include `VITE_IMAGEKIT_ID`, `RESEND_API_KEY`, `RESEND_SEGMENT_AUDIENCE_ID`, `RESEND_TOPICS_ID`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; no values are shown.

No catch-all SPA rewrite appears in `vercel.json`, so direct `/our_team` may 404 unless Vercel's Vite framework supplies fallback behavior; that is **unknown** from repository config. Add an SPA fallback after API-specific rewrites and verify direct navigation on deployment.

## 10. SEO, analytics, tests, team content

Root `index.html` has static title, description, keywords, author, Open Graph/Twitter card metadata, site URL, favicon, font links. No route-aware metadata library or title updates found; team page would retain homepage metadata unless changed. No analytics integration found in checked source/config. Vitest tests exist for SmoothScrollProvider and API helpers/validators/mailer; test run status unknown. No Our Team page/team-member dataset found. Founder section and `siteConfig.founder` identify Ambrose Okwach Odima; broader team roster unknown.

## 11. Full requested file contents

### `src/main.tsx`

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
      <App />
  </StrictMode>
)
```

### `src/App.tsx`

```tsx
import { lazy, Suspense } from "react"
import { Navbar } from "@/components/layout/Navbar"
import { Hero } from "@/sections/Hero"
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider"
import { ImageMarquee } from "@/components/ui/ImageMarquee"
import { Footer } from "@/components/layout/Footer"
import MissionVision from "@/sections/MissionVision"
import { missionVision } from "@/data/mission-vision"
import { marqueeRow1, marqueeRow2, marqueeRow3 } from "@/data/marquees"
import { Skeleton } from "@/components/ui/skeleton"

// Lazy loaded below-the-fold sections for optimal Vite bundling and FCP
const Problem = lazy(() => import("@/sections/Problem").then(m => ({ default: m.Problem })))
const Solution = lazy(() => import("@/sections/Solution").then(m => ({ default: m.Solution })))
const Impact = lazy(() => import("@/sections/Impact").then(m => ({ default: m.Impact })))
const Community = lazy(() => import("@/sections/Community").then(m => ({ default: m.Community })))
const Awards = lazy(() => import("@/sections/Awards").then(m => ({ default: m.Awards })))
const Founder = lazy(() => import("@/sections/Founder").then(m => ({ default: m.Founder })))
const CTA = lazy(() => import("@/sections/CTA").then(m => ({ default: m.CTA })))

function SectionFallback() {
  return (
    <div className="w-full py-24 px-6 max-w-7xl mx-auto space-y-4">
      <Skeleton className="h-10 w-1/3 rounded-lg mx-auto" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  )
}

function App() {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-linear-to-b from-slate-50/50 to-white">
        <Navbar />
        <main>
          <Hero />
          <MissionVision
            vision={missionVision.vision}
            mission={missionVision.mission}
          />
          <Suspense fallback={<SectionFallback />}>
            <Problem />
            <Solution />
            <Impact />
            <ImageMarquee
              row1={marqueeRow1}
              row2={marqueeRow2}
              row3={marqueeRow3}
            />
            <Community />
            <Awards />
            <Founder />
            <CTA />
          </Suspense>
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  )
}

export default App
```

### `src/index.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@theme inline {
  --font-heading: var(--font-display);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-foreground: var(--foreground);
  --color-background: var(--background);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);

  /* Brand Colors (Green, Earthy tones) */
  --color-brand-green: #1a4d2e; /* Deep forest green */
  --color-brand-lime: #4f772d; /* Lighter green for accents */
  --color-brand-gold: #e9c46a; /* For awards/highlights */
  --color-brand-red: #e63946; /* TFK Red accent */

  /* Backgrounds */
  --color-off-white: #f9f9f7;
  --color-surface: #ffffff;

  /* Typography */
  --font-sans: "Inter", system-ui, sans-serif;
  --font-display: "Playfair Display", serif;

  --animate-marquee: marquee 100s linear infinite;
  --animate-marquee-reverse: marquee-reverse 100s linear infinite;
}

:root {
  --background: oklch(100% 0.00011 271.152);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background antialiased text-[#111] font-sans;
  }
  html {
    @apply font-sans;
  }
}

@keyframes marquee {
  0% { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}

@keyframes marquee-reverse {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0%); }
}

@keyframes hero-video-wobble {
  0%, 100% {
    clip-path: polygon(
      0% 51%, 1% 44%, 2% 38%, 7% 35%, 13% 32%, 20% 29%, 25% 27%, 31% 24%,
      35% 20%, 39% 15%, 44% 11%, 49% 8%, 55% 5%, 61% 3%, 67% 2%, 73% 3%,
      79% 5%, 85% 8%, 90% 11%, 94% 16%, 97% 22%, 99% 29%, 100% 36%, 100% 43%,
      98% 50%, 96% 57%, 93% 64%, 89% 71%, 85% 77%, 80% 82%, 74% 86%, 67% 89%,
      60% 92%, 53% 95%, 46% 97%, 39% 96%, 33% 94%, 27% 92%, 22% 89%, 18% 86%,
      13% 84%, 8% 82%, 5% 78%, 2% 74%, 0% 69%, 0% 63%, 1% 57%
    );
  }
  50% {
    clip-path: polygon(
      1% 53%, 0% 46%, 3% 40%, 5% 36%, 12% 33%, 18% 31%, 24% 28%, 30% 26%,
      34% 22%, 38% 17%, 43% 13%, 48% 9%, 54% 6%, 60% 4%, 66% 3%, 72% 4%,
      78% 6%, 84% 9%, 90% 13%, 95% 18%, 98% 24%, 100% 31%, 99% 38%, 99% 45%,
      97% 52%, 95% 59%, 92% 66%, 88% 72%, 84% 78%, 79% 83%, 73% 87%, 66% 90%,
      59% 93%, 52% 96%, 45% 98%, 38% 97%, 32% 95%, 26% 93%, 21% 90%, 17% 87%,
      12% 85%, 7% 83%, 4% 79%, 1% 75%, 1% 70%, 1% 64%, 2% 58%
    );
  }
}

.hero-video-wobble {
  animation: hero-video-wobble 7s ease-in-out infinite;
}

.hero-video-inner {
  clip-path: inherit;
}

@media (prefers-reduced-motion: reduce) {
  .animate-marquee,
  .animate-marquee-reverse,
  .hero-video-wobble {
    animation-duration: 0s !important; 
  }
}
```

### `package.json`

```json
{
  "name": "green-impact-org",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "format": "prettier --write \"**/*.{ts,tsx}\"",
    "typecheck": "tsc --noEmit",
    "test": "vitest --run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@fontsource-variable/geist": "^5.2.9",
    "@react-email/render": "^2.1.0",
    "@react-email/ui": "^6.9.2",
    "@tabler/core": "^1.7.4",
    "@tabler/icons-react": "^3.51.0",
    "@tailwindcss/vite": "^4",
    "@upstash/ratelimit": "^2.0.8",
    "@upstash/redis": "^1.38.2",
    "@vercel/node": "^5.9.7",
    "axios": "^1.19.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cn": "^0.5.2",
    "disposable-email-domains": "^1.0.62",
    "embla-carousel-react": "^8.6.0",
    "framer-motion": "^12.42.2",
    "isemail": "^3.2.0",
    "lucide-react": "^1.24.0",
    "radix-ui": "^1.6.2",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "react-email": "^6.9.2",
    "react-router-dom": "^7.18.1",
    "resend": "^6.18.1",
    "shadcn": "^4.13.0",
    "swr": "^2.5.1",
    "tailwind-merge": "^3.6.0",
    "tailwindcss": "^4",
    "tw-animate-css": "^1.4.0",
    "zod": "^4.4.3"
  },
  "devDependencies": {
    "@eslint/js": "^10",
    "@testing-library/jest-dom": "^7.0.1",
    "@testing-library/react": "^16.3.2",
    "@testing-library/user-event": "^14.6.4",
    "@types/node": "^24",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@vitejs/plugin-react": "^6",
    "@vitest/ui": "^4.1.10",
    "eslint": "^10",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "fast-check": "^4.9.0",
    "globals": "^17",
    "jsdom": "^30.0.1",
    "prettier": "^3.8.3",
    "prettier-plugin-tailwindcss": "^0.8.0",
    "tsx": "^4.23.11",
    "typescript": "~6",
    "typescript-eslint": "^8",
    "vite": "^8",
    "vitest": "^4.1.10"
  },
  "packageManager": "pnpm@10.12.4+sha512.5ea8b0deed94ed68691c9bad4c955492705c5eeb8a87ef86bc62c74a26b037b08ff9570f108b2e4dbd1dd1a9186fea925e527f141c648e85af45631074680184"
}
```

### `vite.config.ts`

```ts
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  base: "/", // Crucial: forces absolute path resolution through the Vercel proxy
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Use import.meta.dirname instead of __dirname
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    strictPort: true, // Prevents port collisions while vercel dev connects
  },
})
```

### `vercel.json`

```json
{
  "framework": "vite",
  "buildCommand": "pnpm run build",
  "outputDirectory": "dist",
  "cleanUrls": true,
  "rewrites": [
    { "source": "/api/resend/contact", "destination": "/api/contact" },
    { "source": "/api/resend/subscribe", "destination": "/api/subscribe" },
    { "source": "/api/pesapal/initiate", "destination": "/api/pesapal-initiate" },
    { "source": "/api/pesapal/ipn", "destination": "/api/pesapal-ipn" },
    { "source": "/api/(.*)", "destination": "/api/$1" }
  ],
  "functions": {
    "api/*.{ts,tsx}": { "maxDuration": 15 }
  }
}
```

## Risks and recommended files to add/change

Risks: direct route may 404 without SPA fallback; current bare anchors fail across routes; SEO is homepage-only; source-referenced image files are absent from checked-in public; donation success route behavior is unconfirmed. Preserve API rewrites and PesaPal callback/IPN flow.

Recommended: add `src/pages/OurTeam.tsx` (or `src/sections/OurTeam.tsx`); wire routes in `main.tsx`/`App.tsx`; update Navbar with Our Team and route-aware `/#section` links; provide route-aware title/description/social metadata; add SPA fallback in `vercel.json` after API rewrites; add `src/data/team.ts` and portraits in public or confirm ImageKit paths.
