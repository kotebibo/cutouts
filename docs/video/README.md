# Demo video

| File | What |
|---|---|
| `cutouts-demo.mp4` | the launch video: 2:30, 1920x1080, 30 fps, H.264, with voiceover, burned-in subtitles and sound effects (AAC, -16 LUFS) |
| `cutouts-demo.srt` | the same subtitles as a file (the phrases the video shows, timed as on screen), for players that add their own; not needed on top of the burned-in ones |
| `map-clip.mp4` | the opening alone, square (1080x1080): all 50,000 tokens forming the map, with its voice line and subtitles, for X |
| `fan-clip.mp4` | Port's funding fan alone, square (1080x1080), with its own voice line and subtitles, for X |
| `narration.md` | the voiceover script, scene by scene |
| `launch/` | the project that makes all of the above |

## How it is made

A product launch video in the "Screen Studio" style: real recordings of the site with a camera that zooms in close and
follows the cursor, cut between motion-graphic screens made for the video. Everything is code (Remotion, React), so the
video can be re-made after any change to the site.

The story runs map first: the map forming, the question it answers, how it is built from CoinGecko data, the site's
map and a group's page, the regulars read from Solana, the token check and who funded the buyers, a token checked
live, and the one command that checks every number.

1. **Data** (`launch/scripts/assets.mjs`, which runs `launch/scripts/map-data.py`): copies what the custom screens show
   from the site: its fonts, the funding fans of Port, MarsCoin and Goku, the regular seen most and its 277 launches,
   Port's first minute, and `public/data/figures.json` (every number a custom screen shows, read from
   `web/lib/facts.json`, the site's data files and the README's CoinGecko call table). The map's dots are every
   token's position in the site's layout (`data/derived/tokens.parquet`), coloured by the site's rule.
2. **Recording** (`launch/scripts/record-raw.mjs`): Playwright drives the local production build in Edge at 1280x720
   with the browser at a device scale factor of 2, and captures Chromium's screencast as 2560x1440 JPEG frames, so
   close-ups stay sharp. No cursor is drawn into the page: every mouse position, click and key press is logged, and the
   video draws the cursor and points the camera from that log. Six takes: home, Port's result, "Who funded them", the
   map, Group 17's page, and a live check. The live take needs the local server with live reads (`cd web && npm run
   preview`, with `SOLANA_RPC_URL` and `COINGECKO_API_KEY` in `.env.local`) and a token launched minutes before
   (`LIVE_TOKEN=<address> npm run record -- live`); its voice line says how old the token was, so change that line in
   `scripts/tts.py` when re-recording it.
3. **Voice** (`launch/scripts/tts.py`): Kokoro v1.0 in full precision (kokoro-onnx), voice `af_heart`, the voice its
   authors grade highest. The model files are read from HyperFrames' cache (`~/.cache/hyperframes/tts`). Word timings
   come from a local faster-whisper pass (`launch/scripts/words.py`), which also checks each line reads back as written.
4. **Sound effects** (`launch/scripts/sfx.py`): synthesized with numpy (whoosh, click, key ticks, pop, chime, riser);
   no samples, nothing to license.
5. **Video** (`launch/src/`): the running order is `src/timeline.js`; each scene lasts its voice line, recordings play
   at whatever speed fills their scene, and each number on a custom screen lands on the word that says it.
6. **Subtitles** (`launch/src/phrases.js`, `launch/src/Captions.tsx`): each line as written (SOL, digits), cut into
   phrases of at most 38 characters (26 in the square clips), each word timed by the transcript. The words still to
   come show faintly, each word pops up as it is said, the word being said takes the accent colour, and numbers are
   set in the display face. The colours follow the background: white type on the navy scenes, navy type on a white
   card on the light scenes, and a navy plate on the screen recordings, which sit higher in a slightly smaller window
   so the subtitles never cover the site.
7. **Render** (`launch/scripts/render.mjs`): Remotion draws the frames and mixes the soundtrack; the system ffmpeg
   encodes them (Remotion's bundled encoder stopped part way on this PC).

## Re-make it

Needs: Node.js 22+, Python 3.11 with `kokoro-onnx` and `faster-whisper`, the analysis environment (`analysis/.venv`,
for the map's dots), Microsoft Edge, ffmpeg on the PATH, and a current build in `web/out` (`cd web &&
SITE_URL=https://cutouts-henna.vercel.app npm run build`). Once:

```
cd docs/video/launch
npm ci
```

Then one command (data, record, voice, sound effects, render):

```
npm run make
```

Or one step at a time: `npm run assets`, `npm run record` (re-record the screens; `npm run record -- map` for one
take), `npm run voice` and `python scripts/words.py` (after changing a line in `scripts/tts.py`), `npm run sfx`,
`npm run render` (`node scripts/render.mjs MapClip` for one composition). `npm run studio` opens Remotion's preview;
`node scripts/stills.mjs` renders one frame per scene to check by eye (`node scripts/stills.mjs Launch built+9` for a
moment in a scene).

## Change the voice

Set `KOKORO_VOICE` (for example `am_michael`, `bf_emma`) or `KOKORO_SPEED` (1.0 is normal) before `npm run voice`, then
run `python scripts/words.py` and `npm run render`.
