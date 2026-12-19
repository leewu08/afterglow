# Afterglow bartender redesign DEVLOG

## 2026-12-17 — reference v0.1
- Added four-view normalized PNG and sprite specification on bartender-redesign only.
- New data convention: 64×128 cells, 120px character height, anchor (32,124), front/left/right/back.
- No changes or deletions to main app, existing sprites, inventory or simulator.
- Tests: local PNG decode, 256×128 dimensions, all four opaque bounding boxes y=4..123, Git blob hash verified.
- Limitations: full-resolution concept not uploaded; no idle/walk animation yet; runtime/browser tests not applicable to reference-only change.


## 2026-12-17 — Motion Review v0.2
- Added motions.png (512×384, 64×128 cells): idle row 0 frames 0–3, left row 1 frames 0–7, right row 2 frames 0–7. Remaining cells transparent.
- Separated existing generated motion strips by connected alpha components; nearest-neighbor resampling, master palette (23 opaque colors plus transparency), head-center alignment and common foot baseline y=124. No original PNG or main app changes.
- Added review.html: loop playback, speed, manual stepping, direct frame selection, reference comparison, anchor guide, keyboard movement and reset. Movement wraps at stage edges; actual motion toggle supports stationary inspection. Walk frame time 110ms; idle 1400/650/120/650ms; movement speed 45px/s at 1x. These are provisional.
- Tests: PNG dimensions, component/frame count, cell fit and blob SHA verification; Chromium HTML injection at mobile viewport passed load, idle/left/right frame counts, manual frame wrap, keyboard press/release after button focus, stationary mode and no page errors. File URL blocked by environment policy; direct file and deployed page not tested.
- Limitations: independently generated directions may differ in gait phase and proportions; foot sliding and visual smoothness require review. Carry, reach, prop anchors and main integration not implemented.


## 2026-12-17 — Motion Review v0.3
- User approved right walk but found left walk unnatural. Left now renders right row 2 mirrored horizontally, with the same 8-frame order and timing; stage, thumbnails and current frame comparison all use flipX. Original left row 1, reference artwork, idle, right walk and main app preserved unchanged.
- Config: left.row=2, left.flipX=true. No new image data; consumers must honor flipX. Reference comparison continues using original directional reference.
- Tests: JavaScript syntax check passed; Chromium standalone HTML injection verified pixel-for-pixel horizontal reflection of all 8 right frames, thumbnail parity and no page errors.
- Limitations: asymmetric hair or costume details are also mirrored; visual approval and deployed page not tested. Carry and reach remain pending.


## 2026-12-17 — Motion Review v0.4
- Removed unused independent left-walk row from motions.png. Atlas 512×384 → 512×256; unique stored frames 20 → 12. Idle and approved right-walk RGBA pixels unchanged; original 20-frame PNG remains in Git history.
- Config: both walking directions use row 1, left.flipX=true; added atlasSize and uniqueFrameCount. Review page dimensions, frame row mapping and labels updated; timings and controls unchanged. Sprite specification updated.
- Tests: decoded source/new PNG, verified exact retained RGBA pixels and 4+8 nonempty cells, checked config and HTML row/dimension mapping. Browser/deployment retest pending.
- No main app, reference.png or other existing assets changed. Carry/reach still pending; asymmetric details mirror as before.


## 2026-12-17 — Motion Review v0.5
- Added eight right-facing carry frames to row 2; 20 unique stored frames, 512×384 atlas. Existing idle/walk rows preserved pixel-for-pixel in local source comparison. Left carry uses horizontal reflection, carry idle uses frame 0. Original four-view reference unchanged.
- Added independent preview bottle, per-frame hand anchors, carry movement controls and 36px/s provisional speed. Keyboard release retains carried bottle. Config and sprite specification updated.
- Tests: PNG crop and palette normalization; prior two rows pixel equality; JavaScript syntax; Chromium mobile viewport HTML injection verified idle/normal/carry modes, carry keyboard press/release, frame step, reset and no page errors. PNG Git blob hash verified. Deployment untested.
- Limitations: generated carry art, gait and provisional hand anchors require visual approval; pickup/place, collision and main app integration not implemented. Preview bottle is not connected to inventory.


## 2026-12-17 — Motion Review v0.6 TEST (candidate only)
- User identified character design mismatch in v0.5 carry art. Added separate standalone review-v06-test.html with regenerated carry walk 8 and carry idle 4. Original v0.4 idle and walk pixels preserved; v0.5 active review, atlas, config and main app untouched.
- Candidate embedded atlas: 512×512, rows 0 idle, 1 walk, 2 carry walk, 3 carry idle. Same 64×128 cells, palette and ground anchor. Left directions mirror right. Independent bottle visibility toggle and side-by-side original/candidate comparison.
- Tests: exact equality of retained rows; Chromium mobile viewport HTML injection passed all six mode buttons/frame counts, keyboard carry release, prop toggle, step, reset and no page errors. Deployment not tested.
- Limitations: visual design still has differences in hair silhouette and clothing shading; hand anchors provisional. Candidate requires user review before replacing active v0.5. No pickup/place integration.


## 2026-12-17 — Motion Review v0.7 TEST (face lock candidate)
- User reported face still changes in v0.6. Added isolated review-v07-test.html. Replaced first 40 rows of each carry frame with exact approved right-walk RGBA pixels (same index for walk; index 0 for carry idle). Remaining carry art, prop anchors, timing and original idle/walk unchanged. Left mirrors right. Carry idle comparison now uses actual walk head source.
- Tests: exact pixel equality of all 12 head regions, all original idle/walk rows and all remaining carry body rows; PNG dimensions unchanged; Node JavaScript syntax check passed. Browser retest blocked by missing Chromium executable; visual approval and deployment pending.
- Limitations: candidate body/clothing shading and silhouette still differ, shoulder seam and carry gait require review; no production integration. v0.5 active files and v0.6 candidate preserved.


## 2026-12-17 — Motion Review v0.8 TEST (head and leg lock candidate)
- Added independent review-v08-test.html. Carry walk 8 frames reuse exact original right-walk RGBA rows 77–127 at matching frame indices; carry idle 4 frames reuse the same standing right-facing reference lower body rows 77–127. Existing head lock and carry upper region unchanged; ordinary idle/walk rows unchanged. Left directions still mirror right.
- Retains gait phase and elapsed time when switching among 8-frame walking modes. Carry-idle comparison uses standing reference. Embedded atlas remains 512×512 with 64×128 cells and 24 nonempty frames.
- Tests: all 8 walking lower regions and 4 standing lower regions pixel equality; all 12 carry upper regions, original idle/walk rows and foot baseline y=124 verified. Node syntax check passed. Chromium mobile viewport HTML injection passed load, gait phase preservation, right/left lower-body pixel parity, carry key release, 4 idle frames, prop toggle/reset and no page errors.
- Limitations: waist/hip transition above row 77 and upper-body shading still use candidate art and require visual approval. No production integration or deployment verification. Active v0.5 and previous test versions preserved.


## 2026-12-17 — Motion Review v0.9 TEST (original walk base / carrying arm only)
- Added independent review-v09-test.html. Each carry walking frame starts from the corresponding approved ordinary right-walk RGBA frame. Per-frame masks remove visible far arm; the existing v0.8 carrying forearm is composited behind the original body/near arm. A small silhouette-edge correction is allowed at the removal seam. No new image generation. Original idle/walk rows, face, lower body and all pixels outside arm masks unchanged. Carry idle uses standing right-view reference with original walk head and carry forearm. Left mirrors right; gait timing and prop logic retained.
- Tests: exact pixel equality outside arm masks including all walk head and lower body regions; original idle/walk rows unchanged; Node syntax check passed. Chromium mobile viewport injection passed loading, six mode buttons/frame counts, gait phase preservation, pixel-perfect carry reflection, keyboard carry release, reset and no page errors.
- Limitations: arm masks and shoulder/torso seam, prop contact and visual naturalness require user review; no production integration or deployment retest. Prior test versions and active v0.5 preserved.


## 2026-12-17 — Motion Review v0.10 TEST (shared gait redesign)
- Added review-v010-test.html and motions-v010-test.png; previous candidates, active v0.5, reference.png and main app remain unchanged. 512×512 atlas, 64×128 cells, 24 nonempty frames. Rows 0 and 3 (idle/carry idle) unchanged. Walking rows 1–2 reuse original upper RGBA rows 0–74 in phase order [1,0,2,3,4,5,6,7] and share new articulated lower-body pixels. Original trouser palette and shoe art reused; swing and stance alternate with four-frame phase offset. No image regeneration.
- Motion data: local stance ankle x offsets +14,+7,0,-7,-14; swing follows -14,-7,0,+7 with lifted ankle y values; ground baseline 124. Frame duration 110ms and nominal travel 7px/frame (63.636px/s) for both walks. Carry anchors reordered to match reused upper frames. Existing left mirroring and phase continuity preserved. Ordinary walking comparison uses embedded v0.9 walk strip.
- Tests: exact upper-region reuse and identical normal/carry lower pixels; preserved both idle rows and foot baseline y=123 inclusive; Node syntax and Chromium mobile viewport HTML injection passed load, frame count, gait phase continuity, all eight lower-body pixel comparisons and horizontal reflections, carry key release, reset, nominal travel speed and no JS page errors.
- Limitations: sampled foot contact is matched at frame boundaries, not continuous IK; some between-frame sliding, trouser joint/waist seam and upper-arm timing may remain visible. New legs use approximate articulated pixel remapping and need visual approval. No production integration or deployment verification.


## 2026-12-17 — Reach Sprite Lab v0.11 TEST
- User approved v0.10 gait. Added standalone reach-sprite-lab-v011.html, reach-poses-v011.png and reach-poses-v011.json. Prior motion pages, atlases and main app unchanged. Generated 12 endpoint poses (six right-facing, six rear-facing), removed checkerboard, normalized to original palette, reused original walk/rear head pixels and standing reference lower-body pixels where practical. No runtime limb drawing or procedural body deformation.
- New pose atlas: 576×256; six 96×128 cells per row, foot anchor (40,124). Wider cells accommodate extended arms. Each pose has a measured hand anchor. Side-left access uses right-facing art; side-right access mirrors it; front access uses rear art. X approach aligns selected hand point; fixed floor. Target Y selects nearest endpoint, rejects if >3 px away; snap control available. Approved v0.10 ordinary/carry walking reused at 7px/110ms. Pick/place ownership changes only at declared contact within tolerance.
- Tests: Node syntax check; Chromium mobile viewport HTML injection passed all 18 facing/height combinations, rear crouch preview, mirrored pickup→carry→place, zero declared anchor error for exact preset, out-of-range rejection, no page errors. PNG Git blob SHA verified.
- Limitations: 12 static endpoints only, no approach/return in-between art; pose switches and bottle relocation to carry stance are abrupt. Head/shoulder seams, generated clothing shading, bent silhouettes and hand anchors need visual review. Arbitrary Y heights beyond tolerance, collision/occlusion, inventory and main integration remain unimplemented. Deployment untested. Earlier procedural reach experiment not committed.


## 2026-12-17 — Reach Sprite Lab v0.12 TEST
- Added standalone reach-sprite-lab-v012.html, reach-poses-v012.png and reach-poses-v012.json. Replaced rear row only with six forward-reaching rear-facing poses; normalized generated art and reused reference head and standing lower body. Side row pixel-identical, approved v0.10 gait and old versions unchanged. Rear high reaches show arm near head; other reaches use occluded projected grip. Bent and crouched endpoints face away from camera.
- Furniture orientation selector now changes mock furniture shape and actor facing. Rear stand point is horizontally near target. Contact tolerance 14px (Euclidean); nearest height selected, out-of-range rejected. Rear grip may be virtual, no runtime limb drawing. During grab hold item at target until carry transition.
- Tests: exact side-row equality, 18 exact direction/height plans, three approximate pickup/carry/place paths, rear crouch preview, out-of-range rejection, Node syntax and Chromium mobile viewport passed without page errors.
- Limitations: static endpoints only; transitions and handoff to carry still abrupt. Rear silhouette and art require visual approval; mock furniture only, actual assets and collision/occlusion integration pending. Production deployment untested.


## 2026-12-17 — Reach Sprite Lab v0.13 TEST
- User approved v0.12 reach poses. Added independent reach-sprite-lab-v013.html, reach-transitions-v013.png, reach-transitions-v013.json. Existing approved reach, walking and reference images embedded unchanged byte-for-byte. Generated 32 intermediate PNG cells offline using nearest-neighbor source pixel remapping from approved pose pairs; no runtime body deformation. Atlas 768×512, 96×128 cells, 85ms/frame. Intermediate pose quality needs visual approval; some arm silhouette changes remain abrupt.
- State machine now plays reach, contact hold, held retraction, carry, placement approach and empty-hand recovery sequences. Reverse playback reuses frames. Prop starts at target and follows approximate grip metadata, with initial contact offset decaying; rear grip remains occluded/projected. Rear-to-side turn uses a short two-pose transition, not new rotation art. 14px tolerance unchanged. Prior versions and main app unchanged.
- Tests: Node syntax; byte-identical three approved embedded images; Chromium mobile viewport, all 18 direction/height complete pick/carry/place/recovery paths, contact ownership timing, intermediate frame progression, approximate pickup and out-of-range rejection; no JS page errors.
- Limitations: intermediate frames are offline pixel-remap candidates rather than individually hand-drawn art; visual quality, projected hand anchors, rear-to-side turn and prop handoff need review. Mock furniture and lateral locomotion only; collision, actual asset integration and deployment untested.


## 2026-12-17 — Furniture Lab v0.14 TEST
- User accepted v0.13 candidate. Added standalone furniture-lab-v014.html. Four actual main-branch SVG assets embedded byte-for-byte (liquor-cabinet, fridge-base, low cabinet, bar-counter). All four approved character PNG payloads unchanged. No new actor art. Side furniture uses compressed/sheared projection of existing frontal SVG, not dedicated side art.
- Added furniture geometry model, three source furniture with ten local shelf-slot positions, counter slots, orientation-to-facing mapping, nearest-pose 14px contact, fixed foreground walking corridor, side approach clearance, drag and sliders for X, scale and vertical offset, overlap/boundary rejection. Item ownership transfers from source to hand to counter; placed items retain slot index and follow counter movement. Counter capacity five frontal or two side-facing. Mobile zoom option.
- Tests: Node syntax; exact four SVG and four PNG payload comparisons against repo sources; Chromium mobile viewport, 42 full pickup/carry/place paths (10 default slots, 30 orientation/slot combinations, 2 side counter directions), separate multiple-item ownership, source translation/scaling/vertical slot transforms, counter move after placement, overlap rejection, no page errors.
- Limitations: frontal SVG side projection only, simple 2D foreground layering and edit-time furniture overlap checks, not full depth/pathfinding or actor-body collision; no fridge door interaction, actual main inventory integration, save/persistence, true side assets, production deployment. Existing v0.13 and main unchanged.


## 2026-12-17 — Furniture Lab v0.15 TEST (close inspection camera)
- Added standalone furniture-lab-v015.html. No character PNG or furniture SVG changes; all eight image payloads byte-identical. Default camera crops the 900×270 world canvas to 240×218 at y=24; medium 420×250, full 900×270. Rendering and world coordinates remain separate; view pointer coordinates map through the crop. Selected item focus, actor focus, automatic tracking during actions, camera freeze while dragging, furniture selection focuses its available item. No data model changes apart from version metadata and transient camera state. Replaces optional scroll zoom in this candidate only.
- Tests: Node syntax; Chromium 390×844 HTML injection passed three camera modes, item focus, close-view bottle hit testing, ten complete default-slot pickup/carry/place sequences with actor within view during motion, no JS page errors. Browser file:// navigation blocked by environment, so HTML injection used. Local/committed embedded image parity verified.
- Limitations: camera can crop surrounding furniture by design; whole-bar mode is recommended for layout editing. No furniture model substitution, no new art, no production integration or deployment verification. Prior v0.14 and main preserved.


## 2026-12-17 — Furniture Lab v0.16 TEST (four-direction interaction)
- Added furniture-lab-v016.html, front-reach-v016.png and front-reach-v016.json. Existing four PNG and four SVG payloads unchanged. New front-only atlas 768×384, six 96×128 endpoint cells and 14 intermediate cells. Front frames pre-rendered offline from reference art with arm texture remapping, lower-body compression and optical-flow intermediate remapping; no runtime actor deformation. New art is provisional, not user-approved.
- Added foreground_access, actor facing front, furniture z=1 foreground / z=-1 background or side. Foreground projection shifted down 16px; foreground furniture and its stored objects render after actor, with front grip prop overlay during contact. Same-depth overlap rejected, cross-depth overlap allowed. Existing wall frontal orientation still maps to back-facing actor. Fixed corridor and approximate 14px contact retained. Added worktop source test bottle and quick selection button; reserve one worktop slot, four destination slots in frontal mode and one in side mode. Close camera unchanged.
- Tests: Node syntax; Chromium mobile viewport injection passed 11 complete default pickup/carry/place sequences, four orientation choices, same/different-depth overlap tests, front preview and no JS errors. Exact old image payload equality against v0.15 verified before commit.
- Limitations: new front art is an offline pixel-remap prototype; bent knees, hand shape, front-to-side turn and grip handoff require visual approval. Layering is binary, not real 3D/pathfinding; foreground tall cabinets can hide actor; access from opposite side of closed cabinet not physically simulated. Model substitution, door animation, persistence and main integration remain unimplemented. Deployment not verified. Earlier versions preserved.


## 2026-12-17 — Workbench Lab v0.17 TEST (fixed stance, independent hands)
- Added standalone workbench-lab-v017.html, workbench-arms-v017.png, workbench-body-v017.png, workbench-poses-v017.json. Existing versions and main unchanged. v0.10 walking atlas and existing counter SVG reused byte-for-byte. New body layer retains original front reference; offline arm texture remapping produces 126 atlas cells (two hands × nine zones × seven phase frames, 112×128 each). Runtime uses PNG blits and upper-body translation, not live limb drawing. Test art is provisional.
- Workspace: five props, 3×3 projected worktop zones, independent left/right hand ownership, drag/sliders and placement target, pick/hold/release sequence, near/far and two-hand demo. Stance remains fixed for targets within ±40px; beyond that walks to nearest boundary position. Approximate Euclidean contact tolerance 15px avoids zone-boundary gaps; close camera 180×145 and full 440×235. Screen-side hand labels distinguish anatomical sides. No inventory migration.
- Tests: Node syntax; Chromium mobile 390×844 HTML injection, all 18 hand/zone combinations, two-hand demo (2 picks, 2 placements, 0 moves, actor X220 unchanged), out-of-range minimum move (X220→335 for target X375), hand capacity and occupied destination rejection, no page errors. Original embedded gait/counter checked against v0.16. Drag interaction not browser-event automated.
- Limitations: arms are offline remapped pixel art and need visual approval; hand positions approximate, no arm collision/crossing avoidance, simultaneous held props during walking use approximate anchors, front worktop projection and props are test graphics. No pouring, shaking, real inventory, persistence, production integration or deployment verification.


## 2026-12-17 — Workbench Lab v0.18 TEST (common projection and shoulder reach)
- Added standalone workbench-lab-v018.html, workbench-arms-v018.png and workbench-poses-v018.json. Existing body, gait and counter SVG payloads byte-identical. New 126 pre-rendered arm cells use offline projected two-bone geometry; original idle arm pixels retained. No live character limb drawing. Shared oblique projection screenY=footY-height+0.36*depth. Shallow top at height 64, grip height 72, shoulder height 83, upper arm 19, forearm 20. Dimensions are normalized prototype units, not measured anatomy.
- Props now use x,z (depth 8..32) instead of x,screenY; nine pose targets x=-24/0/24 and z=10/20/30. Shoulder distance and projected/3D pose error checked before contact; max arm length 39, screen error 12, planar pose error 13. Minimum necessary horizontal stance shift if unreachable. Depth sliders, inverse projection for dragging, separate side-view coordinate diagram; idle arms rendered behind tabletop. Same dual-hand ownership and fixed feet. No persistence migration because standalone test.
- Tests: Node syntax, Chromium mobile HTML injection: all 18 hand/zone cases, two-hand demo 2 picks/2 placements/0 moves (X220), far target X375 approached at X339, projection/unprojection round trips, held-hand and occupied-place rejection, no page errors. All 126 metadata frames checked for constant 19/20 bone lengths. Prior asset equality checked before commit. Drag browser events not automated.
- Limitations: oblique projection and physical dimensions are approximations; remapped arm art, hand silhouette, layer ordering, cross-arm collisions, and contact offsets require visual review. Bone lengths tested in metadata, not inferred from rendered pixels. Common fixed grip height ignores differing prop grip heights. No pouring, real inventory integration, persistence, deployment verification or main changes.


# Afterglow 개발 이력 추가분 — Grab Lab v0.19.1 TEST

2026-12-17 · 기준 브랜치 bartender-redesign / 2f2f15b (v0.18).

- 신규 독립 HTML 검수판. 로컬 v0.19 전신 PNG 6칸(576×128)을 수정 없이 내장, 원본 정면 차렷 셀과 RGBA 비교 일치. 셀 크기 96×128, 기준 발 앵커 (48,124). PNG SHA-256: 6ac5d9d2d40f67a02b703a7a3d4284040deaebb5ba79ff1e651d77827aedfc41.
- 9구역(좌/중/우 × 가까이/중간/멀리)에서 기존 좌·정면·우측 자세를 재사용. 원본 손 접촉점 수동 지정, 목표 위치와 화면 거리 계산. 허용 오차 기본 9px, 2–15px 조절. 차렷→준비→집기 포즈 순차 표시, 단일/전체 테스트, 초기화 및 접촉점 표시. 실패 시 물건 강제 이동 없음. 발 위치 고정.
- 테스트: Chromium 390×844, 9구역 실행 (5 통과/4 보강 필요), 초기화 중 자동 실행 취소, JavaScript 문법 및 브라우저 오류 없음. 기존 그림을 새로 생성하지 않음.
- 한계: 중간 애니메이션 미제작, 2D 근사 판정만 가능. 실제 손가락 파지·물건 들어 올리기·3D 접촉·양손·제조 미구현. 작업대는 검수용 그래픽.
- 저장소 및 메인 앱 미변경. 사용자 검수 전 로컬 후보로 보존.

## 2026-12-17 · Grab Lab v0.19.2 TEST — 작업대 가림 수정
- 원인: 작업대 뒤에 그린 캐릭터의 상반신을 작업대 위에 다시 합성하면서 몸통과 비활성 팔이 상판 뒤쪽 경계를 침범함.
- 전체 캐릭터 → 불투명 작업대 → 선택된 손 픽셀만 → 물건 및 접촉 표시 순으로 렌더링. 자세별 손 마스크는 기존 PNG의 행별 픽셀 범위를 이용하며 원본 이미지 변경 없음. 차렷 자세는 작업대 위에 재합성하지 않음.
- 9구역 좌표, 접촉점, 판정, 발 위치, 데이터 구조 유지. 원본 PNG SHA-256 v0.19.1과 일치.
- Chromium 390×844 HTML 주입 테스트: 사용 중인 5개 자세의 몸통 및 하체 가림 픽셀, 정면 활성 손 표시, 9구역 판정 일치(5/9 통과), 발 위치 고정 및 JS 오류 없음 확인.
- 한계: 손 마스크 수동 지정, 실제 3D 깊이/파지 및 중간 애니메이션 미구현. 로컬 검수용; GitHub 및 메인 앱 미변경. v0.19.1 보존.

## 2026-12-17 · Grab Lab v0.19.3 TEST — 실패 4구역 보강
- v0.19.2 로컬 후보를 기준으로 신규 독립 HTML 및 PNG 아틀라스(960×128, 96×128 셀 10개) 제작. 기존 6셀 RGBA 그대로 복사. 실패 구역 id 1/6/7/8(가까운 중앙, 먼 좌/중/우)에만 새 전신 프레임 지정. 기존 팔 픽셀의 제한적 오프라인 회전/전단/확대와 기존 몸통 픽셀 복원으로 제작; 신규 캐릭터 생성 없음. 신규 4셀의 y<35, y>=76 영역 원본 차렷과 RGBA 일치 검증. 프레임별 전경 팔 마스크 추가; 몸통은 작업대 뒤에 유지. 목표 좌표 및 허용 오차 9px, 발 앵커 변경 없음.
- Chromium 390×844 독립 HTML 주입 테스트: 9칸 전체 연속 실행 9/9 통과, 기존 5개 plan 객체 완전 일치, 발 위치 (75,127) 고정, 초기화 자동 테스트 취소, 페이지 JS 오류 없음. 신규 구역 오차 12.04→4.12, 10→1, 10.63→4.24, 10→1px. 새 손 앵커의 불투명 픽셀 확인.
- 한계: 화면상 2D 근사 접촉 판정이며 손 파지/물건 운반/중간 프레임 미구현. 신규 팔 변형의 시각적 자연스러움은 사용자 검수 필요(특히 먼 정면 손). 기존 버전 및 저장소/메인 앱 미변경, 검수 전 로컬 후보.

## 2026-12-17 — Grab Lab v0.19.3 approved snapshot
- User accepted the v0.19.3 candidate. Saved the approved standalone HTML and its exact embedded 10-cell PNG on this experimental branch. Earlier local v0.19.1/.2 development entries above describe historical pre-commit state. Main branch unchanged.
- v0.19.4 local candidate adds 24 intermediate frames between unchanged endpoints; not included in this approved snapshot. Nine contact plans unchanged, all 9 passed mobile Chromium; empty-hand return only. Awaiting visual approval of transitions.
