// Style reminder: keep simulation contracts compact and tactile; these types power the Pocket Observatory device without coupling gameplay to React.

export type Stage = "Rookie" | "Champion";

export type GameAction =
  | "feed"
  | "train"
  | "clean"
  | "lightsOut"
  | "battle";

export type Pose = "idle" | "happy" | "focused" | "sleep" | "victory";

export interface PetState {
  name: string;
  species: string;
  stage: Stage;
  hunger: number;
  energy: number;
  strength: number;
  weight: number;
  ageDays: number;
  poop: number;
  sick: boolean;
  sleeping: boolean;
  careMistakes: number;
  trainCount: number;
  winRate: number;
  lastSavedAt: number;
  pose: Pose;
}

export interface LogEntry {
  id: number;
  time: string;
  message: string;
  tone: "neutral" | "success" | "warning";
}

export interface GameSnapshot {
  state: PetState;
  logs: LogEntry[];
  lastAction: GameAction | "catchUp" | "evolution" | null;
  notice: string;
  noticeTone: LogEntry["tone"];
}
