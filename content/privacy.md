+++
title = "Privacy & analytics"
description = "What poppet.bot measures with Cloudflare Web Analytics, what it stores in your browser, and how to turn analytics on or off."
+++

# Privacy & analytics

This page explains what poppet.bot measures, what it stores in your browser, and how to choose whether your visits are measured.

## Your analytics choice

Analytics is off until you turn it on. Your choice applies to this browser on this device.

{{< analytics-preference >}}

When you turn analytics off after it was on, the page reloads so Cloudflare's script stops running. The script may send one last report for the page you were on as that page unloads. No further reports are sent.

## Analytics

When you turn analytics on, this site uses [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/) to understand how the site is used and how quickly its pages load, so we can improve it.

### What is sent to Cloudflare

With analytics on, your browser loads Cloudflare's script from `static.cloudflareinsights.com`. For each page you view, the script sends reports to `cloudflareinsights.com`. Based on [Cloudflare's beacon documentation](https://developers.cloudflare.com/speed/observatory/rum-beacon/) and the script itself, a report includes:

- the address of the page, and the address of the page that linked to it (the referrer)
- page load timings and Core Web Vitals, such as how long the largest element took to appear and how much the layout shifted
- load timings for the files the page used, such as stylesheets, fonts, and images
- your browser's name and version, its rendering engine, and your operating system version
- this site's analytics token, which tells Cloudflare which site the report belongs to

As with any web request, Cloudflare also receives your IP address and your browser's user agent. Cloudflare says it "discards the IP address at the nearest Cloudflare data center and does not store it in core databases or logs". It also says that analytics data may be processed in a different country or region from the one you are in, and that Web Analytics does not log query strings.

### Cookies, browser storage, and fingerprinting

Cloudflare says its beacon script "does not store any data in the browser or access any storage data, such as cookies, localStorage, sessionStorage, IP address, or IndexedDB", and that Cloudflare "does not track individual end users across our customers' Internet properties". Cloudflare's documentation does not mention fingerprinting, and it does not explain how reports are grouped into visits.

## What this site stores in your browser

Cloudflare's script stores nothing in your browser, but this site does. It uses your browser's local storage, which stays on your device and is not sent to any server:

| Key | Value | Purpose |
| --- | --- | --- |
| `analytics` | `on` or `off` | Remembers your analytics choice. It is saved only when you use the button above. |
| `shell` | A shell name, such as `fish` | Remembers which shell the docs show commands for. It is saved only when you pick a shell. |

To remove these, clear this site's data in your browser settings. Without a saved choice, analytics is off.

## Other services

These services receive your IP address and browser details whenever you load a page, whatever your analytics choice:

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages#data-collection) hosts the site.
- [Google Fonts](https://developers.google.com/fonts/faq/privacy) serves the site's fonts.
