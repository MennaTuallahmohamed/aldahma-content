# Homepage «من النهار لليل» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A preview homepage at `#/home-2027` with one art direction (day → night), a cinematic dawn hero, and redesigned sections. The live `#/` stays untouched.

**Architecture:** Everything new lives in `src/day/`: pure helpers in `model.js` (unit-tested with node:test), section components in JSX, and styles scoped under `.dn-home` with `dn-` class names, so no old global CSS or `wow2.js` reveal selector matches them. Sections still render inside `Slot.Provider value={key+'@home'}` and read the same content paths, so Mariam's dashboard, hidden flags and blocks keep working.

**Tech Stack:** React 19, Vite 6, plain CSS, node:test. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-28-homepage-day-to-night-design.md`

## Global Constraints

- Palette only: #fff, cream #FFE7CC, cream-soft #FFF6EA, orange #EE9421, orange-ink #A85600 (small text on light), gold #EFC87D, black, night #160f08. Font: IBM Plex Sans Arabic. Reem Kufi only for the motto «صدق نرتقي به». No letter-spacing on Arabic.
- Real photos only (`public/real/*`, plus the hotel-room and Hajj photos already used by the site). Never `beach.jpg`, `passport.jpg`, `train-haramain.jpg` or `room-kaaba-view.jpg`.
- No invented numbers, prices, reviews or dates. The pilgrim count comes from the `حاج ومعتمر` stat in `content.home.stats`.
- Motion: one-shot reveals and hover only. The only loop is the hero scene crossfade (7000ms, paused when the tab is hidden). Nothing is pinned and the scroll is never hijacked. With `prefers-reduced-motion` or in edit mode, everything is static and complete.
- Mobile/elderly: body ≥17px, tap targets ≥52px, no hover-only actions.
- No changes to stored content, `content-model.js` migrations, the server, or the admin. No build/deploy/push. No commits unless the user asks.

## Review Focus

1. Mariam hides a section (e.g. `facts`): the preview must skip it, and the page must still read day → night. → `dayOrder` test.
2. Mariam makes an old hidden section visible (e.g. `packages`): it must still appear, before the night chapter, not after the hadith. → `dayOrder` test.
3. Mariam changes the pilgrim stat to 60000: the about-page text and the «لماذا الدهمة» item must show 60,000 / 60 ألف. → `syncCount` tests.
4. Edit mode (`editing=true`): texts must show raw (editable) values, with no dawn overlay and no auto crossfade. → manual check in Task 8.
5. A 360px phone with large system font: no horizontal overflow; the hero CTA stays above the fold. → screenshot check in Task 8 (`scrollWidth === clientWidth`).

---

### Task 1: Pure helpers + count-synced text

**Files:**
- Create: `src/day/model.js`
- Modify: `src/editable.jsx` (add `TCount`)
- Test: `test/home-day.test.mjs`

**Interfaces — Produces:**
- `DAY_LAYOUT: string[]` = `['services','facts','about','stay','tools','why','hadith']`
- `NIGHT: string[]` = `['why','hadith']`
- `dayOrder(sections: {key,visible}[], known: string[]) => string[]`: the visible keys in DAY_LAYOUT order. Other visible keys that are in `known` go just before the first NIGHT key that is present (or at the end).
- `pilgrimCount(stats: {n,label}[]) => number|null`: `n` of the first stat whose label matches `/حاج|معتمر/`.
- `syncCount(text: string, n: number|null) => string`: rewrites "أكثر من <num> حاج". `<num>` is `\d[\d,٬]*` or `\d+ ألف`. The "ألف" style is kept when `n % 1000 === 0`. Otherwise digits use `en-US` grouping. Returns the text unchanged when `n` is falsy or there is no match.
- `TCount({children, n})` in editable.jsx: same address as `T`. When editing it renders `T`. Otherwise it returns `syncCount(override ?? children, n)`.

- [ ] **Step 1: Write the failing tests** in `test/home-day.test.mjs`:
  - `dayOrder` with `redesignSections`-like input `[facts,services,about,tools,stay,why,hadith visible]` → `['services','facts','about','stay','tools','why','hadith']`
  - with `facts` hidden → `facts` absent
  - with `packages` visible too → `[...,'tools','packages','why','hadith']`
  - `syncCount('وخدمة أكثر من 50,000 حاج ومعتمر.', 60000)` → `'وخدمة أكثر من 60,000 حاج ومعتمر.'`
  - `syncCount('أكثر من 50 ألف حاج ومعتمر', 60000)` → `'أكثر من 60 ألف حاج ومعتمر'`
  - `syncCount('أكثر من 50 ألف حاج', 52500)` → `'أكثر من 52,500 حاج'`
  - `syncCount('نص', 60000)` and `syncCount('أكثر من 50,000 حاج', null)` → unchanged
  - `pilgrimCount(freshContent().home.stats)` → `50000`
- [ ] **Step 2:** Run `node --test test/home-day.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `src/day/model.js` and `TCount`.
- [ ] **Step 4:** Run `npm test`. Expected: all pass (29 old + new).

### Task 2: Preview route, page shell, base system

**Files:**
- Create: `src/day/HomeDay.jsx`, `src/day/day.css`
- Modify: `src/main.jsx` (add `'/home-2027': lazy(() => import('./day/HomeDay'))` inside the existing `Suspense` pattern)

**Interfaces:**
- Consumes: `dayOrder`, `DAY_LAYOUT` (Task 1).
- Produces: `HomeDay` (default export) renders `<div className="dn-home">` + `<DayHero/>` + each ordered key in `Slot.Provider` + `<Blocks place={key+'@home'}/>`. The stations chapter `DayStations` renders right after `about` (or after `facts` if `about` is hidden).
- `useDayReveal()` hook: adds `.dn-in` once per `[data-dn]` element via IntersectionObserver. Under reduced motion or edit mode, everything is `.dn-in` immediately.
- `day.css` tokens: `--dn-sp` (section padding `clamp(72px,9vw,128px)`), the `.dn-eyebrow`, `.dn-h2` and `.dn-lead` heading kit, `.dn-btn` sizes, header-over-hero colors via `body:has(.dn-home) .header:not(.solid)`.

- [ ] **Step 1:** Build the shell with placeholder sections.
- [ ] **Step 2:** Verify that `browser.mjs http://localhost:5173/#/home-2027` shows the title «الرئيسية», no console errors, and the section order in the DOM matches `dayOrder`. Check that `#/` is unchanged (same section classes as before: `gate, impact, sv, ab2, tv, jt, tp, rw, why2, hadith`).

### Task 3: Dawn hero

**Files:** Create `src/day/Hero.jsx`, `src/day/hero.css`

- Scenes: `{k:'umrah', src:'real/p1-03.jpg', m:'real/p1-10.jpg', place:'المسجد الحرام، مكة المكرمة'}`, `{k:'madinah', src:'real/p1-06.jpg', m:'real/p3-01.jpg', place:'المسجد النبوي، المدينة المنورة'}`, `{k:'memories', src:'real/p4-12.jpg', m:'real/p4-08.jpg', place:'ضيوفنا في المسجد الحرام'}`. Use `<picture>` with a `(max-width:760px)` source for `m`. Keep `Pic k={'gate-'+k}` so the existing Gate image overrides still apply.
- Copy: `home.title` (trailing comma stripped) as line 1 (700 weight), `home.subtitle` as line 2 (300 weight, cream-gold), CTAs «احجز استشارة مجانية» (WhatsApp) + «اختر رحلتك» (anchor to `#dn-services`, via button + scrollIntoView), the license trust line, the place caption, and a scene picker (buttons, `aria-pressed`).
- Dawn: html class `door` is watched with a MutationObserver. Dawn starts when it is absent: a `.dn-dawn` overlay (night-blue → transparent), a warm horizon glow, a photo filter going from dim/desaturated to normal over ~2.2s, and title lines revealed with a mask.
- Scroll dissolve: a rAF-throttled passive scroll listener sets `--p` = clamp(scrollY / heroHeight, 0, 1) only while the hero is in view. The copy lifts (`translateY(-90px*p)`, fades), the media gets parallax + a slight push-in, and the cream veil rises (`opacity` and `scaleY` from the bottom) into `#FFF6EA`, which is the services background.
- [ ] Verify the screenshots at t=0.3s, 2.5s, and after scrolling 50% and 90% (desktop 1440×900, mobile 390×844). Check reduced motion (`page.emulateMedia({reducedMotion:'reduce'})`): static and complete.

### Task 4: Services, Facts, About

**Files:** Create `src/day/Sections.jsx`, `src/day/sections.css`

- `DayServices` (`Sec k="home-2" id="dn-services"`, keeps the current `T` strings): rows from `services` whose `to` is `/umrah`, `/hajj` or the Madinah title become tall panels (flex accordion on hover/focus on desktop; stacked 16:10 cards on mobile). The rest go in an elegant list with 64px rounded thumbs and hairlines. `Add to="editorialServices"`.
- `DayFacts` (`Sec k="home-1"`): `Pic k="bg"` with `real('p4-10.jpg')` and the same texts. The photo shows bright at the top, and the numbers sit on a dark gradient band at the bottom. Gold `Counter`s, the license number plain, and the caption «ضيوفنا أمام مسجد قباء» from the existing text.
- `DayAbout` (`Sec k="home-about"`): `TCount` story at 300 weight, display size; the motto in Reem Kufi; a collage `p4-01` (tall rect), `p4-02` (small circle), `p1-09` (small rect); link «اعرف قصتنا كاملة».
- [ ] Verify with screenshots on desktop and mobile.

### Task 5: Stations chapter + Stay

**Files:** Modify `src/day/Sections.jsx`, `src/day/sections.css`

- `DayStations` (`Sec k="journey-reel" fixed`, the same `T` strings as `JourneyTimeline`). Desktop: a 16:9 "screen" with the selected station's media (a poster plus a play button that opens `Lightbox` with the video and photos), and a numbered chapter list (button per station, `aria-pressed`). Mobile: a horizontal snap rail plus a «اسحب» hint. Station images: september, p4-06, p2-03, p2-02, p4-13, p4-11, p4-09. Link «كل صور وفيديوهات رحلاتنا» → `#/memories`.
- `DayStay` (`Sec k="home-4"`, `rowsOf('home-stay-rooms', rooms)` and `rowsOf('home-stay', stayPoints)` with the same defaults as `HomeReels.jsx`): the first room in an arch window, the rest in a staggered row with varied heights, `Lightbox` on click, the same two CTAs.
- [ ] Verify with screenshots on desktop and mobile. On the visible page, no image path repeats (an `eval` over the `img.currentSrc` values in `.dn-home`, excluding lightbox/dialog).

### Task 6: Planner experience

**Files:** Create `src/day/Planner.jsx`, `src/day/planner.css`. Modify `src/pages/TripPlanner.jsx` to `export` its constants (`kinds, seasons, budgets, hotels, rooms, prefs, steps, monthLabel, today`) without changing its behavior.

- Same state, steps, summary and `RequestBox build source="home-planner"` as `TripPlanner`. New presentation: a «بطاقة رحلتك» live card (photo per kind: umrah p2-01, hajj arafat-rock, madinah p3-02, tourism sea-real; summary chips filling in as choices are made) beside one big question. Step 1 has 4 photo tiles. The ±counters are 56px. Progress is a gold bar plus «الخطوة ٢ من ٦». Background: the maghrib gradient into night.
- [ ] Verify: a browser script picks عمرة → 2 adults → رمضان → متوسطة → قريب جدًا → sees the packages, the summary and the request box. Screenshots on desktop and mobile.

### Task 7: Night chapter (Why + Hadith)

**Files:** Create `src/day/Night.jsx`, `src/day/night.css`

- `DayWhy` (`Sec k="home-8"`, the same `T` strings): a tall `p1-04` night photo with a gold inset frame, and the `editorialWhy` items in a 2-column list with hairlines and icons. Each summary uses `E view={syncCount(d, n)}`.
- `DayHadith` (`Sec k="shared-1"`, `Pic src="images/madinah-birds.jpg"`): a night sky, the photo as a horizon at the bottom, the hadith large in 300 weight, a single gold ornament, the source, and a quiet CTA.
- [ ] Verify with screenshots on desktop and mobile.

### Task 8: Count sync on the site, full QA, Creative Director pass

**Files:** Modify `src/pages/About.jsx:47` and `src/pages/Landing.jsx` (`AboutBrief`) to use `TCount n={pilgrimCount(content.home.stats)}`.

- [ ] `npm test`: all pass. `npm run build`: succeeds. Delete `dist/` changes only if the build wrote there before (check `git status`).
- [ ] Full-page screenshots on desktop 1440 and mobile 390 and 360: review every section as a Creative Director (rhythm, alignment, spacing, crops, contrast) and fix what's weak.
- [ ] Review Focus items 4 and 5 checked. `#/` unchanged.
