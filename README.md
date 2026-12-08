# Poppet website

This repository contains the website and documentation for [Poppet](https://poppet.bot), a personal AI assistant that runs on your computer.

Read the [documentation](https://poppet.bot/docs/) to get started. The app source is in the [Poppet repository](https://github.com/poppet-bot/poppet).

## Open Graph image

`static/images/poppet-social-wide.png` is the 1200 by 630 pixel Open Graph image for link previews. It matches `poppet-social-card-wide.png` in the Poppet brand repository.

Its source is `assets/images/poppet-social-wide.svg`. The SVG embeds the pixel mascot at 14 pixels per art pixel with `image-rendering: pixelated`, beside outlined Avenir Next Heavy wordmark and Avenir Next Bold domain text.

Render `assets/images/poppet-social-wide.svg` in Chrome at 1200 by 630 pixels to update `static/images/poppet-social-wide.png` and keep the pixel art sharp:

```fish
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --screenshot=static/images/poppet-social-wide.png "file://$PWD/assets/images/poppet-social-wide.svg"
```
