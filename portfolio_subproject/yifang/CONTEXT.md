# Yifang portfolio continuation

## 2026-12-14 media layout

The formal H5 route uses the existing home wheel and four ordered project reels. `SelectedWork.vue` owns the index preview and reveals unframed original media behind the title. `FolioRailPage.vue` lays out copy and `FolioProjectRail.vue` keeps the media viewport anchored as the story pages scroll. The rail translates horizontally in landscape and vertically in portrait. Cover, reader and custom diagram layouts have their own components.

`folioReels.ts` owns stills and short film sources. `RenovationFilm.vue` owns the single original MIAOZER video and shares chapter position with the page controller. `renovationStory.ts` owns the ten captions, chapter starts and legacy aliases. New layouts belong to `styles/portfolio-rail.css` and `styles/renovation-film.css`.

All project pages share the Selected work return control. `useFolioPaging.ts` keeps the committed reading stop separate from the visible bounds of consecutive media pages. Check both during a scroll when changing playback, in-page continuation, or movement between media and standalone pages.

Verify playback by observing time advance in the built H5. Image and video posters stay readable under reduced motion or an unavailable media request. Standard previews must serve `public/` in dev or the copied H5 assets after `npm run build:h5`. The notes below describe earlier rounds.

## Current priorities and boundaries

The user's ordered rules from 2026-11-28 apply in this order:

1. Keep changes reversible. Preserve bounded wheel/touch paging, hover inversion, navigation, image preview and reduced-motion behavior.
2. A single-page request must affect only that page. Scope selectors to its project and page ID/component. Do not fix a local issue by editing global page geometry, palettes, typography, or the paging controller.
3. Check portrait and landscape independently, including large CSS viewports. A successful build is not visual acceptance.
4. Approved copy, project sequence and contribution attribution remain authoritative. Do not rewrite them during visual work.
5. Preserve unrelated dirty files and never include local handoffs, credentials or backup folders in public repositories.

## Ownership

- `styles/photolio.css`: Photolio page overrides; portrait cover rules target `.folio-case--photolio .folio-case__cover`. Community carousel sizing targets `#photolio-theme-2` only.
- `DeviceImage.vue`: deliberately shared phone/screen/photo frame. Any change here requires checking the home wheel, Selected Work, MIAOZER and Photolio. Phone bezel scaling is an explicitly authorized shared change; screen/photo treatment stays distinct.
- `PhotolioMedia.vue`: Photolio video, carousel, storage diagram and three screenshots. Preserve the video playback owner and carousel controls.
- `PhotolioVisual.vue`: construction poster, independent phone frame and object hover behavior.
- `useFolioPaging.ts`, `useFolioCursor.ts`, global `foundation` / `case-themes` / `case-opening` styles: do not change for a local composition request.
- Formal portfolio excludes media samples and DesignLab. The separate lab lives at `/?view=lab#/pages/yifang-wang?work=media-samples`.

## Responsive sizing decisions

CSS pixels represent the available layout viewport, not the panel's physical resolution. Browser zoom and OS display scaling affect that viewport. Do not detect browser zoom or devicePixelRatio to compensate; do not tell readers to zoom out.

Phone bezel: size relative to the rendered device itself, with a small-device floor and large-device ceiling. `DeviceImage` owns an inline-size container; its shell uses `clamp(3px, 1.5cqw, 18px)`. Inner radius subtracts the same bezel, preserving concentric corners. The screenshot retains its own aspect ratio. Photos have zero bezel and desktop screens retain their thin edge. Do not put unlike screenshots inside one fixed black aspect-ratio box.

Photolio portrait cover: eyebrow and headline span the grid; brand artwork and lead align in the lower row. Landscape geometry is unchanged. Community carousel uses the remaining flex area with a 48dvh portrait minimum instead of a fixed 340px thumbnail. Large-screen photography should occupy the page, while long text still permits natural continuation.

## Résumé

Current source: `F:\time_slot_files\Yifang Wang_Resume.pdf` (file dated 2026-11-19). Public copy: `/folio-documents/Yifang-Wang-Resume-2026-11-19.pdf`. Both top-bar and About résumé buttons use this file through the PDF reader. Do not fall back to the old DOCX or `/folio-local/resume.pdf`.

## Next round: Archive recommendation (not implemented)

Keep the top navigation Work / Archive / About / Résumé. Make Archive a visual index leading to individual entries, rather than forcing readers through an old PDF with dead hyperlinks. Preserve the four existing groups initially: product communication, conservation stories, technology/public life, launch planning.

Recommended entry structure: a cover image, title/year, exact role and short context; then a curated sequence of photographs, embedded video, article/document pages, and optional original-file download. Build on Photolio's existing image, video, PDF/DOCX and published-space media capabilities. Reuse readers and media resolution, but keep Archive layout and paging independent of the four main cases.

Treat the old portfolio PDF as an inventory/reference document. For each legacy link, record the old URL, the work it identifies, the source file or current replacement, its published Photolio block/asset, and the verified viewer URL. Re-link at the web entry level; PDF hyperlink repair can be an optional later export task. Do not publish guessed replacements or show dead links as live destinations.

Decisions for the next chat: select the works and their order within the four groups; choose each cover and the strongest supporting media; decide public full-text versus excerpts/downloads; decide whether entries should open as dedicated routes or within the existing reader. Recommendation: independent detail routes with shareable URLs and reuse of the existing reader components. Confirm the publishing/API data contract before creating new storage infrastructure.

## Rollback and verification record

Pre-change commit: `388f244`. Source archive and exact pre-change yifang directory: `.local-backups/responsive-20261128/`. Initial unrelated dirty files: README.md, scripts/test-media-and-locale.mjs, src/i18n/index.ts. These belong to separate work.

Never blindly accept all historical layout-lock differences. The lock file contains earlier unaccepted published changes. Review the current task diff separately. Record actual visual checks and limitations below; do not infer full regression coverage from hash checks or a build.

## 2026-11-28 verification status

Implemented: portrait Photolio cover grid; portrait-only community carousel sizing; proportional shared phone bezel and matching inner corner; construction-phone and video-frame thickness; résumé PDF replacement. Build and static diff checks passed. Source PDF and public PDF SHA256 match.

Observed the revised cover at 1080×1920 before final top-alignment adjustment, and the final cover at approximately 390×844. Screenshot: current thread visualizations/photolio-cover-20261128.png. Attempts to switch the preview to 2160×3840 repeatedly caused browser debugger timeouts; recovery to smaller viewports also became unavailable. The five initial baseline measurements were held in the browser session and lost on reset; do not claim a successful before/after comparison.

Incomplete: final 4K portrait and 2K landscape inspection, complete DeviceImage consumer regression, scroll boundary and hover-inversion interaction checks, résumé reader interaction check. Paging and cursor source files are unchanged, but this is not equivalent to interaction verification. Because preserving the current site takes precedence, this iteration has NOT been deployed. Complete these checks before deployment. No true-device/Safari/WeChat claim is made.

For rollback, revert the isolated responsive commit rather than resetting the whole workspace. Keep the three unrelated dirty files listed above. A prior working build has been replaced locally by the new preview; the tracked source archive and yifang directory backup provide the rollback source.

## 2026-11-30 video and feature-page update

Current local workspace includes uncommitted ArchiveCollection/ArchiveReader, LaptopFrame and other device/reader changes from another round. Preserve them. This round's exact starting yifang directory is `.local-backups/media-20261130/yifang`; incremental patch is `.local-backups/media-20261130/changes.patch`. No deployment or commit was performed for this round because a full build contains that separate unpublished work.

- MiaoFeatures uses the existing `folio-theme` structure. Six added features now continue as 02.04–02.09; remove the separate 01/06 counter, category subtitle and header line.
- XiedaoFeatures uses the same heading/body/media hierarchy. 03.01 revision.mp4, 03.02 unchanged x2.png, 03.03 relationships.mp4, new 03.04 plot-structure.mp4. Model exploration is 03.05. New copy describes LOCK, three-act, 起承转合 and outline stages, without adding unverified outcomes.
- XiedaoVideo and useVisibleVideo own native media playback: muted/loop, play when at least 25% visible, pause offscreen or when document hidden. Respect reduced motion. Manual play/pause is available. The shared viewport playback service skips these owned videos.
- BIG uses the same visibility hook; native controls stay enabled so viewers can seek and unmute. Labels are 04.01 and 04.02 with no repeated category subtitle/header line. Its existing LaptopFrame remains.
- Removed the `.folio-chapter` DOM overlay from YifangPortfolio. Do not reinstate the bottom-right black label. Paging and cursor logic were untouched.

Verification: H5 build and asset copy passed. Browser local http://127.0.0.1:18765: observed all three Xiedao videos playing with loop, revision/plot offscreen pause, BIG playing with controls/muted/loop; style image remains x2.png; six Miao codes are 02.04–02.09; overlay count zero. Desktop viewed revision/plot/Miao02.04/BIG; 390×844 viewed plot and forward scrolling, no horizontal overflow. No true-device/Safari/WeChat claim. Native BIG controls enabled; an actual seek drag was not exercised. Screenshot: thread visualizations/xiedao-plot-20261130.png. Ports 7844/7845 were denied by Windows; local server uses 18765.

## 2026-11-30 latest workspace deployed

User explicitly requested deployment via ssh hz, including the latest workspace changes. Frontend source commit 22a493f on codex/portfolio-responsive-20261128. Built H5 and copied assets, deployed to /var/www/photolio-h5 with no deletion of old resources and no folio-local replacement. Backup: /var/backups/photolio/20261130-latest/before.tar.gz. Release archive, manifest.sha256 and stage/live verification logs are in the same directory. All 491 released files matched SHA256; nginx and backend active. No backend or legacy frontend deployment was needed.

Online browser verified plot structure video readyState 4, time advancing to 7.88 seconds; MIAOZER codes 02.04–02.09 and absence of .folio-chapter confirmed. MP4 HEAD200 and Range206 passed. Screenshot: deployed-20261130.png in current thread visualizations. This supersedes the earlier note that the Nov30 updates were local-only.

Rollback entry: extract ./index.html from the before.tar.gz backup to /var/www/photolio-h5/index.html.next and atomically rename to index.html. Old assets are retained.
