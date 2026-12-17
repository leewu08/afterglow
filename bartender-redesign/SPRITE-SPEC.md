# Bartender redesign — sprite specification v0.5

2026-12-17 · independent experimental branch

- Reference: reference.png, derived from the newly approved four-view concept. Existing sprites are not replaced.
- PNG: 256×128 atlas, four 64×128 cells in order front, left, right, back. Character height 120 px; top y=4, bottom exclusive y=124. Anchor (32,124) in cell coordinates.
- Dark purple hair and bun, cream rolled sleeves, dark vest and trousers, burgundy tie. Preserve face, silhouette, head size, limb lengths and costume across motions.
- Use the atlas palette, hard alpha, nearest-neighbor scaling. Do not redraw with a different style. No props or shadows baked into character.
- Idle faces front; walking is side-on, arms swing naturally; carrying is separate. Hands and props use per-frame attachment coordinates. Keep ground anchor stable; avoid duplicated limbs.
- First milestone: idle and empty-handed walk, reviewed in isolation before carry and manufacturing. No existing app integration yet.
- Reference is a normalized derivative (24-color indexed PNG); full-resolution generated concept is not in this commit.

## Motion atlas v0.4
- motions.png: 512×256, 64×128 cells. Row 0: idle 4 frames; row 1: right walk 8 frames. Unused cells transparent.
- Only right-facing lateral motion art is stored by default. Left uses the same frame order with flipX=true; the 4-direction reference.png is unchanged. Asymmetric actions may use dedicated art when necessary.

## Carry motion v0.5
- Atlas 512×384. Existing rows 0–1 unchanged. Row 2 contains eight right-facing carry frames; left mirrors them. Carry idle reuses frame 0.
- Bottle remains independent of sprite art. Per-frame hand anchor in cell pixels; flip maps x to 63-x. Review draws a test bottle and preserves carry stance when movement keys are released. Anchor coordinates and gait are provisional pending visual approval.

## Reach pose candidate v0.11
- Preserve user-approved v0.10 gait. Use PNG-only actor poses at runtime. Side-facing interactions have a right-facing source and mirror for left; rear-facing interactions have dedicated art.
- Reach atlas 576×256: 2 rows × 6 cells, 96×128 each, foot anchor (40,124), separate per-pose hand anchors in reach-poses-v011.json. Ground height remains fixed. Contact tolerance 3px for this candidate; reject unsupported heights instead of stretching limbs or moving actor vertically.
- Current poses are endpoints only and require visual approval plus drawn transition frames before production integration.

## Reach pose candidate v0.12
- Rear row replaced: hands reach forward into scene, partially or fully occluded. Hidden hands use projected grip metadata (not a visible pixel). Side row unchanged. Atlas dimensions unchanged. Contact tolerance 14px, approximate nearest-pose contact; reject outside range. Mock furniture orientation determines facing. No runtime limb drawing.

## Reach transition candidate v0.13
- Keep v0.12 endpoint and v0.10 gait art unchanged. Intermediate atlas 768×512, 8×4 cells of 96×128, 32 PNG frames, 85ms nominal duration. Metadata defines directed endpoint edges and intermediate fractions; reverse uses same frames in reverse order. Grip anchors interpolated as metadata; no runtime actor deformation. Rear turn remains discrete and requires dedicated rotation art if visual review demands it.

## Furniture Lab v0.14
- Keep v0.13 sprite payloads unchanged. Main SVG furniture assets retain local coordinates. Shelf support points transformed through position, scale and optional side shear; actor orientation follows furniture opening, side stand clearance checked. 14px approximate grip retained. Placed item stores counter slot index. Frontal/side counter capacity 5/2. Test-only foreground corridor and basic overlap rejection; true depth/side art pending.

## Front interaction candidate v0.16
- Separate 768×384 PNG: row 0 six front endpoints, rows 1–2 fourteen intermediate cells, 96×128 cell, foot anchor (40,124). Front pose ids use row=2 logically; physical endpoint row=0. Original side/back/gait atlases unchanged. Front art provisional. foreground_access resolves front actor; wall front_access resolves back. Depth z=-1/1 controls basic layer ordering, not 3D physics. One counter slot reserved for source test bottle.

## Workbench candidate v0.17
- Separate body PNG 112×128, arm atlas 784×2304, 126 cells of 112×128, foot anchor (56,124). Rows group screen-left/right and nine target zones; columns 0–3 idle-to-contact, 3–6 contact-to-hold, reverse for placement. Metadata stores local hand and lean offsets. Independent hands share small upper-body translation; lower body remains fixed in workspace. Approximate contact 15px; nominal ±40px horizontal work range. Existing walking atlas untouched.

## Workbench candidate v0.18
- Same 112×128 cells, 7 columns ×18 rows, body/gait/counter unchanged. New arms PNG and metadata with shoulder3D/elbow3D/hand3D in actor-relative x,height,depth; constant modeled lengths 19 and 20; projection slope 0.36; grip height 72; tabletop height 64. Lean is projected onto shared upper-body translation, feet fixed. Endpoint selection checks shoulder distance and pose errors. Geometry diagram is diagnostic only. Provisional art.
