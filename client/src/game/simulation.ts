// Style reminder: actions should feel like physical device commands—instant, legible, and always echoed in the caretaker log.

import { applyOfflineCatchUp, clampPet, loadPet, savePet } from "./gameState";
import type { GameAction, GameSnapshot, LogEntry, PetState } from "./types";

const MAX_LOGS = 7;

function clockLabel(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export class PetSimulator {
  private state: PetState;
  private listeners = new Set<(snapshot: GameSnapshot) => void>();
  private logs: LogEntry[] = [];
  private sequence = 0;
  private snapshot: GameSnapshot;

  constructor() {
    const caught = applyOfflineCatchUp(loadPet());
    this.state = caught.state;
    this.snapshot = {
      state: this.state,
      logs: [],
      lastAction: caught.minutes > 0 ? "catchUp" : null,
      notice: caught.minutes > 0 ? `CATCH-UP · ${caught.minutes} MINUTES · -${caught.hungerDrops} HUNGER` : "SIGNAL STABLE",
      noticeTone: caught.minutes > 0 ? "warning" : "neutral",
    };
    this.addLog(caught.minutes > 0 ? `OFFLINE CATCH-UP · ${caught.minutes} MIN` : "SIGNAL LINKED · READY TO CARE", caught.minutes > 0 ? "warning" : "neutral");
  }

  getSnapshot(): GameSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (snapshot: GameSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  dispatch(action: GameAction): void {
    const before = this.state;
    let message = "NO CHANGE";
    let tone: LogEntry["tone"] = "neutral";
    let pose = before.pose;

    if (action === "feed") {
      if (before.sleeping) message = "LIGHTS OUT · WAKE FIRST";
      else if (before.hunger >= 4) message = "HUNGER ALREADY FULL";
      else {
        this.state = clampPet({ ...before, hunger: before.hunger + 1, weight: before.weight + 1, pose: "happy", lastSavedAt: Date.now() });
        message = "FEED REGISTERED · +1 HUNGER";
        tone = "success";
        pose = "happy";
      }
    }

    if (action === "train") {
      if (before.sleeping) message = "LIGHTS OUT · WAKE FIRST";
      else if (before.energy <= 0) message = "ENERGY EMPTY · FEED OR REST";
      else {
        const won = (before.trainCount + before.careMistakes) % 3 !== 1;
        this.state = clampPet({
          ...before,
          energy: before.energy - 1,
          strength: before.strength + (won ? 1 : 0),
          weight: before.weight - 1,
          trainCount: before.trainCount + 1,
          winRate: won ? Math.round((before.winRate * 4 + 100) / 5) : Math.round((before.winRate * 4) / 5),
          pose: won ? "victory" : "focused",
          lastSavedAt: Date.now(),
        });
        message = won ? "TRAINING COMPLETE · +1 STR" : "TRAINING MISSED · KEEP SIGNAL";
        tone = won ? "success" : "warning";
        pose = won ? "victory" : "focused";
      }
    }

    if (action === "clean") {
      if (before.poop === 0 && !before.sick) message = "HABITAT ALREADY CLEAN";
      else {
        this.state = clampPet({ ...before, poop: 0, sick: false, pose: "happy", lastSavedAt: Date.now() });
        message = "HABITAT CLEAN · SICKNESS CLEAR";
        tone = "success";
        pose = "happy";
      }
    }

    if (action === "lightsOut") {
      const sleeping = !before.sleeping;
      this.state = clampPet({ ...before, sleeping, pose: sleeping ? "sleep" : "idle", lastSavedAt: Date.now() });
      message = sleeping ? "LIGHTS OUT · REST CYCLE STARTED" : "LIGHTS ON · SIGNAL RESTORED";
      tone = sleeping ? "neutral" : "success";
      pose = sleeping ? "sleep" : "idle";
    }

    if (action === "battle") {
      const won = before.strength >= 3 && !before.sleeping;
      message = before.sleeping ? "LIGHTS OUT · BATTLE PAUSED" : won ? "BATTLE WON · SIGNAL +1" : "BATTLE LOST · TRAIN MORE";
      tone = won ? "success" : "warning";
      if (!before.sleeping) {
        this.state = clampPet({ ...before, winRate: won ? Math.min(100, before.winRate + 3) : Math.max(0, before.winRate - 2), pose: won ? "victory" : "focused", lastSavedAt: Date.now() });
        pose = won ? "victory" : "focused";
      }
    }

    if (this.state.ageDays >= 3 && this.state.stage === "Rookie" && this.state.trainCount >= 20) {
      const championName = this.state.careMistakes >= 3 ? "Mossdramon" : "Crestmon";
      this.state = clampPet({ ...this.state, stage: "Champion", species: championName, pose: "victory", lastSavedAt: Date.now() });
      message = `EVOLUTION COMPLETE · ${championName.toUpperCase()}`;
      tone = "success";
      pose = "victory";
      this.addLog("EVOLUTION COMPLETE · NEW FORM ONLINE", "success");
    }

    if (this.state === before && message === "NO CHANGE") this.state = before;
    this.state = clampPet({ ...this.state, pose });
    savePet(this.state);
    this.publish(action, message, tone);
  }

  tick(): void {
    const now = Date.now();
    if (now - this.state.lastSavedAt < 60_000) return;
    const caught = applyOfflineCatchUp(this.state, now);
    this.state = caught.state;
    savePet(this.state);
    if (caught.hungerDrops > 0 || caught.poopAdded > 0) {
      this.publish("catchUp", `TIME PULSE · -${caught.hungerDrops} HUNGER · +${caught.poopAdded} POOP`, "warning");
    }
  }

  private addLog(message: string, tone: LogEntry["tone"]): void {
    this.logs = [{ id: ++this.sequence, time: clockLabel(), message, tone }, ...this.logs].slice(0, MAX_LOGS);
  }

  private publish(lastAction: GameSnapshot["lastAction"], notice: string, noticeTone: LogEntry["tone"]): void {
    this.addLog(notice, noticeTone);
    this.snapshot = { state: this.state, logs: this.logs, lastAction, notice, noticeTone };
    this.listeners.forEach((listener) => listener(this.snapshot));
  }
}
