# Memory

## Current decisions

- The visual direction is Pocket Observatory, documented in `ideas.md`.
- The game uses original mock creature naming and visuals rather than copyrighted Digimon artwork.
- The initial project is WebDev `web-static`; no backend is enabled.
- Babylon.js is used only for the habitat rendering layer. React owns the surrounding interface.
- Generated assets live outside the project and are referenced through lifecycle-safe `/manus-storage/...` URLs.

## Verification notes

The first art reference is reserved at `/manus-storage/pocket-observatory-reference_1a1ceee0.png`. Additional generated asset URLs will be appended to `ASSETS.md` after generation.
