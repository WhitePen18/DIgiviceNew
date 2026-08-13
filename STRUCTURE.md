# Digivice New Structure

## Runtime layering

React is the device frame and accessible control surface. Babylon.js owns the habitat canvas and sprite rendering. Plain TypeScript classes under `client/src/game/` own simulation rules so the game can later be moved behind a server API without coupling gameplay to React components.

## Module map

```text
client/src/
  App.tsx                         route and providers
  pages/Home.tsx                  device shell, panels, action controls
  components/GameCanvas.tsx       Babylon lifecycle bridge
  game/
    types.ts                      enums and state contracts
    gameState.ts                  virtual pet state and local persistence
    simulation.ts                 care actions, elapsed-time catch-up, evolution
    scene.ts                      Babylon habitat and sprite-sheet renderer
    spriteAnimator.ts             frame contract and pose transitions
```

## State vocabulary

`PetState` contains identity (`name`, `species`, `stage`), vitals (`hunger`, `energy`, `strength`), physical values (`weight`, `ageDays`), conditions (`poop`, `sick`, `sleeping`), hidden stats (`careMistakes`, `trainCount`, `winRate`), and `lastSavedAt`.

## Input contract

UI buttons use semantic actions: `feed`, `train`, `clean`, `lightsOut`, `battle`, and `data`. Keyboard shortcuts mirror the command rail: `F`, `T`, `C`, `L`, `B`, and `D`. The simulator receives action requests from React and returns immutable snapshots plus log events.

## Visual contract

The habitat canvas is a bounded 2D orthographic plane with the generated sprite sheet rendered as a crisp billboard-like sprite. The surrounding UI provides status and controls; gameplay rules never query DOM nodes or React state directly.
