import { Gamepad2Icon, SlidersHorizontalIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { CommandLine } from "@/components/command-line"
import { JsonLd } from "@/components/site/json-ld"
import { SchemeGrid } from "@/components/site/scheme-grid"
import { ThemePreview } from "@/components/site/theme-preview"
import { Button } from "@/components/ui/button"
import { installCommand } from "@/lib/commands"
import { specToParams } from "@/lib/engine/spec"
import { checkContrast, createTheme } from "@/lib/engine/theme"
import type { TokenName } from "@/lib/engine/tokens"
import { SCHEMES, findScheme, type SchemePreset } from "@/lib/schemes"
import { pageMetadata } from "@/lib/seo/metadata"
import { pageSchema } from "@/lib/seo/schema"
import { OG_SIZE, SITE_URL } from "@/lib/site"

export const generateStaticParams = () => SCHEMES.map(({ slug }) => ({ slug }))

/** The tokens somebody would look up by hand, and what each is for. */
const TOKENS: [name: TokenName, use: string][] = [
  ["background", "The page"],
  ["foreground", "Text on the page"],
  ["card", "Cards and panels"],
  ["primary", "Main buttons and links"],
  ["primary-foreground", "Text on main buttons"],
  ["highlight", "The second color at full strength"],
  ["muted-foreground", "Quiet text"],
  ["border", "Lines"],
  ["success", "Success"],
  ["warning", "Warnings"],
  ["destructive", "Errors and dangerous actions"],
  ["info", "Information"],
]

const factsOf = ({ slug, name, description }: SchemePreset) => ({
  title: `${name} Theme for shadcn/ui, Light and Dark`,
  description: `${description} The ${name} color scheme as a complete shadcn/ui theme in light and dark. One command installs it.`,
  path: `/themes/${slug}`,
  markdown: `/themes/${slug}.md`,
  image: {
    url: `/og?preset=${slug}`,
    alt: `A moon hangar lit in the colors of ${name}, by day and at night`,
  },
})

export async function generateMetadata({
  params,
}: PageProps<"/themes/[slug]">): Promise<Metadata> {
  const scheme = findScheme((await params).slug)
  return scheme ? pageMetadata(factsOf(scheme)) : {}
}

export default async function ThemePage({
  params,
}: PageProps<"/themes/[slug]">) {
  const scheme = findScheme((await params).slug)
  if (!scheme) notFound()

  const { slug, name, description, spec, by, home, story, here } = scheme
  const facts = factsOf(scheme)
  const theme = createTheme(spec)
  const { minimum } = checkContrast(theme)
  const query = specToParams(spec).toString()

  return (
    <article className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:pt-20">
      <JsonLd
        data={pageSchema({
          name: facts.title,
          description: facts.description,
          path: facts.path,
          image: facts.image.url,
          crumbs: [{ name: "Themes", path: "/themes" }],
        })}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/themes" className="hover:text-foreground">
          Themes
        </Link>
      </nav>
      <h1 className="mt-3 headline text-poster">{name} theme for shadcn/ui</h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
        {description} The {name} color scheme as a complete theme for shadcn/ui
        and Tailwind CSS, in light and dark. This command installs it:
      </p>
      <CommandLine
        command={installCommand(query, slug)}
        className="mt-6 max-w-3xl"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button render={<Link href={`/editor?${query}`} />}>
          <SlidersHorizontalIcon data-icon="inline-start" />
          Open it in the editor
        </Button>
        <Button
          variant="secondary"
          render={<Link href={`/editor?${query}#game`} />}
        >
          <Gamepad2Icon data-icon="inline-start" />
          Play a game in it
        </Button>
      </div>

      <div className="mt-12 grid overflow-hidden rounded-2xl border sm:mt-16 md:grid-cols-2">
        <ThemePreview theme={theme} mode="light" />
        <ThemePreview theme={theme} mode="dark" />
      </div>

      <Part title={`The colors of ${name}`}>
        <p className="max-w-2xl text-pretty text-muted-foreground">{here}</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-medium">Token</th>
                <th className="py-2 pr-4 font-medium">Light</th>
                <th className="py-2 pr-4 font-medium">Dark</th>
                <th className="py-2 font-medium max-sm:hidden">Use</th>
              </tr>
            </thead>
            <tbody>
              {TOKENS.map(([token, use]) => (
                <tr key={token} className="border-b">
                  <th className="py-2.5 pr-4 font-mono text-xs font-normal">
                    {token}
                  </th>
                  {[theme.light, theme.dark].map(({ tokens }, index) => (
                    <td key={index} className="py-2.5 pr-4">
                      <Hex color={tokens[token]} />
                    </td>
                  ))}
                  <td className="py-2.5 text-muted-foreground max-sm:hidden">
                    {use}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-2xl text-pretty text-muted-foreground">
          All of them come with colors for hovered and pressed buttons, five
          chart colors and a sidebar. The lowest contrast between a text and its
          background is {minimum.toFixed(2)} to 1. WCAG AA asks for 4.5.{" "}
          <Link href="/docs/tokens" className={link}>
            See every token
          </Link>
          .
        </p>
      </Part>

      <Part title="Without shadcn/ui">
        <p className="max-w-2xl text-pretty text-muted-foreground">
          Take the theme as a CSS file, or every color as JSON for a game, a
          film or an illustration:
        </p>
        <div className="mt-6 max-w-3xl space-y-3">
          <CommandLine
            command={`curl "${SITE_URL}/api/theme.css?preset=${slug}" -o designrift.css`}
          />
          <CommandLine
            command={`curl "${SITE_URL}/api/theme?preset=${slug}&format=hex&scales=1"`}
          />
        </div>
        <figure className="mt-8 max-w-3xl">
          {/* Drawn on demand and cached. It has its final size already. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={facts.image.url}
            alt={facts.image.alt}
            {...OG_SIZE}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-xl border bg-muted"
          />
          <figcaption className="mt-3 text-sm text-muted-foreground">
            The moon hangar of our game in {name}. Its lights take their colors
            from this theme.
          </figcaption>
        </figure>
      </Part>

      <Part title={`Where ${name} comes from`}>
        <p className="max-w-2xl text-pretty text-muted-foreground">
          {story} It was made by {by}. This theme is our reading of it for
          interfaces, not an official port.{" "}
          <a href={home} className={link}>
            Visit the original
          </a>
          .
        </p>
      </Part>

      <Part title="More color schemes">
        <SchemeGrid except={slug} />
      </Part>
    </article>
  )
}

function Part({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-16 sm:mt-20">
      <h2 className="mb-4 headline text-3xl sm:text-4xl">{title}</h2>
      {children}
    </section>
  )
}

const Hex = ({ color }: { color: string }) => (
  <span className="inline-flex items-center gap-2 font-mono text-xs">
    <span
      style={{ backgroundColor: color }}
      className="size-5 shrink-0 rounded-sm border"
    />
    {color}
  </span>
)

const link =
  "text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-current"
