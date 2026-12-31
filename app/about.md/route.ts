import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { CASE_STUDY } from "@/lib/seo/schema"
import { REPO, SITE_URL } from "@/lib/site"

const story = `# It started with a JSON file

By [Saif Pasha](https://www.saifpasha.com)

## One file behind every screen

Before Figma introduced variables in June 2023, I used Figma Tokens, now [Tokens Studio](https://tokens.studio). The plugin kept my colors in a JSON file. Each color had a name that said what it was for. I could try a new direction across every screen by changing a few lines.

## Two hundred screens in two hours

Later I designed the Cloud Wallet for Chia Network. By then I could use Figma variables to give names to colors on 12-step scales. When Chia switched from green to yellow and blue, I had less than two weeks to update 200 screens. It took about two hours. I changed the colors behind the names and the screens followed.

designrift came later. The idea was already there. [Read the Chia Cloud Wallet case study](${CASE_STUDY.url}).

## Color is what gives it life

Color sets a mood before you read a word. In the [game](${SITE_URL}/editor#game), the same hangar feels different in Kanagawa, Gruvbox, Everforest and SynthWave ’84. Only the colors of the lights change.

## Color also fools you

As Josef Albers showed in [Interaction of Color](https://www.albersfoundation.org/alberses/teaching/interaction-of-color), two identical squares can look different against different backgrounds. A button that stands out on white can disappear on a dark page. That is why designrift [checks text against its background](${SITE_URL}/docs/contrast.md).

## Anything can ask for a color by name

I started designrift in May 2025 as a theme builder for websites. As AI made it easier to create videos and games with code, I started using the same tokens for lights, [films](${SITE_URL}/editor#video) and [illustrations](${SITE_URL}/editor#graphics).

## It is yours now

designrift is free and [open source](https://github.com/${REPO}). You need no account, and what you make belongs to you. [Open the editor](${SITE_URL}/editor).
`

export const GET = publicGet([], async () => markdown("/about", story))
