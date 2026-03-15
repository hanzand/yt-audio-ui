# YT Audio

A clean, cross-platform desktop UI for **yt-dlp** and **ffmpeg** — focused on extracting high-quality audio from YouTube, SoundCloud, Twitch, and any yt-dlp-supported platform.

## Prerequisites

Install both tools on your system before running the app. The app looks for them on your system PATH.

### yt-dlp

| Platform | Command |
|----------|---------|
| Windows  | `winget install yt-dlp` or `pip install yt-dlp` |
| macOS    | `brew install yt-dlp` or `pip install yt-dlp` |
| Linux    | `pip install yt-dlp` or `sudo apt install yt-dlp` |

### ffmpeg

| Platform | Command |
|----------|---------|
| Windows  | `winget install ffmpeg` or `choco install ffmpeg` |
| macOS    | `brew install ffmpeg` |
| Linux    | `sudo apt install ffmpeg` or `sudo dnf install ffmpeg` |

Verify both are working:
```bash
yt-dlp --version
ffmpeg -version
```

---

## Quick start

```bash
# 1. Unzip the downloaded archive
unzip yt-audio-ui.zip
cd yt-audio-ui

# 2. Install Node dependencies
npm install

# 3. Start in development mode
npm run dev
```

To host on GitHub later, see the **Putting it on GitHub** section below.

---

## Build for distribution

```bash
npm run dist:mac      # → dist-electron/  (.dmg)
npm run dist:win      # → dist-electron/  (.exe installer)
npm run dist:linux    # → dist-electron/  (.AppImage)
npm run dist:web      # → dist-web/       (static files)
```

The packaged app contains only the UI. yt-dlp and ffmpeg must be installed on the target machine.

---

## Putting it on GitHub (optional)

From inside the project folder:

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git push -u origin main
```

After that anyone can clone it with:
```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
cd yt-audio-ui
npm install
npm run dev
```

---

## Web mode (Linux server)

Build with `npm run dist:web` and serve `dist-web/` with any static server. Downloads require a small backend — example Express server:

```js
// server.js
import express from 'express'
import { fetchFormats, downloadAudio } from './electron/ytdlp.js'

const app = express()
app.use(express.json())
app.use(express.static('dist-web'))

app.post('/api/formats', async (req, res) => {
  const result = await fetchFormats(req.body.url)
  res.json(result)
})

app.post('/api/download', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  await downloadAudio(req.body, (progress) => {
    res.write(`data: ${JSON.stringify(progress)}\n\n`)
  })
  res.end()
})

app.listen(3000, () => console.log('Running on http://localhost:3000'))
```

---

## Project structure

```
yt-audio-ui/
├── electron/
│   ├── main.js        Window management, IPC handlers
│   ├── preload.js     Secure contextBridge API
│   ├── ytdlp.js       yt-dlp process manager (fetch formats, download, abort)
│   └── deps.js        System dependency checker
├── src/
│   ├── App.jsx        Root layout, tab navigation
│   ├── App.css        Design system (CSS variables, base styles)
│   ├── main.jsx       React entry point
│   ├── webStub.js     Browser-mode IPC stub
│   ├── components/
│   │   ├── UrlBar.jsx          URL input + fetch trigger
│   │   ├── FormatTable.jsx     -F output table with row selection
│   │   ├── PlaylistPicker.jsx  Track list with per-track checkboxes
│   │   ├── OutputSettings.jsx  Format, quality, folder, embed toggles
│   │   ├── AdSettings.jsx      Platform ads + SponsorBlock chips
│   │   ├── CommandPreview.jsx  Live yt-dlp command display + copy
│   │   ├── DownloadQueue.jsx   Job list with progress bars + log viewer
│   │   └── DepsBar.jsx         Missing dependency warning with install commands
│   ├── hooks/
│   │   └── useDownload.js      Download lifecycle & IPC progress subscription
│   ├── store/
│   │   └── useStore.js         Zustand global state (settings persisted)
│   └── utils/
│       └── command.js          yt-dlp command string builder
├── index.html
├── vite.config.js
├── vite.web.config.js
└── package.json
```

---

## Features

- **Format inspector** — runs `yt-dlp -F` and displays all available streams in a selectable table
- **Playlist support** — detects playlists, lists all tracks, lets you pick individual ones
- **All audio formats** — MP3, AAC, FLAC, WAV, Opus, OGG with VBR or CBR quality control
- **Metadata & thumbnail embedding** — cover art, title, artist, track number written into the file
- **Ad handling:**
  - YouTube pre/mid-roll ads skipped automatically at the stream level
  - SponsorBlock removes sponsor reads, intros, outros, self-promo, interaction reminders, preview segments, and non-music talk
  - Twitch ad-break skipping via `--extractor-args`
- **Download queue** — add multiple jobs, live progress bars, per-job log viewer, abort support
- **Live command preview** — exact yt-dlp command, copyable to clipboard

---

## SponsorBlock categories

| Category | What it removes |
|----------|----------------|
| `sponsor` | Paid sponsor segments |
| `intro` | Intro / title cards |
| `outro` | End cards / outros |
| `selfpromo` | Unpaid self-promotion |
| `interaction` | "Like and subscribe" reminders |
| `preview` | Preview / recap of other content |
| `music_offtopic` | Non-music talking sections in music videos |

---

## License

MIT
