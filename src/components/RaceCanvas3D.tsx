import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MAIN_CIRCUIT, RACERS, RacerProfile } from '../data/gameData';
import {
  buildCartoonBuilding,
  buildCartoonTree,
  buildConeMesh,
  buildFinishArch,
  buildFlagPole,
  buildKartMesh,
  buildQuizGate,
  buildStarMesh,
  buildStartArch,
  createContactShadowTexture,
  createGrassTexture,
  createRoadTexture,
  KartParts,
} from '../three/proceduralAssets';
import { sound } from '../utils/sound';

export interface HudTelemetry {
  speedKmh: number;
  progressPct: number;
  rank: number;
  stars: number;
  turbo: number;
  isBoosting: boolean;
  elapsedSec: number;
}

export interface RaceControlBridge {
  steerLeft: boolean;
  steerRight: boolean;
  brake: boolean;
  requestTurbo: () => void;
  grantQuizBoost: (isCorrect: boolean) => void;
}

interface RaceCanvas3DProps {
  racer: RacerProfile;
  isPaused: boolean;
  isCountdown: boolean;
  autoGas: boolean;
  controlBridgeRef: React.MutableRefObject<RaceControlBridge>;
  onHudUpdate: (hud: HudTelemetry) => void;
  onTriggerQuiz: (gateIndex: number) => void;
  onStarCollected: (totalStars: number) => void;
  onToast: (message: string, tone: 'good' | 'warn') => void;
  onFinishRace: (result: { rank: number; stars: number; elapsedSec: number }) => void;
}

const _camPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function getTrackCenterX(s: number): number {
  return Math.sin(s * 0.01) * 14 + Math.sin(s * 0.004) * 8;
}

function getTrackDerivativeX(s: number): number {
  return 14 * 0.01 * Math.cos(s * 0.01) + 8 * 0.004 * Math.cos(s * 0.004);
}

function getTrackHeightY(s: number): number {
  return Math.sin(s * 0.008) * 1.3;
}

function getTrackDerivativeY(s: number): number {
  return 1.3 * 0.008 * Math.cos(s * 0.008);
}

function buildRoadRibbonGeometry(length: number, halfWidth: number, yOffset: number, step = 4): THREE.BufferGeometry {
  const startS = -35;
  const endS = length + 100;
  const count = Math.floor((endS - startS) / step) + 1;

  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i < count; i++) {
    const s = startS + i * step;
    const cx = getTrackCenterX(s);
    const cy = getTrackHeightY(s) + yOffset;
    const dx = getTrackDerivativeX(s);
    const invLen = 1 / Math.hypot(1, dx);
    const rx = 1 * invLen;
    const rz = dx * invLen;

    const leftIdx = i * 2;
    const rightIdx = i * 2 + 1;

    positions[leftIdx * 3] = cx - rx * halfWidth;
    positions[leftIdx * 3 + 1] = cy;
    positions[leftIdx * 3 + 2] = -s - rz * halfWidth;

    positions[rightIdx * 3] = cx + rx * halfWidth;
    positions[rightIdx * 3 + 1] = cy;
    positions[rightIdx * 3 + 2] = -s + rz * halfWidth;

    const v = s / length;
    uvs[leftIdx * 2] = 0;
    uvs[leftIdx * 2 + 1] = v;
    uvs[rightIdx * 2] = 1;
    uvs[rightIdx * 2 + 1] = v;

    if (i < count - 1) {
      const a = leftIdx;
      const b = rightIdx;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const RaceCanvas3D: React.FC<RaceCanvas3DProps> = ({
  racer,
  isPaused,
  isCountdown,
  autoGas,
  controlBridgeRef,
  onHudUpdate,
  onTriggerQuiz,
  onStarCollected,
  onToast,
  onFinishRace,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const pausedRef = useRef(isPaused);
  const countdownRef = useRef(isCountdown);
  const autoGasRef = useRef(autoGas);
  const callbacksRef = useRef({ onHudUpdate, onTriggerQuiz, onStarCollected, onToast, onFinishRace });

  pausedRef.current = isPaused;
  countdownRef.current = isCountdown;
  autoGasRef.current = autoGas;
  callbacksRef.current = { onHudUpdate, onTriggerQuiz, onStarCollected, onToast, onFinishRace };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const circuit = MAIN_CIRCUIT;

    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(circuit.skyColorHex);
    scene.fog = new THREE.FogExp2(circuit.fogColorHex, 0.004);

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.2,
      460,
    );

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x15803d, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    sunLight.position.set(35, 65, 25);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 160;
    sunLight.shadow.camera.left = -45;
    sunLight.shadow.camera.right = 45;
    sunLight.shadow.camera.top = 45;
    sunLight.shadow.camera.bottom = -45;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const roadTex = createRoadTexture(circuit.roadColorHex, circuit.kerbA, circuit.kerbB);
    roadTex.anisotropy = maxAniso;
    roadTex.repeat.set(1, 95);
    const grassTex = createGrassTexture(circuit.grassColorHex);
    grassTex.anisotropy = maxAniso;
    const shadowTex = createContactShadowTexture();

    const roadGeo = buildRoadRibbonGeometry(circuit.trackLength, 7.2, 0.02, 4);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.78,
      metalness: 0.05,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    const grassGeo = buildRoadRibbonGeometry(circuit.trackLength, 95, -0.14, 8);
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.92,
      metalness: 0,
    });
    const grassMesh = new THREE.Mesh(grassGeo, grassMat);
    grassMesh.receiveShadow = true;
    scene.add(grassMesh);

    // Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
    const cloudGroup = new THREE.Group();
    const cloudPuffGeo = new THREE.SphereGeometry(4.5, 12, 10);
    for (let i = 0; i < 24; i++) {
      const c = new THREE.Group();
      const s = 35 + i * 82;
      const side = i % 2 === 0 ? -1 : 1;
      c.position.set(getTrackCenterX(s) + side * (28 + (i % 3) * 16), 25 + (i % 4) * 5, -s);
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
        puff.position.set((p - 1) * 4.2, p === 1 ? 1.5 : 0, 0);
        puff.scale.setScalar(p === 1 ? 1.25 : 0.9);
        c.add(puff);
      }
      cloudGroup.add(c);
    }
    scene.add(cloudGroup);

    // Scenery: Trees, Buildings, Merah-Putih Flags
    const sceneryGroup = new THREE.Group();
    for (let s = 20; s < circuit.trackLength + 30; s += 26) {
      const cx = getTrackCenterX(s);
      const cy = getTrackHeightY(s);
      const dx = getTrackDerivativeX(s);
      const yaw = Math.atan2(-dx, 1);

      [-1, 1].forEach((side, idx) => {
        const treeOffset = side * (11.5 + ((s * 7) % 7));
        const tree = buildCartoonTree(s + side);
        tree.position.set(cx + treeOffset, cy - 0.14, -s);
        tree.scale.setScalar(0.88 + ((s % 5) * 0.06));
        sceneryGroup.add(tree);

        if (s % 78 === 20) {
          const building = buildCartoonBuilding(s + idx);
          building.position.set(cx + side * 23, cy - 0.14, -s - 10);
          building.rotation.y = yaw + (side === 1 ? -Math.PI / 2 : Math.PI / 2);
          sceneryGroup.add(building);
        }

        if (s % 52 === 20) {
          const flag = buildFlagPole();
          flag.position.set(cx + side * 8.6, cy - 0.05, -s - 8);
          flag.rotation.y = yaw + (side === 1 ? Math.PI : 0);
          sceneryGroup.add(flag);
        }
      });
    }
    scene.add(sceneryGroup);

    // Start Arch at s = 12
    const startArch = buildStartArch();
    startArch.position.set(getTrackCenterX(12), getTrackHeightY(12), -12);
    startArch.rotation.y = Math.atan2(-getTrackDerivativeX(12), 1);
    scene.add(startArch);

    // Collectible Stars
    interface StarItem {
      mesh: THREE.Group;
      s: number;
      laneX: number;
      collected: boolean;
    }
    const stars: StarItem[] = [];
    const starStep = circuit.trackLength / 42;
    for (let i = 1; i <= 40; i++) {
      const s = i * starStep + 22;
      if (s > circuit.trackLength - 25) continue;
      const laneX = Math.sin(i * 1.15) * 4.2;
      const starMesh = buildStarMesh();
      starMesh.position.set(getTrackCenterX(s) + laneX, getTrackHeightY(s) + 1.1, -s);
      scene.add(starMesh);
      stars.push({ mesh: starMesh, s, laneX, collected: false });
    }

    // Traffic Cones
    interface ConeItem {
      mesh: THREE.Group;
      s: number;
      laneX: number;
      hit: boolean;
    }
    const cones: ConeItem[] = [];
    const coneStep = circuit.trackLength / 18;
    for (let i = 1; i <= 16; i++) {
      const s = i * coneStep + 52;
      if (s > circuit.trackLength - 40) continue;
      const laneX = i % 3 === 0 ? -3.6 : i % 3 === 1 ? 3.6 : 0.6;
      const coneMesh = buildConeMesh();
      coneMesh.position.set(getTrackCenterX(s) + laneX, getTrackHeightY(s), -s);
      scene.add(coneMesh);
      cones.push({ mesh: coneMesh, s, laneX, hit: false });
    }

    // 20 Quiz Gates evenly spaced from s=90 to s=1815
    interface QuizGateItem {
      mesh: THREE.Group;
      s: number;
      index: number;
      triggered: boolean;
    }
    const quizGates: QuizGateItem[] = [];
    for (let i = 0; i < circuit.quizCount; i++) {
      const frac = 0.05 + (i * 0.9) / Math.max(1, circuit.quizCount - 1);
      const s = Math.round(circuit.trackLength * frac);
      const gateMesh = buildQuizGate(i + 1, racer.accentHex);
      gateMesh.position.set(getTrackCenterX(s), getTrackHeightY(s), -s);
      gateMesh.rotation.y = Math.atan2(-getTrackDerivativeX(s), 1);
      scene.add(gateMesh);
      quizGates.push({ mesh: gateMesh, s, index: i, triggered: false });
    }

    // Finish Arch
    const finishArch = buildFinishArch();
    finishArch.position.set(getTrackCenterX(circuit.trackLength), getTrackHeightY(circuit.trackLength), -circuit.trackLength);
    finishArch.rotation.y = Math.atan2(-getTrackDerivativeX(circuit.trackLength), 1);
    scene.add(finishArch);

    // Player & 2 Rival Karts
    const playerKart: KartParts = buildKartMesh(racer.accentHex, racer.trimHex, shadowTex);
    scene.add(playerKart.group);

    const rivalProfiles = RACERS.filter((r) => r.id !== racer.id);
    interface RivalState {
      kart: KartParts;
      s: number;
      laneX: number;
      targetLaneX: number;
      speed: number;
      baseFactor: number;
      laneTimer: number;
    }
    const rivals: RivalState[] = rivalProfiles.map((rp, idx) => {
      const kart = buildKartMesh(rp.accentHex, rp.trimHex, shadowTex);
      scene.add(kart.group);
      return {
        kart,
        s: idx === 0 ? 3 : 5,
        laneX: idx === 0 ? -3.1 : 3.1,
        targetLaneX: idx === 0 ? -3.1 : 3.1,
        speed: 36,
        baseFactor: idx === 0 ? 0.87 : 0.84,
        laneTimer: 1.5 + idx,
      };
    });

    const playerState = {
      s: 0,
      laneX: 0,
      speed: 0,
      steerAngle: 0,
      turbo: 60,
      boostTimer: 0,
      slowTimer: 0,
      stars: 0,
      elapsedSec: 0,
      finished: false,
      hudAccum: 0,
    };

    const keys: Record<string, boolean> = {};
    const activateTurbo = () => {
      if (pausedRef.current || countdownRef.current || playerState.finished) return;
      if (playerState.turbo >= 20 && playerState.boostTimer <= 0.2) {
        playerState.turbo = Math.max(0, playerState.turbo - 25);
        playerState.boostTimer = 2.0;
        sound.playTurboBoost();
      }
    };

    controlBridgeRef.current.requestTurbo = activateTurbo;
    controlBridgeRef.current.grantQuizBoost = (isCorrect: boolean) => {
      if (isCorrect) {
        playerState.turbo = Math.min(100, playerState.turbo + 35);
        playerState.boostTimer = 2.3;
        playerState.speed = Math.max(playerState.speed, racer.maxSpeed * 1.18);
      } else {
        playerState.slowTimer = 1.0;
        playerState.speed = Math.min(playerState.speed, racer.maxSpeed * 0.55);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        activateTurbo();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const placeKartOnRoad = (
      kart: KartParts,
      s: number,
      laneX: number,
      steer: number,
      dt: number,
      speed: number,
      boosting: boolean,
    ) => {
      const cx = getTrackCenterX(s);
      const cy = getTrackHeightY(s);
      const dx = getTrackDerivativeX(s);
      const dy = getTrackDerivativeY(s);
      const invLen = 1 / Math.hypot(1, dx);
      const rx = 1 * invLen;
      const rz = dx * invLen;

      kart.group.position.set(cx + rx * laneX, cy, -s + rz * laneX);
      const yaw = Math.atan2(-dx, 1);
      const pitch = Math.atan2(dy, 1);
      kart.group.rotation.set(pitch, yaw, 0, 'YXZ');
      kart.bodyGroup.rotation.z = THREE.MathUtils.damp(kart.bodyGroup.rotation.z, -steer * 0.16, 10, dt);

      kart.wheels.forEach((w) => {
        w.rotation.x -= speed * dt * 0.55;
      });
      kart.frontWheelPivots.forEach((p) => {
        p.rotation.y = THREE.MathUtils.damp(p.rotation.y, -steer * 0.42, 12, dt);
      });
      kart.flames.forEach((fl) => {
        fl.visible = boosting;
        if (boosting) {
          fl.scale.setScalar(0.85 + Math.sin(performance.now() * 0.03) * 0.25);
        }
      });
    };

    placeKartOnRoad(playerKart, 0, 0, 0, 0.016, 0, false);
    rivals.forEach((rv) => placeKartOnRoad(rv.kart, rv.s, rv.laneX, 0, 0.016, 0, false));

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const rawDelta = clock.getDelta();
      const dt = Math.min(rawDelta, 0.06);
      const elapsed = clock.elapsedTime;

      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        if (!st.collected) {
          st.mesh.rotation.y = elapsed * 2.4 + i;
          st.mesh.position.y = getTrackHeightY(st.s) + 1.15 + Math.sin(elapsed * 3.5 + i) * 0.22;
        }
      }

      const activeRace = !pausedRef.current && !countdownRef.current && !playerState.finished;

      if (activeRace) {
        sound.startEngine();
        playerState.elapsedSec += dt;

        const left = keys['ArrowLeft'] || keys['KeyA'] || controlBridgeRef.current.steerLeft;
        const right = keys['ArrowRight'] || keys['KeyD'] || controlBridgeRef.current.steerRight;
        const gas = autoGasRef.current || keys['ArrowUp'] || keys['KeyW'];
        const brake = keys['ArrowDown'] || keys['KeyS'] || controlBridgeRef.current.brake;

        const targetSteer = (right ? 1 : 0) - (left ? 1 : 0);
        playerState.steerAngle = THREE.MathUtils.damp(playerState.steerAngle, targetSteer, 12, dt);

        if (playerState.boostTimer > 0) playerState.boostTimer = Math.max(0, playerState.boostTimer - dt);
        if (playerState.slowTimer > 0) playerState.slowTimer = Math.max(0, playerState.slowTimer - dt);

        const isBoosting = playerState.boostTimer > 0;
        const targetMax = isBoosting
          ? racer.maxSpeed * racer.turboPower
          : playerState.slowTimer > 0
            ? racer.maxSpeed * 0.55
            : brake
              ? racer.maxSpeed * 0.45
              : gas
                ? racer.maxSpeed
                : 0;

        playerState.speed = THREE.MathUtils.damp(playerState.speed, targetMax, gas || isBoosting ? 3.8 : 4.5, dt);
        playerState.s += playerState.speed * dt;
        playerState.laneX = THREE.MathUtils.clamp(
          playerState.laneX + playerState.steerAngle * racer.handling * dt,
          -5.7,
          5.7,
        );

        playerState.turbo = Math.min(100, playerState.turbo + dt * 4.5);
        sound.updateEngineSpeed(playerState.speed / racer.maxSpeed);

        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          if (!st.collected && Math.abs(st.s - playerState.s) < 2.3 && Math.abs(st.laneX - playerState.laneX) < 1.85) {
            st.collected = true;
            st.mesh.visible = false;
            playerState.stars += 1;
            playerState.turbo = Math.min(100, playerState.turbo + 18);
            sound.playStarPickup();
            callbacksRef.current.onStarCollected(playerState.stars);
          }
        }

        for (let i = 0; i < cones.length; i++) {
          const cn = cones[i];
          if (!cn.hit && Math.abs(cn.s - playerState.s) < 2.0 && Math.abs(cn.laneX - playerState.laneX) < 1.65) {
            cn.hit = true;
            cn.mesh.rotation.x = 1.25;
            cn.mesh.position.y += 0.25;
            if (!isBoosting) {
              playerState.slowTimer = 1.0;
              playerState.speed *= 0.58;
              sound.playHitObstacle();
              callbacksRef.current.onToast('Ups! Hati-hati patuhi rambu di jalan!', 'warn');
            }
          }
        }

        for (let i = 0; i < quizGates.length; i++) {
          const g = quizGates[i];
          if (!g.triggered && playerState.s >= g.s) {
            g.triggered = true;
            sound.updateEngineSpeed(0);
            callbacksRef.current.onTriggerQuiz(g.index);
            break;
          }
        }

        for (let i = 0; i < rivals.length; i++) {
          const rv = rivals[i];
          rv.laneTimer -= dt;
          if (rv.laneTimer <= 0) {
            rv.targetLaneX = Math.sin(elapsed * 1.4 + i * 2.1) * 4.0;
            rv.laneTimer = 1.4 + i * 0.7;
          }
          rv.laneX = THREE.MathUtils.damp(rv.laneX, rv.targetLaneX, 3.2, dt);

          const gap = playerState.s - rv.s;
          let rubber = 1;
          if (gap > 55) rubber = 1.12;
          else if (gap < -45) rubber = 0.88;

          const desiredSpeed = racer.maxSpeed * rv.baseFactor * rubber;
          rv.speed = THREE.MathUtils.damp(rv.speed, desiredSpeed, 3.0, dt);
          rv.s = Math.min(circuit.trackLength + 18, rv.s + rv.speed * dt);
          placeKartOnRoad(rv.kart, rv.s, rv.laneX, (rv.targetLaneX - rv.laneX) * 0.25, dt, rv.speed, false);
        }

        let rank = 1;
        for (let i = 0; i < rivals.length; i++) {
          if (rivals[i].s > playerState.s) rank += 1;
        }

        if (playerState.s >= circuit.trackLength && !playerState.finished) {
          playerState.finished = true;
          sound.playFinishFanfare();
          callbacksRef.current.onFinishRace({
            rank,
            stars: playerState.stars,
            elapsedSec: playerState.elapsedSec,
          });
        }

        playerState.hudAccum += dt;
        if (playerState.hudAccum >= 0.065) {
          playerState.hudAccum = 0;
          callbacksRef.current.onHudUpdate({
            speedKmh: Math.round(playerState.speed * 1.9),
            progressPct: Math.min(100, Math.round((playerState.s / circuit.trackLength) * 100)),
            rank,
            stars: playerState.stars,
            turbo: Math.round(playerState.turbo),
            isBoosting,
            elapsedSec: playerState.elapsedSec,
          });
        }
      } else {
        sound.stopEngine();
      }

      placeKartOnRoad(
        playerKart,
        playerState.s,
        playerState.laneX,
        playerState.steerAngle,
        dt,
        playerState.speed,
        playerState.boostTimer > 0,
      );

      sunLight.position.set(
        playerKart.group.position.x + 28,
        playerKart.group.position.y + 55,
        playerKart.group.position.z + 20,
      );
      sunLight.target.position.copy(playerKart.group.position);

      const dx = getTrackDerivativeX(playerState.s);
      const invLen = 1 / Math.hypot(1, dx);
      const forwardX = dx * invLen;
      const forwardZ = -1 * invLen;

      _camPos.set(
        playerKart.group.position.x - forwardX * 9.8,
        playerKart.group.position.y + 4.8,
        playerKart.group.position.z - forwardZ * 9.8,
      );
      if (countdownRef.current && playerState.s === 0) {
        camera.position.lerp(_camPos, 0.25);
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 8, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 8, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 8, dt);
      }

      const lookS = playerState.s + 14;
      _lookTarget.set(getTrackCenterX(lookS) + playerState.laneX * 0.45, getTrackHeightY(lookS) + 1.5, -lookS);
      camera.lookAt(_lookTarget);

      const targetFov = playerState.boostTimer > 0 ? 73 : 62;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
        camera.updateProjectionMatrix();
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      sound.stopEngine();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      roadTex.dispose();
      grassTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [racer, controlBridgeRef]);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-sky-100 p-8 text-center">
        <div className="cartoon-panel rounded-3xl p-8 max-w-md">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Mode Grafis 3D Terhenti</h2>
          <p className="text-slate-600 mb-4">
            Perangkat sedang membatasi tampilan 3D WebGL. Muat ulang halaman untuk mencoba kembali.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full relative select-none" />;
};
