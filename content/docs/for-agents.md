DesignRift is made for coding agents. An agent needs to fetch a URL and run a command, and that is all. There is no AI on our side: your agent does the choosing, and the same URL always gives the same theme.

## The skill

A skill teaches your agent when and how to use DesignRift. Install it once per project:

```bash
npx skills add thesaifpasha/designrift
```

From then on, requests like these are enough:

- "Make this look less generic."
- "Our brand color is #635bff. Use it everywhere."
- "Add dark mode."
- "Let users pick between three color themes."

The skill covers the whole job. The agent works out the feel, installs the theme, adds a dark mode toggle if there is none, and replaces hard-coded colors.

## llms.txt

[/llms.txt](/llms.txt) holds the same knowledge in one file, with a list of all presets. Use it with any agent that can read a URL:

```text
Read https://designrift.vercel.app/llms.txt and give this app a theme that suits what it does.
```

Every page of these docs is also plain Markdown. Add `.md` to its address, such as `/docs/tokens.md`.

## The API

An agent can also call the API directly. It answers with the theme, the contrast it reached, and the commands to install it:

```bash
curl "https://designrift.vercel.app/api/theme?color=635bff&tint=none"
```

When something is wrong with a request, the answer says what to fix. The [API reference](/docs/api) has every endpoint.

## Presets

Presets are ready-made themes after the looks people ask for by name. There are over 150, from Stripe and Spotify to Dracula and Game Boy. The names say whose public style inspired them. We are not affiliated with any of these companies. An agent can search them by word or by nearest color:

```bash
curl "https://designrift.vercel.app/api/presets?q=coffee"
curl "https://designrift.vercel.app/api/presets?near=5b5bd6&limit=3"
```

The search compares words. It doesn't understand meaning, so when nothing matches, agents look for the nearest color or choose their own.
