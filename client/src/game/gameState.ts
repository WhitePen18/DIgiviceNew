// Style reminder: persistence is intentionally invisible hardware memory—small, deterministic, and never louder than the caretaker log.

import type { PetState } from "./types";

const STORAGE_KEY = "digivice-new-pet-v1";

export const DEFAULT_PET: PetState = {
  name: "Sproutmon",
  species: "Sproutmon",
  stage: "Rookie",
  hunger: 3,
  energy: 3,
  strength: 2,
  weight: 12,
  ageDays: 2.4,
  poop: 0,
  sick: false,
  sleeping: false,
  careMistakes: 0,
  trainCount: 18,
  winRate: 62,
  lastSavedAt: Date.now(),
  pose: "idle",
};

export function loadPet(): PetState {
  if (typeof window === "undefined") return DEFAULT_PET;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PET;
    return clampPet({ ...DEFAULT_PET, ...JSON.parse(raw) });
  } catch {
    return DEFAULT_PET;
  }
}

export function savePet(state: PetState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked in privacy mode; the in-memory loop remains playable.
  }
}

export function clampPet(state: PetState): PetState {
  return {
    ...state,
    hunger: Math.max(0, Math.min(4, Math.round(state.hunger))),
    energy: Math.max(0, Math.min(4, Math.round(state.energy))),
    strength: Math.max(0, Math.min(4, Math.round(state.strength))),
    weight: Math.max(4, Math.min(99, Math.round(state.weight))),
    ageDays: Math.max(0, Math.min(999, state.ageDays)),
    poop: Math.max(0, Math.min(4, Math.round(state.poop))),
    careMistakes: Math.max(0, Math.min(99, Math.round(state.careMistakes))),
    trainCount: Math.max(0, Math.min(999, Math.round(state.trainCount))),
    winRate: Math.max(0, Math.min(100, Math.round(state.winRate))),
  };
}

export function applyOfflineCatchUp(state: PetState, now = Date.now()): { state: PetState; minutes: number; hungerDrops: number; poopAdded: number } {
  const rawMinutes = Math.max(0, Math.floor((now - state.lastSavedAt) / 60_000));
  const minutes = Math.min(rawMinutes, 60 * 24 * 7);
  const hungerDrops = Math.floor(minutes / 30);
  const poopAdded = Math.min(4 - state.poop, Math.floor(minutes / 60));
  const next = clampPet({
    ...state,
    hunger: state.hunger - hungerDrops,
    energy: state.energy - Math.floor(minutes / 45),
    poop: state.poop + poopAdded,
    ageDays: state.ageDays + minutes / (60 * 24),
    careMistakes: state.careMistakes + (state.hunger === 0 && hungerDrops > 0 ? 1 : 0),
    lastSavedAt: now,
  });
  return { state: next, minutes, hungerDrops, poopAdded };
}
