# Visual Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Let the content creator change, add and delete any image or text by clicking it on the real site.

**Architecture:** The public pages render through small primitives (`T`, `E`, `Pic`, `Sec`) that look up overrides and, only inside the authenticated preview iframe, carry edit addresses. A bridge script in the iframe turns clicks into messages. The admin owns the draft, undo, autosave and publishing.

**Tech Stack:** React 19, Vite 6, Node HTTP server. No new runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-21-visual-studio-design.md`

## Global Constraints

- Public pages must look identical before any edit is made.
- Nothing reaches visitors except through publish (or an existing schedule).
- Colours: white, `#FFE7CC`, `#EE9421`, `#EFC87D`; black for text. Font IBM Plex Sans Arabic.
- Autosave 2 s after the last change; undo depth 50; longest image side 2000 px, WebP.
- Upload limits: 12 MB image, 45 MB video. Library limit 2000 files.
- UI copy is Egyptian Arabic addressed to a woman, as in the current panel.
- Automated checks use a temporary `DAHMA_DATA_DIR`, never `storage/`.
- The folder is not a Git repository: no commit steps. Backup is `../Aldahma-Content-Studio-backup-2026-12-21`.

## Review Focus

1. A draft with an empty required field: autosave must keep the edit in the browser and name the field.
2. Two sessions saving: the second gets a conflict and keeps its own edits.
3. Pasting formatted text into the page: only plain text is stored.
4. Deleting an uploaded file that is still used by the published site or history: refused by the server.
5. The same photo used twice in one section: changing one must not change the other.

## Data and interfaces

New content fields: `textOverrides{addr:string}`, `imageOverrides{addr:path|''}`, `focus{addr:'x% y%'}`, `hiddenSections{key:true}`, `blocks[{id,place,type,title,text,image,images[],cta,link,enabled}]` with `type` in `split|text|images|cta`. Media items gain optional `album`, `alt`.

Edit addresses: `p|<path>` is stored content (`p|packages#id.name`), `t|<scope>:<hash>` is text written in code, `i|<scope>:<hash>` is an image written in code. An empty override hides the element.

- `src/paths.js`: `getPath(obj,path)`, `setPath(obj,path,value)`, `insertAfter(obj,list,id,item)`, `removeItem(obj,list,id)`, `moveItem(obj,list,id,delta)`
- `src/editable.jsx`: `T`, `E`, `Pic`, `Sec`, `Add`, `Blocks`, `itemAttrs(list,id)`, `useMedia(src,{p,k})`
- `src/edit-bridge.js`: `startBridge()`; posts `dahma:pick`, `dahma:text`, `dahma:act`, `dahma:files`, `dahma:map`
- `src/admin/draft-core.js`: `createHistory(value)`, `record`, `undo`, `redo`, `applyEdit(draft,addr,value)`, `usageOf(content,src)`, `diffContent(a,b)`
- `src/admin/templates.js`: `newItem(list)`, `newBlock(type,place)`

### Task 1: Model, validation, paths

Files: `src/content-model.js`, `src/paths.js`, `server/validation.mjs`, `test/studio.test.mjs`

- [x] Tests: old content upgrades with the new empty fields; valid overrides and blocks round-trip; `__proto__` address, unknown media and unknown block type are rejected; `setPath` changes one item and leaves the input untouched.
- [x] Run `npm test`, see them fail, implement, see them pass.

### Task 2: Draft core and templates

Files: `src/admin/draft-core.js`, `src/admin/templates.js`, same test file

- [x] Tests: undo and redo stop at 50; every `newItem(list)` passes `validateContent`; `usageOf` finds an image in overrides, trips and blocks; `applyEdit` with the original value removes the override; `diffContent` lists changed areas.
- [x] Fail, implement, pass.

### Task 3: Server

Files: `server/index.mjs`, `server/store.mjs`, `server/cloud.mjs`, same test file

- [x] Tests: `PUT ?auto=1` saves without flooding activity; `DELETE /api/admin/media` returns 409 when the file is in draft, published, scheduled or history and 200 otherwise; `GET /api/admin/media/raw` requires a session.
- [x] Fail, implement, pass.

### Task 4: Editable public pages

Files: `src/editable.jsx`, `src/content.js`, `src/ui.jsx`, `src/main.jsx`, `src/pages/*.jsx`

- [x] Capture page text and screenshots of all 16 routes before the change.
- [x] Hand-mark stored content with `E`, `p`, `itemAttrs`, `Add`; codemod fixed text to `T` and `section` to `Sec`.
- [x] Verify text of all routes is unchanged and no duplicate image address exists within a page.

### Task 5: Bridge and studio

Files: `src/edit-bridge.js`, `src/admin/Studio.jsx`, `src/admin/MediaPicker.jsx`

- [x] Browser check: change a text, replace an image here only, add and delete an item, add and delete a section, undo, reload, and see the saved draft.

### Task 6: Shell and dashboard

Files: `src/admin/Admin.jsx`, `Dashboard.jsx`, `Collections.jsx`, `useDraft.js`, `admin.css`

- [x] Browser check: every existing screen still opens and works, at 1440, 768 and 390 px.

### Task 7: Image studio and library

Files: `src/admin/ImageStudio.jsx`, `Library.jsx`

- [x] Browser check: crop, adjust, logo, save as a new file; bulk upload with one bad file; delete unused.

### Task 8: Compare, publish check, Ctrl+K, dark mode

Files: `src/admin/Publish.jsx`, `Palette.jsx`

- [x] Browser check of each, then `npm test` and `npm run build`, then confirm `storage/content.json` is unchanged.

## ما اتغير وقت التنفيذ

- مفيش `DELETE /api/admin/media`: مسح ملف من المكتبة بيتحفظ في المسودة، والملف نفسه بيتمسح بعد يوم لو مفيش مسودة أو نسخة منشورة أو مجدولة أو محفوظة بتستخدمه (`server/media-sweep.mjs`).
- عناوين التعديل بتتراجع بنمط آمن بدل قائمة مفاتيح مشتركة (`server/validation.mjs`).
- اتضاف تبويب «الصور» جوه محرر الموقع للسحب المباشر، وغلاف الفيديو من لقطة منه.
