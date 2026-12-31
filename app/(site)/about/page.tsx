import { ArrowUpRightIcon } from "lucide-react"
import Link from "next/link"

import { KeyLink } from "@/components/key-button"
import { JsonLd } from "@/components/site/json-ld"
import { Rebrand } from "@/components/about/rebrand"
import { SameColor } from "@/components/about/same-color"
import type { ThemeSpec } from "@/lib/engine/spec"
import { createTheme } from "@/lib/engine/theme"
import type { TokenName } from "@/lib/engine/tokens"
import { findScheme } from "@/lib/schemes"
import { pageMetadata } from "@/lib/seo/metadata"
import { aboutSchema, CASE_STUDY } from "@/lib/seo/schema"
import { OG_SIZE } from "@/lib/site"

const page = {
  title: "About: It Started with a File of Design Tokens",
  description:
    "designrift began as a small JSON file of design tokens for Figma. How tokens rebranded 200 screens in about two hours, why color matters, and why it is free.",
  path: "/about",
  markdown: "/about.md",
  image: {
    url: "/og/about.jpg",
    alt: "It started with a JSON file. A wall of small app screens, one half in green and the other in yellow and blue.",
  },
}

export const metadata = pageMetadata(page)

/** The same room in four schemes that could hardly feel more different. */
const ROOMS = ["kanagawa", "gruvbox", "everforest", "synthwave-84"]

const BEFORE = createTheme({ color: "#2f9e44", tint: "soft", radius: 0.5 })
const AFTER = createTheme({
  color: "#e5fe75",
  secondary: "#3b82c4",
  canvas: "#3b82c4",
  tint: "rich",
  radius: 0.5,
  // The yellow exactly as it was, with dark text on it.
  exact: true,
} satisfies ThemeSpec)

/** Only what the small screens ask for, in light and dark. */
const colorsOf = ({ light, dark }: typeof BEFORE) =>
  Object.fromEntries(
    (
      [
        "background",
        "foreground",
        "card",
        "muted",
        "muted-foreground",
        "secondary",
        "border",
        "primary",
        "highlight",
      ] satisfies TokenName[]
    ).map((name) => [
      `--${name}`,
      `light-dark(${light.tokens[name]}, ${dark.tokens[name]})`,
    ])
  ) as React.CSSProperties

const FILE = JSON.stringify(
  Object.fromEntries(
    (["primary", "background", "foreground", "border"] as const).map((name) => [
      name,
      BEFORE.light.tokens[name],
    ])
  ),
  null,
  2
)

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:pt-20">
      <JsonLd data={aboutSchema(page)} />
      <header>
        <h1 className="max-w-[12ch] headline text-shout">
          It started with a JSON file
        </h1>
        <p className="mt-8 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
          Before designrift was a website, it was a small file of design tokens
          that I used in Figma. This is how it grew into an engine that can
          color almost anything, and why I give it away.
        </p>
        <p className="mt-6 text-muted-foreground">
          By{" "}
          <a href="https://www.saifpasha.com" rel="author" className={link}>
            Saif Pasha
          </a>
        </p>
      </header>

      <Chapter title="One file behind every screen">
        <p>
          When I began, Figma had no design tokens of its own. Its variables
          only arrived in June 2023. I used a plugin called Figma Tokens, which
          is now{" "}
          <a href="https://tokens.studio" className={link}>
            Tokens Studio
          </a>
          , and it kept the colors in a simple JSON file. Every color in there
          had a name that said what it was for.
        </p>
        <figure>
          <pre className="overflow-x-auto rounded-xl border bg-card p-5 font-mono text-sm leading-relaxed text-card-foreground">
            {FILE}
          </pre>
          <figcaption className="mt-3 text-sm text-muted-foreground">
            A few lines of what such a file looks like.
          </figcaption>
        </figure>
        <p>
          That made it easy to iterate. I could change a few lines, look at my
          screens in new colors and change them again. When trying something
          costs this little, you try a lot more of it.
        </p>
      </Chapter>

      <Chapter
        title="Two hundred screens in two hours"
        picture={<Rebrand before={colorsOf(BEFORE)} after={colorsOf(AFTER)} />}
      >
        <p>
          Later I designed the Cloud Wallet for Chia Network, the company Bram
          Cohen started after inventing BitTorrent. Figma had variables by then,
          so the tokens lived there. Underneath were color scales with twelve
          steps, where every step has a job, and on top were names for what the
          colors do.
        </p>
        <p>
          Then Chia rebranded from green to yellow and blue and asked whether
          two hundred screens could change in under two weeks. It took me about
          two hours. I pointed the names at new colors, and every screen built
          from them followed.
        </p>
        <p>
          designrift didn&rsquo;t exist yet, but the idea behind it did. It
          still works this way today.{" "}
          <a href={CASE_STUDY.url} className={link}>
            Read the case study
            <ArrowUpRightIcon
              aria-hidden
              className="mb-0.5 ml-0.5 inline size-4"
            />
          </a>
        </p>
      </Chapter>

      <Chapter
        title="Color is what gives it life"
        picture={
          <figure>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROOMS.map((slug) => (
                <Link
                  key={slug}
                  href={`/themes/${slug}`}
                  className="block press overflow-hidden rounded-xl border outline-none [--press:0.99] hover:border-border-hover focus-visible:ring-3 focus-visible:ring-ring"
                >
                  {/* Drawn on demand and cached. It has its final size already. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/og?preset=${slug}`}
                    alt={`The moon hangar in the colors of ${findScheme(slug)!.name}, by day and at night`}
                    {...OG_SIZE}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full bg-muted"
                  />
                </Link>
              ))}
            </div>
            <figcaption className="mt-4 text-sm text-pretty text-muted-foreground">
              The hangar of our game, four times. The walls, the lamps and the
              camera are the same, and only the tokens are different.
            </figcaption>
          </figure>
        }
      >
        <p>
          You can change the font, and a design speaks with another voice. Icons
          mostly come as a finished set. Color is the part that gives it life
          and a mood of its own, and you feel it before you have read a word.
        </p>
      </Chapter>

      <Chapter title="Color also fools you" picture={<SameColor />}>
        <p>
          The painter Josef Albers began his book Interaction of Color with a
          warning. &ldquo;In visual perception a color is almost never seen as
          it really is.&rdquo; He called color the{" "}
          <a
            href="https://www.albersfoundation.org/alberses/teaching/interaction-of-color"
            className={link}
          >
            most relative medium in art
          </a>
          , because what we see depends on what is next to it.
        </p>
        <p>
          That is why a button can look right on a white page and get lost on a
          dark one, and why good colors picked one at a time rarely work
          together. They have to be chosen for each other and for their jobs.
        </p>
        <p>
          Painters train their eyes for that. A good part of it can also be
          calculated, and that is what designrift does. It decides which step
          becomes a border and which one becomes text, and it{" "}
          <Link href="/docs/contrast" className={link}>
            measures
          </Link>{" "}
          whether people can read the result.
        </p>
      </Chapter>

      <Chapter title="Anything can ask for a color by name">
        <p>
          For a long time I used tokens for interfaces and hardly for anything
          else. I started designrift in May 2025 as a theme builder for
          websites.
        </p>
        <p>
          Then AI changed what one person can make, and people began to build
          videos and whole games with code. Whatever is made with code can ask
          for a color by its name. So the same small set of tokens now lights
          the moon base in our{" "}
          <Link href="/editor#game" className={link}>
            game
          </Link>
          , colors our{" "}
          <Link href="/editor#video" className={link}>
            films
          </Link>{" "}
          and fills our{" "}
          <Link href="/editor#graphics" className={link}>
            illustrations
          </Link>
          .
        </p>
      </Chapter>

      <Chapter title="It is yours now">
        <p>
          This idea is much bigger than what I can do with it alone, so
          designrift is a gift. It is free and open source, it asks for no
          account, and what you make with it belongs to you. Start with one
          color you love and see how far it goes.
        </p>
        <div className="pt-2">
          <KeyLink href="/editor">Open the editor</KeyLink>
        </div>
      </Chapter>
    </article>
  )
}

/** The headline on the left, the words on the right, and a picture below both. */
function Chapter({
  title,
  picture,
  children,
}: {
  title: string
  picture?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="mt-24 sm:mt-36">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
        <h2 className="max-w-[14ch] headline text-4xl sm:text-5xl">{title}</h2>
        <div className="max-w-2xl min-w-0 space-y-5 text-lg leading-relaxed text-pretty">
          {children}
        </div>
      </div>
      {picture && <div className="mt-12 sm:mt-16">{picture}</div>}
    </section>
  )
}

const link =
  "text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-current"
