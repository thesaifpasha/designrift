---
title: Privacy
description: No accounts, no analytics, no cookies. What stays in your browser and what our server sees.
updated: "2026-12-28"
---

Last updated: December 28, 2026

designrift has no accounts, no analytics, no ads and no tracking. We don't set cookies. This page explains the little that is left.

## What stays in your browser

Your browser remembers two things in its local storage, so the site looks the same on your next visit:

- The color theme you chose.
- Whether you prefer light or dark mode.

Neither is a cookie, and your browser doesn't send them to us by itself. You can delete them at any time by clearing the site data in your browser.

## What our server sees

**Themes in links.** A theme is written into the address of the page or API request, such as `?color=d4a017`. Our server uses it to answer you. We don't keep a database of themes. Addresses can appear in the logs described below, so don't put anything private in them.

**Your IP address.** The API allows 60 requests a minute from each address. To count them, the server keeps your IP address in memory. It is not written to a database, and it is gone when that server process ends.

**Hosting logs.** The site runs on Vercel. Like any web host, Vercel processes technical data for every request, such as your IP address, the time, the address requested and your browser type, and keeps logs of it for a limited time. We use these logs only to run and protect the service. Vercel's [privacy policy](https://vercel.com/legal/privacy-policy) explains how it handles this data.

We don't sell data, and we don't use any of this to find out who you are.

## When you install a theme

The install commands run the shadcn command line tool on your computer. It fetches the theme from our server, which sees the request like any other. The tool also contacts shadcn and the npm registry, and their own policies apply. When you create a new project, our server asks shadcn's server for its current setup. That request doesn't contain your IP address or your colors.

## Links to other sites

We link to sites such as GitHub. What they do with your data is up to them.

## Your rights

Depending on where you live, you may have the right to ask what data someone holds about you and to have it deleted. We hold no profile of you, but you can always ask: [hi@saifpasha.com](mailto:hi@saifpasha.com).

If this page changes, the new version appears here with a new date. Every earlier version is in the public history of our [repository](https://github.com/thesaifpasha/designrift).
