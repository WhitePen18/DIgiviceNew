# Game Plan: Digivice New

## Product slice

Digivice New is a playable browser virtual pet prototype built around a tactile two-panel device shell. The first release focuses on a single original mock creature, Sproutmon, with a readable care loop: inspect vitals, feed, train, clean, toggle lights out, play a short training challenge, and evolve through a Rookie-to-Champion path. State persists in `localStorage`, including the last saved timestamp used for offline catch-up.

## Risk Tasks

### 1. Sprite-sheet animation and state handoff
- **Why isolated:** Multi-frame sprite animation can easily show the wrong crop or snap between idle, happy, training, and sleep poses.
- **Approach:** Use a generated sprite sheet with a fixed 4-column frame contract and a small sprite renderer that reads frame metadata, cycles only the active pose, and swaps to a single-frame sleep pose. Keep the creature silhouette large enough for the habitat viewport and use CSS image-rendering for crisp edges.
- **Verify:** Idle loops without clipping; feeding transitions to happy and returns to idle; training transitions to focused and returns to idle; lights out transitions to sleep; reduced-motion mode keeps the correct final pose without rapid frame cycling.

### 2. Time catch-up and care-state transitions
- **Why isolated:** The virtual pet must continue to change while the browser is closed without relying on the user's local clock as the only source of truth.
- **Approach:** Store a `lastSavedAt` timestamp and calculate elapsed minutes on load. Apply deterministic hunger and energy decay in 30-minute quanta, add a poop event every 60 minutes, and increment care mistakes only when hunger reaches zero for a full decay interval. Use a capped catch-up window so an old save cannot create runaway values.
- **Verify:** Reload after changing the stored timestamp; hunger, energy, poop, and care mistakes update deterministically; current values remain clamped; the UI log explicitly reports catch-up results.

## Main Build

Build a responsive React interface with a Babylon.js canvas used as the habitat display and a React control shell around it. The right rail contains care actions and the bottom log strip records state changes. The game includes a daily clock readout, stage label, vitals, stat bars, mini training challenge, evolution preview, and demo mode.

- **Assets needed:** one visual target, one transparent Sproutmon sprite sheet, one transparent signal-ring logo, one subtle device texture, and one optional evolution silhouette strip. The game must use the generated character asset prominently in the habitat.
- **Verify:**
  - All controls are keyboard reachable and have visible focus states.
  - Feed increases hunger and weight; train increases strength and decreases weight; clean clears poop; lights out toggles sleep.
  - Mini training challenge responds to a button press and produces a success or miss outcome.
  - Evolution preview changes at the Rookie threshold and records the branch chosen from care mistakes and training count.
  - UI remains legible on a narrow viewport with no horizontal overflow.
  - Generated assets load without broken URLs or fallback placeholders.
  - Browser console has no runtime errors during capture.
  - Reference consistency: warm ivory shell, navy structure, cobalt signal, tangerine actions, left habitat/right controls.
  - Presentation proof: screenshots of the default view, an active training state, and the status/data panel.

## Delivery boundary

This release is a client-only playable prototype suitable for WebDev static hosting. A Node.js server, MariaDB schema, authenticated accounts, and authoritative server time are documented as the next production phase rather than faked inside the front end.
