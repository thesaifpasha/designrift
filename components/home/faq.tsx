import Link from "next/link"
import { isValidElement } from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { REPO } from "@/lib/site"

const QUESTIONS: { question: string; answer: React.ReactNode }[] = [
  {
    question: "How can my AI agent use designrift?",
    answer: (
      <>
        Ask it to read <a href="/llms.txt">the agent guide</a> and give it a
        brand color or a mood. One API request returns light and dark colors,
        contrast results and a shadcn/ui install command. Your agent can also
        fetch CSS for a website or JSON for graphics, film and games. No API key
        or account is required. <Link href="/docs/agents">See examples</Link>.
      </>
    ),
  },
  {
    question: "What is a design token?",
    answer: (
      <>
        A color with a name and a job. <code>#db0761</code> says how something
        looks. <code>primary</code> says what it does, and so do{" "}
        <code>highlight</code>, <code>border</code> and <code>destructive</code>
        . You use the name, and designrift fills in the color, for light and for
        dark. That is why one set works in CSS, in an SVG, in a shader and in a
        game.
      </>
    ),
  },
  {
    question: "Is this a theme generator?",
    answer: (
      <>
        That is where it starts. A generator hands you a palette. designrift
        gives every color a job, for each surface, state and chart, and measures
        the text on them in light and dark. Install them as a theme, or take
        them as JSON, a palette file or a LUT for footage.
      </>
    ),
  },
  {
    question: "How does it work, technically?",
    answer: (
      <>
        designrift is a deterministic coloring engine and token generator. The
        same URL always returns the same values. It builds separate 12-step
        Radix color scales for light and dark, then assigns each of 54 semantic
        tokens a value in each mode. That gives you 108 values for surfaces,
        text, borders, button states, charts and status colors. It checks each
        listed text and background pair against the WCAG AA contrast threshold
        of 4.5:1 and adjusts colors as needed.{" "}
        <Link prefetch href="/docs/colors">
          See how the colors are made
        </Link>
        .
      </>
    ),
  },
  {
    question: "Why not just use shadcn/ui and Tailwind colors?",
    answer: (
      <>
        Keep using them. Tailwind gives you colors and shadcn/ui gives you
        places to put them. designrift works out which color goes where, in
        light and in dark, and checks that people can read the result.{" "}
        <Link prefetch href="/docs/why">
          See what happens without it
        </Link>
        .
      </>
    ),
  },
  {
    question: "Who makes designrift?",
    answer: (
      <>
        Saif Pasha, a product designer. It began as a small file of design
        tokens for his own work in Figma. The same way of working once let him
        rebrand two hundred screens in about two hours.{" "}
        <Link href="/about">Read the story</Link>.
      </>
    ),
  },
  {
    question: "Is it really free?",
    answer: (
      <>
        Yes. No account, no key, no paid plan. The code is{" "}
        <a href={`https://github.com/${REPO}`}>open source under MIT</a>, so you
        can also host it yourself. The public address allows 60 requests a
        minute per visitor, which keeps it free for everyone.
      </>
    ),
  },
  {
    question: "Which projects does it work with?",
    answer: (
      <>
        Any project that uses shadcn/ui with Tailwind CSS v4, whether the
        components are built on UI SDK, Base UI, Radix or React Aria. For
        Tailwind v3, or without shadcn/ui, take the CSS variables from the
        editor or from{" "}
        <Link prefetch href="/docs/api">
          the API
        </Link>
        .
      </>
    ),
  },
  {
    question: "Does it only color interfaces?",
    answer: (
      <>
        No. A theme is a set of CSS variables, and anything that draws can use
        them: illustrations, charts, maps, Lottie animations. Photos and film
        wear them with a mask for each color or a small shader. In the two games
        on this site, every light in the scene takes its color from the theme.{" "}
        <Link prefetch href="/docs/graphics">
          See how it works
        </Link>
        .
      </>
    ),
  },
  {
    question: "Does it work with game engines and video editors?",
    answer: (
      <>
        Yes, through files. There is no plugin. For a game you get every token
        as JSON with hex values, which your engine or your shaders can read.
        Drawing programs get a palette file, and video editors get a LUT that
        grades footage. Press “Use these colors” in the editor to take them.
      </>
    ),
  },
  {
    question: "What does it change in my code?",
    answer: (
      <>
        Only the CSS variables in your global stylesheet, plus a few rules that
        color selected text and give stock buttons their hover and pressed
        states. No component is touched. Run the command with another theme and
        the new colors replace the old ones. There is no package and nothing
        runs in your app, so your colors stay even if you stop using designrift.
      </>
    ),
  },
  {
    question: "What does “passes contrast” mean?",
    answer: (
      <>
        Every text color is measured on every background it is meant for, in
        light and dark, and reaches at least 4.5 to 1, the WCAG AA level for
        body text. Combinations you invent yourself are not covered.{" "}
        <Link prefetch href="/docs/contrast">
          See the full list
        </Link>
        .
      </>
    ),
  },
  {
    question: "Can I keep my exact brand color?",
    answer: (
      <>
        Yes. If white text on your color would be a little too faint, the button
        gets slightly darker and we say so. Turn on “Keep my exact color” in the
        editor, or add <code>exact=1</code> to the address, and the color stays
        as it is while the text on it adapts.
      </>
    ),
  },
  {
    question: "Do these brands have anything to do with you?",
    answer: (
      <>
        No. The presets follow the public look of products people often ask for,
        and the names only say whose. We are not affiliated with any of them.
        Take a preset as a starting point for your own look, not as a way to
        pass for someone else.
      </>
    ),
  },
  {
    question: "Does an AI pick the colors?",
    answer: (
      <>
        Your agent chooses the starting color, or you do. Everything after that
        is math: the open-source Radix color scales, measured and corrected. The
        same address always gives the same theme.
      </>
    ),
  },
]

/** The words of an answer without links and formatting. */
function textOf(node: React.ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<React.PropsWithChildren>(node))
    return textOf(node.props.children)
  return typeof node === "string" || typeof node === "number" ? `${node}` : ""
}

/** The same questions and answers as plain text, for the structured data. */
export const FAQ_FACTS = QUESTIONS.map(({ question, answer }) => ({
  question,
  answer: textOf(answer).replace(/\s+/g, " ").trim(),
}))

export function Faq() {
  return (
    // Closed answers stay in the page, so search engines and Ctrl+F find them.
    <Accordion keepMounted defaultValue={[QUESTIONS[0].question]}>
      {QUESTIONS.map(({ question, answer }) => (
        <AccordionItem key={question} value={question}>
          <AccordionTrigger className="items-center py-5 text-lg">
            {question}
          </AccordionTrigger>
          <AccordionContent
            // Without this the bottom padding returns for one frame after the
            // answer has closed, and everything below it jumps.
            style={{ animationFillMode: "forwards" }}
            className="max-w-2xl pb-6 text-base text-pretty text-muted-foreground [&_a]:text-foreground [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm [&_code]:text-foreground"
          >
            {answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
