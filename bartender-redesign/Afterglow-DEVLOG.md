# Afterglow bartender redesign DEVLOG

## 2026-12-17 — reference v0.1
- Added four-view normalized PNG and sprite specification on bartender-redesign only.
- New data convention: 64×128 cells, 120px character height, anchor (32,124), front/left/right/back.
- No changes or deletions to main app, existing sprites, inventory or simulator.
- Tests: local PNG decode, 256×128 dimensions, all four opaque bounding boxes y=4..123, Git blob hash verified.
- Limitations: full-resolution concept not uploaded; no idle/walk animation yet; runtime/browser tests not applicable to reference-only change.
