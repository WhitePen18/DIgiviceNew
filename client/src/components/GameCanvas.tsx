// Style reminder: Pocket Observatory uses a tactile split-shell, navy ink, Signal Cobalt controls, and Action Tangerine feedback. Keep this component asymmetric and hardware-like.

import { useEffect, useMemo, useRef, useState } from "react";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Activity, BatteryCharging, BicepsFlexed, BrainCircuit, ChevronRight, CircleDot, Clock3, Database, Droplets, Egg, Footprints, Gamepad2, HeartPulse, Lightbulb, Moon, ShieldCheck, Sparkles, Trophy, Utensils, Wifi } from "lucide-react";
import { createGameScene, type GameHandle } from "@/game/scene";
import { PetSimulator } from "@/game/simulation";
import type { GameAction, GameSnapshot } from "@/game/types";

const LOGO_URL = "/manus-storage/signal-ring-logo_37133d28.png";

const actionMeta: Record<GameAction, { label: string; key: string; icon: typeof Utensils; caption: string }> = {
  feed: { label: "FEED", key: "F", icon: Utensils, caption: "+ hunger / + weight" },
  train: { label: "TRAIN", key: "T", icon: BicepsFlexed, caption: "run challenge" },
  clean: { label: "CLEAN", key: "C", icon: Droplets, caption: "clear habitat" },
  lightsOut: { label: "LIGHTS", key: "L", icon: Lightbulb, caption: "toggle sleep" },
  battle: { label: "BATTLE", key: "B", icon: ShieldCheck, caption: "test strength" },
};

function Meter({ value, color = "cobalt" }: { value: number; color?: "cobalt" | "orange" | "mint" }) {
  return <span className={`meter meter-${color}`} aria-label={`${value} out of 4`}><span style={{ width: `${(value / 4) * 100}%` }} /></span>;
}

function StatRow({ label, value, icon: Icon, color }: { label: string; value: number; icon: typeof Activity; color?: "cobalt" | "orange" | "mint" }) {
  return <div className="stat-row"><div className="stat-label"><Icon size={14} strokeWidth={2.2} /><span>{label}</span><b>{value}/4</b></div><Meter value={value} color={color} /></div>;
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedRef = useRef(false);
  const simulator = useMemo(() => new PetSimulator(), []);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => simulator.getSnapshot());
  const [dataOpen, setDataOpen] = useState(false);
  const [trainingOpen, setTrainingOpen] = useState(false);
  const [handle, setHandle] = useState<GameHandle | null>(null);
  const demo = new URLSearchParams(window.location.search).has("demo");

  useEffect(() => simulator.subscribe(setSnapshot), [simulator]);

  useEffect(() => {
    const timer = window.setInterval(() => simulator.tick(), 5000);
    return () => window.clearInterval(timer);
  }, [simulator]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || startedRef.current) return;
    startedRef.current = true;
    const engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, adaptToDeviceRatio: true });
    let gameHandle: GameHandle | null = null;
    createGameScene(engine, canvas).then((nextHandle) => {
      gameHandle = nextHandle;
      setHandle(nextHandle);
      nextHandle.setPose(simulator.getSnapshot().state.pose);
      engine.runRenderLoop(() => nextHandle.scene.render());
    });
    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      gameHandle?.dispose();
      engine.dispose();
      startedRef.current = false;
    };
  }, [simulator]);

  useEffect(() => {
    handle?.setPose(snapshot.state.pose);
    if (snapshot.lastAction === "train") setTrainingOpen(true);
    if (snapshot.lastAction !== "train") window.setTimeout(() => setTrainingOpen(false), 850);
  }, [handle, snapshot]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const found = (Object.entries(actionMeta) as [GameAction, (typeof actionMeta)[GameAction]][]).find(([, meta]) => meta.key.toLowerCase() === event.key.toLowerCase());
      if (found) {
        event.preventDefault();
        if (found[0] === "train") setTrainingOpen(true);
        simulator.dispatch(found[0]);
      }
      if (event.key.toLowerCase() === "d") setDataOpen((open) => !open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [simulator]);

  useEffect(() => {
    if (!demo) return;
    const timers = [
      window.setTimeout(() => simulator.dispatch("feed"), 1100),
      window.setTimeout(() => { setTrainingOpen(true); simulator.dispatch("train"); }, 2400),
      window.setTimeout(() => simulator.dispatch("clean"), 3900),
      window.setTimeout(() => setDataOpen(true), 5200),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [demo, simulator]);

  const dispatch = (action: GameAction) => {
    if (action === "train") setTrainingOpen(true);
    simulator.dispatch(action);
  };

  const { state, logs, notice, noticeTone } = snapshot;
  const evolutionReady = state.stage === "Rookie" && state.trainCount >= 20;

  return (
    <main className="device-app">
      <header className="device-topbar">
        <div className="brand-lockup"><img src={LOGO_URL} alt="Digivice New signal ring" /><div><span className="eyebrow">FIELD UNIT 01</span><strong>DIGIVICE <em>NEW</em></strong></div></div>
        <div className="topbar-right"><span className="sync-pill"><Wifi size={13} /> LOCAL SIGNAL</span><span className="clock"><Clock3 size={14} /> {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div>
      </header>

      <section className="device-frame">
        <section className="habitat-side">
          <div className="panel-heading"><div><span className="eyebrow">HABITAT DISPLAY / 01</span><h1>PARTNER SIGNAL</h1></div><span className={`stage-chip stage-${state.stage.toLowerCase()}`}><CircleDot size={13} /> {state.stage}</span></div>
          <div className="habitat-window">
            <canvas ref={canvasRef} className="habitat-canvas" aria-label="Sproutmon habitat display" />
            <div className="screen-ticks" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /></div>
            <div className="partner-fallback" aria-hidden="true"><i className="fallback-leaf" /><i className="fallback-eye fallback-eye-left" /><i className="fallback-eye fallback-eye-right" /><i className="fallback-foot fallback-foot-left" /><i className="fallback-foot fallback-foot-right" /></div>
            <div className="habitat-overlay habitat-overlay-top"><span>SPECIES / {state.species.toUpperCase()}</span><span>AGE / {state.ageDays.toFixed(1)}D</span></div>
            <div className="habitat-overlay habitat-overlay-bottom"><span className="signal-led"><i /> SIGNAL ACTIVE</span><span>WEIGHT / {state.weight} KG</span></div>
            {state.poop > 0 && <div className="poop-dots" aria-label={`${state.poop} habitat messes`}>{Array.from({ length: state.poop }).map((_, index) => <span key={index}>●</span>)}</div>}
            {state.sleeping && <div className="sleep-lens"><Moon size={18} /> SLEEP CYCLE</div>}
          </div>
          <div className="habitat-footer"><div className={`notice notice-${noticeTone}`}><span className="notice-dot" />{notice}</div><span className="save-state"><Database size={13} /> AUTO-SAVE READY</span></div>

          <div className="vitals-panel">
            <div className="section-kicker"><span>LIVE VITALS</span><span>MAX 04</span></div>
            <StatRow label="HUNGER" value={state.hunger} icon={Utensils} color="orange" />
            <StatRow label="ENERGY" value={state.energy} icon={BatteryCharging} color="mint" />
            <StatRow label="STRENGTH" value={state.strength} icon={BicepsFlexed} color="cobalt" />
          </div>
        </section>

        <aside className="control-side">
          <div className="control-heading"><span className="eyebrow">CARETAKER COMMANDS</span><span className="command-count">06 / 06</span></div>
          <div className="console-stamp"><img src={LOGO_URL} alt="" /><span>FIELD SPECIMEN<br /><b>DN / 01</b></span><CircleDot size={13} /></div>
          <div className="control-list">
            {(Object.keys(actionMeta) as GameAction[]).map((action) => {
              const meta = actionMeta[action];
              const Icon = meta.icon;
              return <button key={action} className={`command-button command-${action}`} onClick={() => dispatch(action)} aria-label={`${meta.label}: ${meta.caption}`}><span className="command-icon"><Icon size={17} /></span><span className="command-copy"><b>{meta.label}</b><small>{meta.caption}</small></span><kbd>{meta.key}</kbd><ChevronRight className="command-arrow" size={16} /></button>;
            })}
            <button className={`command-button command-data ${dataOpen ? "is-active" : ""}`} onClick={() => setDataOpen((open) => !open)} aria-expanded={dataOpen}><span className="command-icon"><Database size={17} /></span><span className="command-copy"><b>DATA</b><small>open field log</small></span><kbd>D</kbd><ChevronRight className="command-arrow" size={16} /></button>
          </div>
          <div className="control-spacer" />
          <div className="micro-card"><span className="eyebrow">NEXT CHECKPOINT</span><strong>{evolutionReady ? "EVOLUTION READY" : `${Math.max(0, 20 - state.trainCount)} TRAINING LOOPS`}</strong><div className="checkpoint-bar"><i style={{ width: `${Math.min(100, (state.trainCount / 20) * 100)}%` }} /></div><small>{state.careMistakes} care mistakes · {state.winRate}% win rate</small></div>
          <div className="hardware-mark"><Sparkles size={13} /> KEEP THE SIGNAL ALIVE</div>
        </aside>
      </section>

      <section className="log-rail"><div className="log-title"><Activity size={15} /><span>CARETAKER LOG</span></div><div className="log-items">{logs.slice(0, 4).map((entry) => <span key={entry.id} className={`log-item log-${entry.tone}`}><b>{entry.time}</b>{entry.message}</span>)}</div><span className="log-live"><i /> LIVE</span></section>

      {(dataOpen || trainingOpen) && <div className="overlay-drawer" role="dialog" aria-label={dataOpen ? "Digivice data" : "Training challenge"}>
        {dataOpen && <div className="drawer-card"><button className="drawer-close" onClick={() => setDataOpen(false)} aria-label="Close data panel">×</button><span className="eyebrow">FIELD DATA / READOUT</span><h2>PARTNER PROFILE</h2><div className="profile-row"><div className="profile-badge"><HeartPulse size={20} /><strong>{state.name}</strong><small>{state.species}</small></div><div className="profile-stats"><span><b>{state.ageDays.toFixed(1)}</b> AGE DAYS</span><span><b>{state.trainCount}</b> TRAIN LOOPS</span><span><b>{state.careMistakes}</b> CARE MISTAKES</span><span><b>{state.winRate}%</b> WIN RATE</span></div></div><div className="evolution-readout"><div className="evolution-head"><span>EVOLUTION PATH</span><b>{evolutionReady ? "READY" : "LOCKED"}</b></div><div className="evo-nodes"><div className="evo-node is-done"><Egg size={16} /><span>SPROUTMON</span></div><div className="evo-line is-done" /><div className={`evo-node ${state.stage === "Rookie" ? "is-current" : "is-done"}`}><Footprints size={16} /><span>{state.stage === "Rookie" ? "ROOKIE" : "CRESTMON"}</span></div><div className={`evo-line ${evolutionReady ? "is-done" : ""}`} /><div className="evo-node"><Trophy size={16} /><span>CHAMPION</span></div></div></div></div>}
        {trainingOpen && !dataOpen && <div className="drawer-card training-card"><button className="drawer-close" onClick={() => setTrainingOpen(false)} aria-label="Close training panel">×</button><span className="eyebrow">TRAINING LOOP / 03</span><h2>{snapshot.noticeTone === "success" ? "SIGNAL LOCKED" : "KEEP THE RHYTHM"}</h2><div className="training-visual"><Gamepad2 size={38} /><div className="training-pulses"><i /><i /><i /><i /><i /></div></div><p>One quick loop sharpens the partner signal. The result is registered immediately.</p><button className="drawer-action" onClick={() => { setTrainingOpen(false); dispatch("train"); }}>RUN ANOTHER LOOP <ChevronRight size={16} /></button></div>}
      </div>}
    </main>
  );
}
