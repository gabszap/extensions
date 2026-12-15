# Age Bypass for Twitter — Bypass Age-Restricted Media

![Version](https://img.shields.io/badge/version-1.1.4-2ea44f)
![Platform](https://img.shields.io/badge/platform-X%20%2F%20Twitter-000000)
![License](https://img.shields.io/badge/license-MIT-blue)

Uses the [fxTwitter API](https://github.com/FxEmbed/FxEmbed) with automatic fallback to [vxTwitter (BetterTwitFix)](https://github.com/dylanpdx/BetterTwitFix) to fetch the original media, displayed in a native-like grid layout and lightbox.

## Install

[**Install**](https://github.com/gabszap/extensions/raw/refs/heads/main/X-agebypass/agebypass.main.user.js) — requires a userscript manager (Violentmonkey or Tampermonkey).

## Features

- **Manual reveal** — the eye appears in the post header next to the menu button (`...`), with a Grok/action-bar fallback. The eye disappears after a successful reveal.
- **Automatic vxTwitter fallback** — if fxTwitter returns an error, finds no media, or times out, the script automatically retries via `api.vxtwitter.com` and tags the revealed media with a `VX` badge.
- **Auto-reveal** *(experimental)* — reveals eligible media as posts load. Enable **Reveal on post** to limit automatic reveal to individual post pages.
- **Grid layout** — preserves X's native multi-image presentation:
  - 1 image: aspect-ratio aware sizing with Twitter-style max-width
  - 2 images: side by side
  - 3 images: 2x2 grid (large left + 2 stacked right)
  - 4 images: 2x2 grid
- **Lightbox viewer** — full-screen overlay with:
  - Fade transitions
  - Keyboard navigation (left/right arrows to browse, Esc to close)
  - Image zoom controls, percentage display, wheel zoom, click-to-zoom toggle, and drag-to-pan while zoomed
  - Open original image from the viewer toolbar
- **Video and GIF support** — videos select the highest-bitrate non-HEVC MP4 variant available and open in the lightbox with playback controls. GIFs animate inline, including those served as muted looping MP4s. Groups of three or four GIFs fill the available width.
- **Multi-language** — detects Portuguese ("Mostrar"), English ("Show"), Spanish, and French age restriction indicators
- **API caching** — responses are cached for 30 minutes to avoid redundant API calls
- **Compatible** — revealed media uses native-like media markers and emits a lightweight `pinboard:media-revealed` / `fx-reveal:media-revealed` event so companion scripts such as Pinboard can rescan posts after reveal

## Configuration

Settings are available via your userscript manager's menu:

1. Click the **Violentmonkey** or **Tampermonkey** icon in your browser toolbar
2. Select **Age Bypass Settings** from the menu
3. Adjust the options and click **Save**

| Setting | Default | Description |
|---------|---------|-------------|
| **Verbose logging** | Off | Enables extra `[fx-reveal]` messages in the browser console |
| **Auto-reveal** | Off | Automatically reveals eligible media as posts load |
| **Reveal on post** | Off | Limits auto-reveal to individual post pages when enabled |

Settings persist through the userscript manager, with browser local storage as a fallback.

## Usage

1. Navigate to a tweet with age-restricted media
2. Click the eye icon in the post header or action bar
3. Media is fetched via fxTwitter (or vxTwitter fallback) and displayed inline
4. Click any image/video to open in the lightbox viewer
5. Navigate with arrow keys or on-screen prev/next buttons
6. For images, use the zoom toolbar, mouse wheel, click-to-zoom, or drag while zoomed

## Notes

- Media is fetched asynchronously via fxTwitter, with automatic fallback to vxTwitter on errors, missing posts, or timeouts
- Only the age-restricted overlay is replaced; the rest of the tweet is preserved
- Inline media uses the available post width, with the original warning backdrop and padding removed.
