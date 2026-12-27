# Auden — landing page

Next.js (App Router, TypeScript) landing page for [Auden](https://github.com/Yahel0506/Auden), the Android music player forked from [BitChord](https://github.com/kushagrasinghx/BitChord).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Node 20 or newer.

## Layout

| Path | What it is |
| --- | --- |
| `app/layout.tsx` | Fonts (Inter Tight, Geist Mono via `next/font`), metadata, viewport |
| `app/page.tsx` | The page, section by section |
| `app/globals.css` | All styles; color and font tokens are on `:root` at the top |
| `components/*.tsx` | One component per section, plus `Icons` (the SVG sprite) |
| `components/Installers.tsx` | A download button that opens its installers in the app's alert (native `<dialog>`) |
| `app/get/[file]/route.ts` | Fixed links to the newest Auden Desktop installers |
| `components/Interactions.tsx` | Client component that starts the animations |
| `lib/scene.ts` | Scroll choreography: hero fan, sticky tour phone, parallax |
| `lib/orb.ts` | The ring over the downloads, on every `canvas[data-orb]` |
| `lib/djBanner.ts` | The app's DJ banner: its mesh, its ring and its lines |
| `lib/lyrics.ts` | The synced-lyrics panel, rebuilt from the app's `PlayerLyrics.kt` / `LyricLine.kt` constants |
| `public/icons/` | The services' official artwork and BitChord's logo |
| `public/img/` | App screenshots and the *Nevermind* cover used in the demo |

## Notes

- **Downloads always point at the newest stable release**: `https://github.com/Yahel0506/Auden/releases/latest/download/Auden.apk` (also `Auden_arm64-v8a.apk`, `AudenTV.apk`, `AudenWear.apk`). The repo's Release workflow (`stable-links` job) keeps those fixed-name copies on the latest release.
- **Auden Desktop's files carry their version in the name**, so the page links to `/get/<file>`, which finds the latest [Auden-PC](https://github.com/Yahel0506/Auden-PC/releases) release and redirects to its file. The names come from `artifactName` in that repo's `desktop/electron-builder.yml`; if they change there, change them in the route.
- **The glass** (`.slab` in `app/globals.css`) is the app's own material, without its refraction. The comment there says which value of `GlassMaterial.kt` each CSS value stands for.
- **The services' logos** come from each owner's artwork and are not redrawn or recoloured: YouTube Music and Tidal from Google Play, Spotify from its [design guidelines](https://developer.spotify.com/documentation/design), Apple Music from its [identity guidelines](https://marketing.services.apple/apple-music-identity-guidelines).
- **The platforms section is hidden** until TV, Wear OS and Web are tested. Remove `hidden` from the `<section>` in `components/Platforms.tsx` to show it.
- The lyric word timings for *Lounge Act* are hand-placed, not from a lyrics provider. Only the opening four lines are used.
- *Nevermind* artwork and the *Lounge Act* excerpt © Nirvana / DGC, shown as an example of the app in use.
# auden-web
