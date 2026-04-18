# Tomo — TODO

Feature roadmap for improving Tomo into a fuller manga reader experience.

---

## Reader (biggest UX wins)

- [x] Long-strip (webtoon) vs paginated mode toggle
- [x] RTL / LTR reading direction
- [x] Double-page spread layout
- [x] Per-page bookmarks + notes
- [x] Resume position persisted per chapter (not just per manga)
- [x] Preload next chapter's first 2 pages
- [x] Zoom / pinch + double-tap to zoom
- [x] Reading progress bar with chapter scrubber (thumbnail preview on hover)
- [x] Auto-hide chrome (header/footer) while reading
- [x] Brightness / sepia / grayscale filters
- [x] Page gap slider
- [x] Tap zones config (left/right/center actions)

## Library

- [ ] Collections / tags ("Reading", "Completed", "On Hold", "Dropped", "Plan to Read")
- [ ] Custom sort (title, last updated, last read, date added, rating)
- [ ] Unread chapter badge on tiles
- [ ] New-chapter notifications
- [ ] Bulk actions (mark read, move collection, remove)
- [ ] CSV / JSON import-export
- [ ] MAL / AniList sync (optional, scoped)
- [ ] Mihon / Tachiyomi backup import

## Discovery

- [ ] Genre / tag filters on search
- [ ] Advanced sort on search (rating, updated, popularity, year)
- [ ] "Continue reading" rail on home (uses `history` table)
- [ ] Similar titles on manga detail (same genre / author)
- [ ] Random manga button
- [ ] Trending / seasonal rails
- [ ] Author / artist pages

## Offline / PWA

- [ ] PWA manifest + icons
- [ ] Service worker (offline shell, image cache)
- [ ] Download manager — cache chapters on demand
- [ ] Storage quota UI (used / available)
- [ ] Auto-evict oldest downloads when near quota

## Polish / UX

- [ ] Command palette (⌘K) — jump to manga, chapter, settings
- [ ] Keyboard shortcut cheat-sheet modal (`?`)
- [ ] Skeleton loaders for all async UI
- [ ] Blurhash / LQIP placeholders on tiles
- [ ] Reading stats page (pages/day, streak, most-read series)
- [ ] Theme variants (paper, ink, sepia, OLED-black)
- [ ] Toast system for actions (added to library, bookmarked, etc.)
- [ ] Empty states with CTA on library/history/search
- [ ] Error boundaries with retry

## Integrations

- [ ] Multi-provider support behind Consumet (MangaDex fallback, MangaHere, etc.)
- [ ] Share-sheet deep links (`tomo://manga/...`)
- [ ] Web Share API on manga detail
- [ ] Cover image CDN proxy with WebP / AVIF conversion

## Infra / Foundations (from project memory)

- [ ] Fill `.env.local` (Neon DATABASE_URL, AUTH_SECRET, Google OAuth)
- [ ] Run `npx drizzle-kit push` to create tables in Neon
- [ ] Deploy Consumet Docker (update `CONSUMET_API_URL`)
- [ ] Wire Upstash Redis for caching
- [ ] Recommendations engine (content-based → collaborative later)

---

## Suggested first sprint (highest ROI)

1. Command palette (⌘K)
2. Long-strip (webtoon) toggle
3. "Continue reading" rail on home
4. Per-chapter resume position
5. PWA manifest + service worker
