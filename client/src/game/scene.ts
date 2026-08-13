// Style reminder: Babylon renders a calm, tactile habitat display; UI chrome stays in React so the canvas never becomes an inaccessible control surface.

import { Engine } from "@babylonjs/core/Engines/engine";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Scene } from "@babylonjs/core/scene";
import type { Pose } from "./types";

const SPRITE_URL = "/manus-storage/sproutmon-sprite-sheet_b581a83a.png";
const HABITAT_URL = "/manus-storage/habitat-texture_7e8a0a1e.png";

export interface GameHandle {
  scene: Scene;
  setPose: (pose: Pose) => void;
  dispose: () => void;
}

export async function createGameScene(engine: Engine, canvas: HTMLCanvasElement): Promise<GameHandle> {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.749, 0.898, 0.831, 1);
  const camera = new FreeCamera("habitat-camera", new Vector3(0, 0, -10), scene);
  camera.setTarget(Vector3.Zero());
  camera.mode = 1;
  camera.orthoLeft = -5;
  camera.orthoRight = 5;
  camera.orthoTop = 3.4;
  camera.orthoBottom = -3.4;

  const background = MeshBuilder.CreatePlane("habitat-background", { width: 10, height: 6.8 }, scene);
  const backgroundMaterial = new StandardMaterial("habitat-material", scene);
  const backgroundTexture = new Texture(HABITAT_URL, scene, true, false);
  backgroundTexture.uScale = 3;
  backgroundTexture.vScale = 2;
  backgroundMaterial.diffuseColor = new Color3(0.34, 0.68, 0.60);
  backgroundMaterial.backFaceCulling = false;
  background.material = backgroundMaterial;
  background.position.z = 1;

  const textureOverlay = MeshBuilder.CreatePlane("habitat-signal-texture", { width: 10, height: 6.8 }, scene);
  const textureMaterial = new StandardMaterial("habitat-texture-material", scene);
  textureMaterial.diffuseTexture = backgroundTexture;
  textureMaterial.alpha = 0.14;
  textureMaterial.backFaceCulling = false;
  textureOverlay.material = textureMaterial;
  textureOverlay.position.z = 0.75;

  const platform = MeshBuilder.CreateDisc("habitat-platform", { radius: 2.7, tessellation: 48 }, scene);
  const platformMaterial = new StandardMaterial("platform-material", scene);
  platformMaterial.diffuseColor = new Color3(0.55, 0.83, 0.72);
  platformMaterial.alpha = 0.72;
  platform.material = platformMaterial;
  platform.scaling.y = 0.28;
  platform.position.y = -1.82;
  platform.position.z = 0.4;

  const creature = MeshBuilder.CreatePlane("sproutmon", { width: 3.35, height: 3.35 }, scene);
  const creatureMaterial = new StandardMaterial("sproutmon-material", scene);
  const spriteTexture = new Texture(SPRITE_URL, scene, true, false);
  spriteTexture.hasAlpha = true;
  spriteTexture.uScale = 0.25;
  spriteTexture.vScale = 0.5;
  creatureMaterial.diffuseTexture = spriteTexture;
  creatureMaterial.opacityTexture = spriteTexture;
  creatureMaterial.emissiveColor = new Color3(0.08, 0.12, 0.11);
  creatureMaterial.backFaceCulling = false;
  creature.material = creatureMaterial;
  creature.position.y = -0.2;
  creature.position.z = -0.4;

  let pose: Pose = "idle";
  let poseUntil = 0;
  let idleTime = 0;
  const frameForPose: Record<Pose, [number, number]> = {
    idle: [0, 0],
    happy: [2, 0],
    focused: [3, 0],
    sleep: [0, 1],
    victory: [2, 1],
  };

  const setPose = (next: Pose) => {
    pose = next;
    poseUntil = performance.now() + (next === "idle" ? 0 : 1100);
    const [column, row] = frameForPose[next];
    spriteTexture.uOffset = column * 0.25;
    spriteTexture.vOffset = row * 0.5;
  };

  const renderObserver = scene.onBeforeRenderObservable.add(() => {
    const delta = engine.getDeltaTime() / 1000;
    idleTime += delta;
    if (pose !== "sleep" && performance.now() > poseUntil && pose !== "idle") setPose("idle");
    creature.position.y = -0.2 + Math.sin(idleTime * 2.1) * (pose === "sleep" ? 0.025 : 0.07);
    if (pose === "happy" || pose === "victory") creature.rotation.z = Math.sin(idleTime * 10) * 0.035;
    else creature.rotation.z *= 0.86;
  });

  const dispose = () => {
    if (renderObserver) scene.onBeforeRenderObservable.remove(renderObserver);
    scene.dispose();
    void canvas;
  };

  return { scene, setPose, dispose };
}
