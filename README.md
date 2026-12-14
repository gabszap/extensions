# Userscripts

A collection of browser userscripts that enhance web applications with better controls, UI debloating, and local data management.

## Projects

### [YT-Music Enhancer](./YTM-Enhanced/)

![Version](https://img.shields.io/badge/version-1.5.0-2ea44f)
![Platform](https://img.shields.io/badge/platform-YouTube%20Music-ff0000)

Upgrades the YouTube Music web app with playlist pinning/hiding, homepage section debloating, context menu cleanup, volume controls, and a themeable settings panel.

[**Install**](https://github.com/gabszap/extensions/raw/refs/heads/main/YTM-Enhanced/ytm-enhanced.main.user.js) | [Documentation](./YTM-Enhanced/README.md)

### [Pinboard](./pinboard/)

![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fgabszap%2Fextensions%2Fmain%2Fpinboard%2Fpackage.json&query=%24.version&label=version&color=2ea44f)
![Platform](https://img.shields.io/badge/platform-X%20%2F%20Twitter-000000)

Implements a full local bookmark system. Features quick post-level tagging, a gallery with grid view, inline title editing, zoomable image viewer, statistics, tag management, image merging, Telegram cloud backup, auto-tag rules.

[**Install**](https://github.com/gabszap/extensions/raw/refs/heads/main/pinboard/pinboard.user.js) | [Documentation](./pinboard/README.md)

### [Age Bypass for Twitter](./X-agebypass/)

![Version](https://img.shields.io/badge/version-1.1.4-2ea44f)
![Platform](https://img.shields.io/badge/platform-X%20%2F%20Twitter-000000)

Displays age-restricted media on X/Twitter without age verification, using fxTwitter API with automatic vxTwitter fallback to fetch images and videos.

[**Install**](https://github.com/gabszap/extensions/raw/refs/heads/main/X-agebypass/agebypass.main.user.js) | [Documentation](./X-agebypass/README.md)

## Requirements

- A userscript manager — [Violentmonkey](https://violentmonkey.github.io/) (recommended) or [Tampermonkey](https://www.tampermonkey.net/)
- Chromium- or Firefox-based browser

## Repository Structure

```
extensions/
  YTM-Enhanced/             YouTube Music userscript
    ytm-enhanced.main.user.js
  pinboard/               X/Twitter bookmark userscript
    pinboard.user.js
  X-agebypass/            X/Twitter age-restricted media bypass
    agebypass.main.user.js
  assets/                   Shared SVG/PNG icons
```

## License

No license file is currently defined.
