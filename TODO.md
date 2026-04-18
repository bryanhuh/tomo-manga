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

- [x] Collections / tags ("Reading", "Completed", "On Hold", "Dropped", "Plan to Read")
- [x] Custom sort (title, date added newest/oldest, title A–Z/Z–A)
- [x] Unread chapter badge on tiles (totalChapters vs chaptersRead from history)
- [ ] New-chapter notifications (requires background jobs / web push — deferred)
- [x] Bulk actions (move collection, remove)
- [x] CSV / JSON import-export
- [ ] MAL / AniList sync (optional, scoped — deferred)
- [ ] Mihon / Tachiyomi backup import (deferred)

## Discovery

- [x] Genre / tag filters on search
- [x] Advanced sort on search (title A–Z / Z–A / relevance, page-level)
- [x] "Continue reading" rail on home (uses `history` table)
- [x] Similar titles on manga detail (same genre / author)
- [x] Random manga button
- [x] Trending / seasonal rails
- [x] Author / artist pages

## Offline / PWA

- [ ] PWA manifest + icons
- [ ] Service worker (offline shell, image cache)
- [ ] Download manager — cache chapters on demand
- [ ] Storage quota UI (used / available)
- [ ] Auto-evict oldest downloads when near quota

## Polish / UX

- [x] Command palette (⌘K) — jump to manga, chapter, settings
- [x] Keyboard shortcut cheat-sheet modal (`?`)
- [x] Skeleton loaders for all async UI
- [x] Blurhash / LQIP placeholders on tiles
- [x] Reading stats page (streak, most-read series, chapters/series counts)
- [x] Theme variants (paper, ink, sepia, OLED-black)
- [x] Toast system for actions (added to library, bookmarked, etc.)
- [x] Empty states with CTA on library/history/search/stats
- [x] Error boundaries with retry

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
