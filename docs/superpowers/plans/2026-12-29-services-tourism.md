# Services + Tourism Implementation Plan

**Goal:** Four-service Services page and a photo-led Tourism film, both ending in a one-sentence request.
**Architecture:** Reuse `Film.jsx` (scroll film) and `Ask.jsx` (sentence form). Tourism scenes derive from `content.destinations`; bundled licensed photos live in `public/images/places/` with credits in `src/pilgrim/places.js`.
**Spec:** docs/superpowers/specs/2026-12-29-services-tourism-design.md

## Global Constraints
Existing palette/font only. No invented prices, hotels, car models. No commit/deploy. Old pages stay in the code.

## Review Focus (each has a test or a browser check)
1. Admin disables a destination, or all of them: film and picker still render.
2. Admin replaces a destination photo: new photo shown, old credit gone, no broken opening.
3. `services-main` already stored without limo: limo still offered.
4. Return date before departure; empty free-text place: no `undefined` in the saved request.
5. Reduced motion / 390px / 1366x600: every scene readable.

## Tasks
- [ ] 1 Photos: 8 stills + sky openings + credits (`places.js`). Test: file on disk, licence is CC0/BY/BY-SA/PD, credit present.
- [ ] 2 `Film.jsx`: `given` rows bound to destination fields; geometry lookup for places.
- [ ] 3 `Tourism.jsx` in `src/pilgrim/` + css + route; old page kept.
- [ ] 4 `Services.jsx`: limo request, team section, film scenes; hero text upgrade; menu/admin labels.
- [ ] 5 Verify: tests, build, 390 / 1366x600 / reduced motion / admin preview, request submit on a throwaway data dir.
