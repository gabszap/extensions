# Pinboard

![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fgabszap%2Fextensions%2Fmain%2Fpinboard%2Fpackage.json&query=%24.version&label=version&color=2ea44f)
![Platform](https://img.shields.io/badge/platform-X%20%2F%20Twitter-000000)
![Type](https://img.shields.io/badge/type-userscript-1f6feb)
![Browsers](https://img.shields.io/badge/browsers-Chromium%20%7C%20Firefox-6f42c1)

A userscript that provides a local bookmark system. Bookmarks are stored entirely in your browser via the userscript manager — no account sync, no API keys, full offline access.

> UI labels are in Portuguese (pt-BR).

## Table of Contents

- [Features](#features)
- [What's new in 2.9.3](#whats-new-in-293)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Gallery](#gallery)
- [Custom Video Player](#custom-video-player)
- [Cloud Backup (Telegram)](#cloud-backup-telegram)
- [Settings](#settings)
- [Storage](#storage)
- [Project Structure](#project-structure)
- [Development](#development)
- [Known Limitations](#known-limitations)

## Features

### Core bookmarking

- **Post actions** for saving, tagging, and downloading media appear in the post header (next to the `...` menu button on timeline/repost views, or in the Grok header slot on post pages).
- **Saves locally** via `GM_setValue` — post URL, images (max 4096x4096), tags, timestamps, post date, username, and avatar.
- **Center toast** on bookmark add/remove mimicking X's native style, with a "Ver galeria" shortcut.
- **Quick tagging after save** — immediately add existing tags or create a new tag from the post/page without opening the gallery.

### Gallery

- Full-featured gallery modal opened with `Ctrl+B` (configurable).
- **Grid view** with a compact statistics panel.
- **Search** by @username.
- **Sort**: newest/oldest added, newest/oldest posted, favorites first, most images.
- **Tag filtering** with chip UI.
- **Favorites**: star/unstar bookmarks, sort by favorites.
- **Inline title editing** from the gallery header with Enter/Escape/blur handling.
- **Visual badges** on grid cards: Telegram backup, Twitter-only, partial backup, merged image, favorite, fallback warning.

### Custom video player

- Uses Pinboard's own controls instead of the browser's native HTML video controls.
- Includes play/pause, a central play button, seek bar, elapsed/duration time, mute, volume, fullscreen, and double-click fullscreen.
- Player controls stay hidden outside hover and reappear when the pointer returns.
- Video tag badges move above the controls while they are visible and return to the normal bottom position when controls hide.
- Tag offsets follow the controls' real rendered height through `ResizeObserver`, including responsive layout changes.
- Fullscreen preserves the complete video with `object-fit: contain` on a black background instead of cropping it to fill the viewport.
- The same custom fullscreen button enters and exits fullscreen; `Escape` remains supported.
- Explicitly paused videos remain paused after hover, pointer leave, or focus changes.
- Optional gallery autoplay remains configurable under Settings; autoplay does not override an explicit pause through hover handlers.
- Video timers, observers, and document listeners are cleaned up when cards rerender or the gallery closes.

### Tag system

- Full CRUD — create, delete, drag-and-drop reorder.
- Tag chips displayed on bookmarks.
- Tag-based filtering in the gallery.
- Post-level quick tag editor for newly saved or already saved bookmarks.
- Bulk tag management for multiple selected bookmarks.

### Image handling

- **Max quality**: always requests `name=4096x4096` with fallback chain (4096 -> large -> Telegram backup URL).
- **Image viewer** from bookmark details or the **Visualizar** control when hovering over a post photo. Supports zoom, fit reset, pan, keyboard navigation, and opening the original image.
- **Image merging**: stitches 2+ images from a post into one vertical image, uploads to Telegram.
- **Download**: individual, all from a bookmark, merged, or bulk from selection. Files named `@handle_postId_index.ext`.
- **Edit links**: full CRUD for image URLs within a bookmark, with thumbnail previews.
- **Lightbox extraction**: detects images from X's lightbox/swipe overlay when the article DOM doesn't contain them.

### Cloud backup (Telegram)

- **Automatic or manual backup** of bookmark images via your own Telegram Bot.
- **Telegram Bot Configuration**: Requires a Bot Token and a Chat ID.
- **Document & Photo modes**: Images can be sent as Telegram Photos (may have compression) or Documents (100% untouched original file).
- **Fallback URL Rendering**: When Twitter CDNs fail, the script intercepts `tg:` links to dynamically stream the image back from Telegram to the UI.
- **Selective backup** via tag filters (only backup bookmarks matching specific tags).
- **Periodic backup scan** — every 5 minutes, checks for bookmarks missing backups.

### Auto-tag rules

- Configure rules like `@username -> tag`.
- When bookmarking a post from that user, tags are automatically applied.
- Username autocomplete from existing bookmarks.



### Bulk actions

Floating action bar when items are selected:

- Select All / Clear Selection
- Manage Tags
- Favorite / Unfavorite
- Download
- Backup to Telegram
- Delete

### Keyboard shortcuts

| Action | Default | Configurable |
|---|---|---|
| Open gallery | `Ctrl+B` | Yes |
| Close modal | `Escape` | Yes |
| Toggle view | `G` | Yes |
| Open settings | `S` | Yes |

## What's new in 2.9.3

- Keeps the floating gallery launcher visible on profile `/reposts` routes.
- Anchors download, quick-tag, and internal bookmark actions in the post header next to the `...` menu button on timeline and repost layouts, instead of the bottom engagement bar.
- Picks the highest-bitrate non-HEVC MP4 variant when resolving videos through the FxTwitter fallback.

## What's new in 2.9.2

- Restores bookmark, quick-tag, download, and photo viewer controls on the updated X layout.
- Places the gallery launcher alongside the native Grok and Chat controls and preserves the feed's scroll position when the gallery opens.
- Saves playable video URLs directly when available, with VxTwitter and FxTwitter as fallbacks. If neither service exposes a playable URL, Pinboard reports the failure and leaves the post unsaved.
- Recovers missing publication dates from X post IDs for new bookmarks and existing gallery entries.

## Requirements

### Userscript
- A userscript manager — [Violentmonkey](https://violentmonkey.github.io/) (recommended) or [Tampermonkey](https://www.tampermonkey.net/)
- Chromium- or Firefox-based browser
- X / Twitter at `https://x.com/`

### Telegram Bot (optional, for helper commands)
- Node.js 18+ (uses native `fetch`, `Blob`, `FormData`)
- Python 3 with [gallery-dl](https://github.com/mikf/gallery-dl) installed (`pip install gallery-dl`)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) installed and in PATH
- [FFmpeg](https://ffmpeg.org/download.html) installed and in PATH (required by yt-dlp for merging video+audio streams)
- A `cookies.txt` file inside `gallery-dl/` (for gallery-dl authenticated Instagram downloads)
- A Telegram Bot Token in a `.env` file (`TELEGRAM_BOT_TOKEN=your_token`)

#### How to get cookies.txt for Instagram
1. Install the browser extension **[Get cookies.txt LOCALLY](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc)** (Chrome) or [its Firefox equivalent](https://addons.mozilla.org/en-US/firefox/addon/get-cookies-txt-locally/).
2. Log into Instagram on a browser tab.
   > **Tip:** Use an **alt account** to export cookies — gallery-dl makes frequent requests that can trigger Instagram's rate limits or security checks. Using your main account risks a temporary ban or verification lock.
3. Click the extension icon, select **Netscape HTTP Cookie File** format, and save as `cookies.txt`.
4. Place the file inside the `gallery-dl/` folder.
5. Re-export periodically — Instagram session cookies expire after a while.

## Installation

### One-click install

Click the link below and your userscript manager will offer to install it:

[**Install Pinboard**](https://github.com/gabszap/extensions/raw/refs/heads/main/pinboard/pinboard.user.js)

### Manual install

1. Install a userscript manager.
2. Open the manager dashboard and create a new script.
3. Paste the contents of `pinboard.user.js`.
4. Save, enable, and open `https://x.com/`.

## Usage

1. Open X / Twitter.
2. Find the Pinboard controls in the Grok slot on a post with supported media.
3. Click **Bookmark Interno** to save the post and its media.
4. Click **Abrir Meus Bookmarks** in the X dock or use your configured gallery shortcut.
5. Use search, tags, sort, and filters to find saved posts.
6. Open settings from the gallery to configure backup, shortcuts, and appearance.

## Gallery

The gallery uses a compact grid layout plus a statistics panel:

- **Grid view** — image cards with visual badges (backup status, favorite, merge).
- **Statistics** — saved bookmark totals, perfis mais salvos, tags mais usadas, tag coverage, individual media asset counts, backups, and latest saved date.

The grid supports multi-select for bulk operations.

## Cloud Backup (Telegram)

To enable cloud backup to your own private Telegram conversation:

### How to get your Bot Token
1. Open Telegram and search for **@BotFather**.
2. Send the command `/newbot` and follow the prompts to choose a name and username for your bot.
3. Once created, BotFather will give you a **HTTP API Token** (e.g., `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`). Copy this token.

### How to get your Chat ID
1. Search for **@userinfobot** in Telegram and start a chat with it.
2. Depending on where you want to receive your backups, do one of the following:
   - **Directly from your Bot (Private DM):** Send any message to **@userinfobot** and copy the `Id` it replies with (this is YOUR personal account ID, usually a positive number).
   - **Group:** Forward any message from your group to **@userinfobot** OR use the "Share Chat" feature with it. It will reply with the group's ID (which typically starts with `-100`). Don't forget to add your new bot to this group so it can send messages.
3. **Crucial step** (for private bot DMs): Telegram bots cannot initiate conversations. You must search for your new bot in Telegram and send it a `/start` message first to authorize it to send you backups.

### Configuring the Extension
1. Open the Pinboard gallery (`Ctrl+B`) and click **Settings**.
2. Expand the **Cloud Backup** section.
3. Paste both your **Bot Token** and **Chat ID**.
4. Test the bot connection using the migration tool or by bookmarking a new post.
5. Choose between **Document** (lossless) or **Photo** (compressed) modes.
   > **Note:** In practice, visible quality loss from Telegram's photo compression is rare. The image file is identical to the original — it just takes a moment longer to load on Telegram's side due to server-side processing.
6. Check the "Auto-backup" toggle to automatically upload images going forward.

### Editing Images (Helper Bot Script)
If an image fails to upload properly or is glitched, you can fix it natively via your Telegram Chat using the included `telegram_bot.js` server.

1. Create a `.env` file in the project folder with your token:
   ```env
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   ```
2. Run the bot server from the terminal:
   ```bash
   node telegram_bot.js
   ```
3. In your Telegram app, **reply** to the glitched message from your bot.
4. Keep the original text empty, attach the **new, correct image**, and type `/edit` in the caption. The bot will instantly replace the media and preserve the original Twitter link text. You can also do `/edit New Caption` to overwrite the text.

### Bot Commands Reference

| Command | Description |
|---|---|
| `/edit` | Reply to a bot message with a new image + `/edit` in the caption to replace broken media. |
| `/edit New Caption` | Replace media AND update the caption text. |
| `/edit -ai` | Append ` \| Feito por IA` to the caption. |
| `/edit -sus` | Append ` \| Possivelmente IA` to the caption. |
| `/edit -s` | Silent mode — auto-deletes the command and success messages after 5s. |
| `/baixar <url>` or `/dl <url>` | Download media from a URL and send to the chat. Supports Instagram (via gallery-dl) and other sites (via yt-dlp). |
| `/baixar <url> -ai` | Download and tag as ` \| Feito por IA`. |
| `/baixar <url> -sus` | Download and tag as ` \| Possivelmente IA`. |
| `/baixar <url> -s` | Silent mode — deletes the command message after completion. |
| `/impersonate` | Reply to a message to repost it as the bot. Supports photos, videos, GIFs, documents, and text. |
| `/impersonate -d` | Also sends the media as a document alongside the normal send. |
| `/search` | Reply to a message containing an Instagram link to find the post's author. The bot sends `@username — <url>` as a new message. |
| `/start` or `/help` | Show help message with all available commands. |

**Flags** can be combined: `/baixar <url> -sus -s` downloads, tags as possibly AI, and runs silently.

## Settings

Accessible from the gallery modal. Collapsible sections:

| Section | Controls |
|---|---|
| **Appearance** | Show/hide user labels, show/hide overlays, grid photo height (150-500px) |
| **Keyboard Shortcuts** | Configurable bindings for gallery, close, settings. Reset to defaults. |
| **Cloud Backup** | Auto-backup toggle, Telegram Bot Token/Chat ID, Document/Photo upload methods, tag filter for selective backup |
| **Automation** | Auto-tag rules configuration |
| **Developer** | Debug mode toggle |

## Storage

All data is stored via `GM_setValue`/`GM_getValue` in the userscript manager.

| Key | Type | Description |
|---|---|---|
| `x_internal_bookmarks` | `object[]` | All bookmark data |
| `x_bookmark_tags` | `string[]` | Tag list with order |
| `x_bookmark_settings` | `object` | All settings |
| `x_bookmark_autotag_rules` | `object[]` | Auto-tag rules |

## Project Structure

```
pinboard/
  src/
    modules/
      manifest.json        Explicit runtime order for all source modules
      bootstrap.js         IIFE, Babel helpers, constants, and shared state
      storage.js           Userscript persistence and normalized local data
      media.js             X media detection and status URL helpers
      routes.js            SPA route watcher and delayed reinjection
      bookmarks.js         Bookmark lookup, tags, modal lifecycle, and UI state
      telegram.js          Telegram validation, uploads, and backup helpers
      downloads.js         Downloads, ZIP generation, and image merging
      tags.js              Tag selector and quick-tag editor
      settings.js          Settings modal and settings controls
      autotag.js           Auto-tag rule editor
      telegram-routes.js   Telegram topic routing UI
      post-actions.js      In-post buttons and bookmark injection
      image-overlays.js    Feed image overlay and viewer helpers
      gallery.js           Gallery shell and modal creation
      video-player.js      Custom gallery video player and fullscreen behavior
      gallery-content.js   Gallery card rendering and dynamic tag positioning
      bulk-actions.js      Selection, bulk actions, and bulk tag editor
      bookmark-details.js  Bookmark detail modal and merged-media view
      edit-links.js        Bookmark media-link editor
      preview.js           Hover preview UI
      init.js              Userscript initialization and feed observer
      backup-scan.js       Periodic Telegram backup scan
      migrations.js        Local data migrations
      floating-button.js   Gallery launcher and X dock placement
      shortcuts.js         Keyboard shortcut handling
      ui-state.cjs         Testable route, scheduling, layout, and cleanup helpers
  scripts/
    build.mjs              Assembles the installable userscript
    watch.mjs              Rebuilds when a source file changes
  tests/
    build.test.cjs         Build determinism and metadata integrity tests
    ui-state.test.cjs      Node regression tests
  pinboard.user.js         Generated single-file userscript for installation
  package.json             Development commands and dynamic userscript metadata/version
  README.md                This file
```

## Development

The repository keeps maintainable source files under `src/`, but Violentmonkey still receives a normal single-file userscript:

```text
package.json ──────────────────┐
src/modules/manifest.json ─────┼─ npm run build ─> pinboard.user.js ─> Violentmonkey
src/modules/*.js + ui-state ───┘
```

`pinboard.user.js` is a generated artifact. Do not edit it directly because the next build will overwrite those edits.

### Editing the userscript

1. Install Node.js 18 or newer.
2. Open a terminal in the `pinboard/` directory.
3. Edit the appropriate source file:
   - `package.json` for the userscript version (`version`), description, and author.
   - `src/modules/routes.js` for SPA navigation and delayed button injection.
   - `src/modules/floating-button.js` for the gallery launcher and X dock placement.
   - `src/modules/gallery.js`, `gallery-content.js`, or `video-player.js` for gallery cards and custom video controls.
   - `src/modules/bookmarks.js`, `post-actions.js`, and `storage.js` for bookmark behavior and in-post controls.
   - `src/modules/telegram.js`, `telegram-routes.js`, or `backup-scan.js` for backup behavior.
   - `src/modules/settings.js`, `tags.js`, or `autotag.js` for the corresponding configuration UI.
   - `src/modules/ui-state.cjs` for shared, testable route visibility, animation-frame scheduling, player layout, size observation, and cleanup helpers.
   - `src/modules/manifest.json` only when adding, removing, or reordering a module. Runtime order matters because modules deliberately share one userscript scope.
4. Add or update tests under `tests/` for every behavior change.
5. Run `npm run check` before considering the change complete.

No dependency installation is currently required: the build and test suite use Node.js built-ins.

### Build commands

| Command | Purpose |
|---|---|
| `npm run build` | Assemble `src/` into the installable `pinboard.user.js`. |
| `npm run watch` | Watch `src/` and rebuild `pinboard.user.js` after each save. |
| `npm test` | Run the Node regression suite. |
| `npm run check` | Run tests, rebuild the userscript, and validate its JavaScript syntax. |
| `node --check pinboard.user.js` | Validate only the generated userscript syntax. |

The build reads `src/modules/manifest.json`, concatenates modules in that exact order, injects browser-safe helpers from `ui-state.cjs`, and produces deterministic LF output. The final artifact is one standard userscript; modules share its original IIFE scope, so this migration preserves existing runtime behavior without the risks of a wholesale ES-module rewrite.

Most existing visual styles intentionally remain near the UI code that uses them as inline JavaScript styles. Extracting them to a shared `styles.css` is a separate visual refactor and is not required for the safe module split.

### Live development with Violentmonkey

1. Install the generated `pinboard.user.js` in Violentmonkey.
2. Enable **Track external edits** / **Acompanhar edições externas** for the script.
3. Start the watcher:

   ```bash
   npm run watch
   ```

4. Edit files under `src/` and save them.
5. Wait for the terminal to print `Built pinboard.user.js`.
6. Reload the X tab to run the new build.

If external edit tracking is unavailable, run `npm run build` and reinstall/update `pinboard.user.js` manually in the userscript manager.

### Release checklist

1. Update `version` in `package.json`. The README badge and generated userscript header read `package.json` automatically on build.
2. Run `npm run check`.
3. Test the generated file in both Chromium/Brave and Firefox when changing X selectors, media handling, or fullscreen behavior.
4. Commit both the source files and the generated `pinboard.user.js`.

Additional notes:

- The script uses `GM_xmlhttpRequest` for cross-origin API requests to Telegram.
- Image quality URLs use X's `pbs.twimg.com` CDN with `name=4096x4096`.

## Known Limitations

- When X changes its DOM structure, selectors may need updates.
- Bookmarks are stored locally per browser/profile — no cross-device sync (use Telegram backup for image preservation).
- Large bookmark collections (1000+) may cause slower gallery rendering.
- Telegram imposes a 20MB limit for bot uploads via GM_xmlhttpRequest, though X images rarely exceed this.
