import * as THREE from 'three';
import { CARD_MAP, RARITY_META } from '../game/cards';
import type { FoilSkin, GamePhase, LaneClashBreakdown, PlayerState } from '../game/types';
import { getCardBackTexture, getCardFrontTexture, getMysteryCardTexture } from './comicCardArt';
import { createArenaFloorMaterial, createAuraRingMaterial, createCardFoilMaterial, createSpotlightMaterial } from './shaders';
import { buildSignatureArtifact, type ArtifactRig } from './signatureArtifacts';
import { VFXEngine } from './vfx';

interface SeatPod {
  playerId: string;
  group: THREE.Group;
  ring: THREE.Mesh;
  chipStack: THREE.Mesh;
  beacon: THREE.Mesh;
  color: string;
  position: THREE.Vector3;
}

export class ArenaScene {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public vfx: VFXEngine;

  private container: HTMLElement;
  private rafId = 0;
  private clock = new THREE.Clock();
  private elapsed = 0;

  // Dynamic materials
  private floorMat: THREE.ShaderMaterial;
  private auraMat: THREE.ShaderMaterial;
  private spotMats: THREE.ShaderMaterial[] = [];

  // Stage groups
  private titleCarousel = new THREE.Group();
  private auctionGroup = new THREE.Group();
  private heroCardPivot = new THREE.Group();
  private heroCardMesh: THREE.Group | null = null;
  private heroFoilMat: THREE.ShaderMaterial | null = null;
  private activeArtifact: ArtifactRig | null = null;
  private gavelGroup = new THREE.Group();
  private pedestalRings: THREE.Mesh[] = [];
  private seatPodsGroup = new THREE.Group();
  private seatPods = new Map<string, SeatPod>();

  // Clash group
  private clashGroup = new THREE.Group();
  private clashCardA: THREE.Group | null = null;
  private clashCardB: THREE.Group | null = null;
  private clashTimer = 0;
  private clashActive = false;
  private clashResolved = false;
  private clashWinnerSide: 'A' | 'B' | 'DRAW' = 'DRAW';
  private clashAccent = '#fbbf24';

  // Victory podium
  private victoryGroup = new THREE.Group();
  private fireworkTimer = 0;

  // Vault inspect mode (Card Gallery)
  private vaultMode = false;
  private inspectCardId = 'spider_man';

  // Animation states
  private phase: GamePhase = 'TITLE';
  private foilSkin: FoilSkin = 'CLASSIC';
  private activeCardId = '';
  private activeMystery = false;
  private activeRevealed = true;
  private timerUrgency = 0;
  private gavelSlamTime = -1;
  private floorPulse = 0;
  private cardFlash = 0;
  private shakeIntensity = 0;
  private cardFlipTarget = 0;
  private cardFlipCurrent = 0;

  // Interactive drag rotate
  private isDragging = false;
  private dragLastX = 0;
  private dragLastY = 0;
  private dragRotY = 0;
  private dragRotX = 0;

  // Camera spring rig
  private camPosTarget = new THREE.Vector3(0, 5.2, 13.5);
  private camLookTarget = new THREE.Vector3(0, 2.2, 0);
  private camLookCurrent = new THREE.Vector3(0, 2.2, 0);

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#04060d');
    this.scene.fog = new THREE.FogExp2('#04060d', 0.022);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 140);
    this.camera.position.set(0, 6, 15);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    this.floorMat = createArenaFloorMaterial();
    this.auraMat = createAuraRingMaterial('#38bdf8');
    this.vfx = new VFXEngine(this.scene);

    this.setupLighting();
    this.buildEnvironment();
    this.buildTitleCarousel();
    this.buildGavel();
    this.buildVictoryTrophy();

    this.scene.add(this.titleCarousel);
    this.scene.add(this.auctionGroup);
    this.auctionGroup.add(this.heroCardPivot);
    this.auctionGroup.add(this.gavelGroup);
    this.scene.add(this.seatPodsGroup);
    this.scene.add(this.clashGroup);
    this.scene.add(this.victoryGroup);

    this.heroCardPivot.position.set(0, 3.05, 0);
    this.auctionGroup.visible = false;
    this.clashGroup.visible = false;
    this.victoryGroup.visible = false;

    this.bindEvents();
    this.animate();
  }

  private setupLighting() {
    const hemi = new THREE.HemisphereLight('#bae6fd', '#0f172a', 1.15);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff7ed', 2.0);
    key.position.set(6, 14, 10);
    this.scene.add(key);

    const rimLeft = new THREE.PointLight('#38bdf8', 22, 32, 1.5);
    rimLeft.position.set(-9, 6, -4);
    this.scene.add(rimLeft);

    const rimRight = new THREE.PointLight('#f43f5e', 18, 32, 1.5);
    rimRight.position.set(9, 6, -4);
    this.scene.add(rimRight);

    const under = new THREE.PointLight('#fbbf24', 14, 18, 1.6);
    under.position.set(0, 0.8, 1);
    this.scene.add(under);
  }

  private buildEnvironment() {
    // Reactive cosmic shader floor
    const floor = new THREE.Mesh(new THREE.CircleGeometry(24, 72), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    this.scene.add(floor);

    // Central raised obsidian pedestal
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 3.25, 0.52, 48),
      new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.25 })
    );
    pedBase.position.y = 0.26;
    this.scene.add(pedBase);

    const pedTop = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.55, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.9, roughness: 0.18, emissive: '#0ea5e9', emissiveIntensity: 0.22 })
    );
    pedTop.position.y = 0.58;
    this.scene.add(pedTop);

    // Counter-rotating beveled rings around pedestal
    const ringColors = ['#fbbf24', '#38bdf8', '#f43f5e'];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(2.75 + i * 0.42, 0.045, 10, 64),
        new THREE.MeshBasicMaterial({
          color: ringColors[i],
          transparent: true,
          opacity: 0.72 - i * 0.12,
          blending: THREE.AdditiveBlending
        })
      );
      r.rotation.x = Math.PI / 2;
      r.position.y = 0.55 + i * 0.14;
      this.scene.add(r);
      this.pedestalRings.push(r);
    }

    // Countdown urgency aura ring right on pedestal top
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), this.auraMat);
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.69;
    this.scene.add(aura);

    // Vault columns surrounding distant perimeter for true architectural depth
    const colGeo = new THREE.CylinderGeometry(0.45, 0.7, 15, 8);
    const colMat = new THREE.MeshStandardMaterial({ color: '#0b1220', metalness: 0.78, roughness: 0.35 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(Math.cos(a) * 16.5, 6.5, Math.sin(a) * 16.5);
      this.scene.add(col);
      // Glowing vertical strip
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 11, 0.12),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#38bdf8' : '#f59e0b', transparent: true, opacity: 0.55 })
      );
      strip.position.set(Math.cos(a) * 15.85, 6.0, Math.sin(a) * 15.85);
      strip.lookAt(0, 6.0, 0);
      this.scene.add(strip);
    }

    // 4 Sweeping Volumetric Spotlight Cones
    const spotPositions = [
      [-6.5, 11, -5.5],
      [6.5, 11, -5.5],
      [-7.5, 11, 5.0],
      [7.5, 11, 5.0]
    ];
    spotPositions.forEach(([x, y, z], idx) => {
      const mat = createSpotlightMaterial(idx % 2 === 0 ? '#38bdf8' : '#fbbf24', 0.14);
      this.spotMats.push(mat);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 14, 24, 1, true), mat);
      cone.position.set(x * 0.48, y * 0.5, z * 0.48);
      cone.lookAt(0, 1.5, 0);
      cone.rotateX(-Math.PI / 2);
      this.scene.add(cone);
    });
  }

  private createCardMesh3D(cardId: string, mystery = false, scale = 1.0): { group: THREE.Group; foilMat: THREE.ShaderMaterial } {
    const group = new THREE.Group();
    const w = 2.65 * scale;
    const h = 3.55 * scale;
    const d = 0.08 * scale;
    const card = CARD_MAP[cardId] || CARD_MAP.iron_man;
    const rarity = RARITY_META[card.rarity];

    // Physical metallic edge body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color: mystery ? '#fbbf24' : rarity.borderHex,
        metalness: 0.92,
        roughness: 0.2,
        emissive: mystery ? '#f59e0b' : card.accentHex,
        emissiveIntensity: 0.25
      })
    );
    group.add(body);

    const frontTex = mystery ? getMysteryCardTexture() : getCardFrontTexture(cardId);
    const foilMat = createCardFoilMaterial(
      frontTex,
      mystery ? '#fbbf24' : rarity.color,
      mystery ? 1.1 : rarity.glow,
      this.foilSkin
    );

    const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), foilMat);
    frontPlane.position.z = d / 2 + 0.004;
    group.add(frontPlane);

    const backPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.985, h * 0.985),
      new THREE.MeshStandardMaterial({ map: getCardBackTexture(), metalness: 0.4, roughness: 0.35 })
    );
    backPlane.rotation.y = Math.PI;
    backPlane.position.z = -(d / 2 + 0.004);
    group.add(backPlane);

    return { group, foilMat };
  }

  private buildTitleCarousel() {
    const featured = ['spider_man', 'iron_man', 'thor', 'thanos', 'scarlet_witch', 'doctor_strange'];
    featured.forEach((id, idx) => {
      const { group } = this.createCardMesh3D(id, false, 0.88);
      const a = (idx / featured.length) * Math.PI * 2;
      group.position.set(Math.cos(a) * 5.2, 3.15 + Math.sin(idx * 1.4) * 0.35, Math.sin(a) * 5.2);
      group.lookAt(0, 3.15, 0);
      group.rotateY(Math.PI);
      this.titleCarousel.add(group);
    });
  }

  private buildGavel() {
    const matGold = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.95,
      roughness: 0.16,
      emissive: '#d97706',
      emissiveIntensity: 0.45
    });
    const matHandle = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.3 });

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 24), matGold);
    head.rotation.z = Math.PI / 2;
    const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 8, 24), matGold);
    band1.position.x = -0.5;
    band1.rotation.y = Math.PI / 2;
    const band2 = band1.clone();
    band2.position.x = 0.5;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.2, 16), matHandle);
    handle.position.y = 1.1;

    this.gavelGroup.add(head, band1, band2, handle);
    this.gavelGroup.position.set(2.2, 8.5, 1.0);
    this.gavelGroup.rotation.set(0.3, -0.4, 0.85);
    this.gavelGroup.visible = false;
  }

  private buildVictoryTrophy() {
    const gold = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.95,
      roughness: 0.12,
      emissive: '#f59e0b',
      emissiveIntensity: 0.65
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 0.55, 24), gold);
    base.position.y = 1.0;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 1.6, 16), gold);
    stem.position.y = 2.0;
    const cup = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.1, 8, 1, false), gold);
    cup.rotation.x = Math.PI;
    cup.position.y = 3.55;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.8, metalness: 0.9, roughness: 0.1 }));
    star.position.y = 5.35;
    this.victoryGroup.add(base, stem, cup, star);
  }

  public syncPlayers(players: PlayerState[], highestBidderId: string | null) {
    // Rebuild seat pods only when count changes
    if (this.seatPods.size !== players.length) {
      this.seatPods.forEach((pod) => this.seatPodsGroup.remove(pod.group));
      this.seatPods.clear();

      const radius = 7.4;
      players.forEach((p, idx) => {
        // Place players in a dramatic semicircle facing camera + around back
        const spread = players.length <= 2 ? Math.PI * 0.7 : Math.PI * 1.48;
        const startA = Math.PI / 2 - spread / 2 + Math.PI;
        const a = players.length === 1 ? Math.PI * 1.5 : startA + (idx / Math.max(1, players.length - 1)) * spread;
        const pos = new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);

        const group = new THREE.Group();
        group.position.copy(pos);
        group.lookAt(0, 0, 0);

        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.92, 1.1, 0.4, 24),
          new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.25 })
        );
        base.position.y = 0.2;
        group.add(base);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.02, 0.06, 10, 32),
          new THREE.MeshBasicMaterial({ color: p.avatarColor, transparent: true, opacity: 0.8 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.42;
        group.add(ring);

        // Physical glowing 3D chip stack representing credits!
        const chipStack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 1.0, 20),
          new THREE.MeshStandardMaterial({
            color: '#fbbf24',
            metalness: 0.9,
            roughness: 0.2,
            emissive: '#d97706',
            emissiveIntensity: 0.3
          })
        );
        chipStack.position.set(0, 0.9, 0);
        group.add(chipStack);

        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.65, 6.0, 16, 1, true),
          new THREE.MeshBasicMaterial({
            color: p.avatarColor,
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
          })
        );
        beacon.position.y = 3.2;
        group.add(beacon);

        this.seatPodsGroup.add(group);
        this.seatPods.set(p.id, { playerId: p.id, group, ring, chipStack, beacon, color: p.avatarColor, position: pos });
      });
    }

    // Update chip heights & active highest-bidder glow
    for (const p of players) {
      const pod = this.seatPods.get(p.id);
      if (!pod) continue;
      const ratio = Math.max(0.08, Math.min(2.2, p.credits / 70));
      pod.chipStack.scale.y = ratio;
      pod.chipStack.position.y = 0.4 + ratio * 0.5;
      const isLeader = p.id === highestBidderId;
      (pod.beacon.material as THREE.MeshBasicMaterial).opacity = isLeader ? 0.28 : 0.0;
      (pod.ring.material as THREE.MeshBasicMaterial).color.set(isLeader ? '#fbbf24' : pod.color);
    }
  }

  public setFoilSkin(skin: FoilSkin) {
    this.foilSkin = skin;
    if (this.activeCardId) {
      this.showHeroCard(this.activeCardId, this.activeMystery, this.activeRevealed, true);
    }
  }

  public showHeroCard(cardId: string, mystery = false, revealed = true, forceRebuild = false) {
    const showMystery = mystery && !revealed;
    if (!forceRebuild && this.activeCardId === cardId && this.activeMystery === mystery && this.activeRevealed === revealed) {
      return;
    }
    this.activeCardId = cardId;
    this.activeMystery = mystery;
    this.activeRevealed = revealed;

    if (this.heroCardMesh) {
      this.heroCardPivot.remove(this.heroCardMesh);
      this.heroCardMesh = null;
      this.heroFoilMat = null;
    }
    if (this.activeArtifact) {
      this.heroCardPivot.remove(this.activeArtifact.group);
      this.activeArtifact.dispose();
      this.activeArtifact = null;
    }

    const card = CARD_MAP[cardId] || CARD_MAP.iron_man;
    const rarity = RARITY_META[card.rarity];
    const accent = showMystery ? '#fbbf24' : rarity.color;

    const { group, foilMat } = this.createCardMesh3D(cardId, showMystery, 1.0);
    this.heroCardMesh = group;
    this.heroFoilMat = foilMat;
    this.heroCardPivot.add(group);

    this.activeArtifact = buildSignatureArtifact(card, showMystery);
    this.heroCardPivot.add(this.activeArtifact.group);

    this.floorMat.uniforms.uAccent.value.set(accent);
    this.auraMat.uniforms.uColor.value.set(accent);
    this.spotMats.forEach((m) => m.uniforms.uColor.value.set(accent));

    // Dramatic reveal pop!
    if (!forceRebuild) this.vfx.clearPops();
    this.cardFlash = 0.75;
    this.floorPulse = 1.0;
    this.vfx.spawnShockwave(new THREE.Vector3(0, 0.72, 0), accent, 1.2, 8.5, 0.75);
    this.vfx.spawnBurst(new THREE.Vector3(0, 3.0, 0.2), accent, 48, 5.5, 0.85);
  }

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    this.updateVisibility();
    this.updateCameraTargets();
  }

  public setVaultMode(active: boolean, cardId?: string) {
    this.vaultMode = active;
    if (cardId) this.inspectCardId = cardId;
    if (active) {
      this.showHeroCard(this.inspectCardId, false, true, true);
      this.dragRotX = 0;
      this.dragRotY = 0;
      this.cardFlipTarget = 0;
    }
    this.updateVisibility();
    this.updateCameraTargets();
  }

  public toggleCardFlip() {
    this.cardFlipTarget = this.cardFlipTarget === 0 ? Math.PI : 0;
  }

  public setTimerUrgency(urgency: number) {
    this.timerUrgency = Math.max(0, Math.min(1, urgency));
    this.auraMat.uniforms.uUrgency.value = this.timerUrgency;
  }

  private updateVisibility() {
    const isTitle = this.phase === 'TITLE' && !this.vaultMode;
    const isAuction = this.vaultMode || this.phase === 'AUCTION_INTRO' || this.phase === 'AUCTION_BID' || this.phase === 'AUCTION_SOLD' || this.phase === 'LOBBY' || this.phase === 'FORMATION';
    const isClash = this.phase === 'BATTLE_INTRO' || this.phase === 'BATTLE_ROUND';
    const isVictory = this.phase === 'VICTORY';

    this.titleCarousel.visible = isTitle;
    this.auctionGroup.visible = isAuction && !isTitle && !isClash && !isVictory;
    this.seatPodsGroup.visible = !isTitle && !this.vaultMode;
    this.clashGroup.visible = isClash && !this.vaultMode;
    this.victoryGroup.visible = isVictory && !this.vaultMode;
  }

  private updateCameraTargets() {
    const mobile = (this.container.clientWidth || window.innerWidth) < 680;
    const zScale = mobile ? 1.28 : 1.0;

    if (this.vaultMode) {
      this.camPosTarget.set(0, 3.0, 8.9 * zScale);
      this.camLookTarget.set(0, 2.35, 0);
    } else if (this.phase === 'TITLE') {
      this.camPosTarget.set(0, 4.9, 13.8 * zScale);
      this.camLookTarget.set(0, 2.8, 0);
    } else if (this.phase === 'LOBBY') {
      this.camPosTarget.set(0, 6.2, 13.2 * zScale);
      this.camLookTarget.set(0, 2.5, 0);
    } else if (this.phase === 'AUCTION_INTRO' || this.phase === 'AUCTION_BID') {
      this.camPosTarget.set(0, 3.65, 9.7 * zScale);
      this.camLookTarget.set(0, 2.45, 0);
    } else if (this.phase === 'AUCTION_SOLD') {
      this.camPosTarget.set(0, 3.55, 8.8 * zScale);
      this.camLookTarget.set(0, 2.55, 0);
    } else if (this.phase === 'FORMATION') {
      this.camPosTarget.set(0, 9.8, 12.2 * zScale);
      this.camLookTarget.set(0, 1.0, 0);
    } else if (this.phase === 'BATTLE_INTRO' || this.phase === 'BATTLE_ROUND') {
      this.camPosTarget.set(0, 4.2, 11.2 * zScale);
      this.camLookTarget.set(0, 2.65, 0);
    } else if (this.phase === 'VICTORY') {
      this.camPosTarget.set(0, 4.8, 10.8 * zScale);
      this.camLookTarget.set(0, 3.1, 0);
    }
  }

  public triggerBidEffect(playerId: string, amount: number, sniped: boolean) {
    this.floorPulse = 1.0;
    this.cardFlash = 0.55;
    this.shakeIntensity = Math.max(this.shakeIntensity, sniped ? 0.28 : 0.14);

    const pod = this.seatPods.get(playerId);
    const origin = pod ? pod.position.clone().add(new THREE.Vector3(0, 1.3, 0)) : new THREE.Vector3(0, 1, 5);
    const color = pod?.color || '#fbbf24';

    this.vfx.spawnLightning(origin, new THREE.Vector3(0, 2.8, 0), color, 0.42);
    this.vfx.spawnBurst(origin, color, 28, 4.5, 0.65);
    this.vfx.spawnShockwave(new THREE.Vector3(0, 0.72, 0), color, 0.8, 7.5, 0.6);

    if (sniped) {
      this.vfx.spawnComicPop('SNIPED!', new THREE.Vector3(0, 4.15, 1.2), '#f43f5e', 2.2, 1.0);
    } else if (amount >= 30) {
      this.vfx.spawnComicPop(`${amount}M!`, new THREE.Vector3(0, 4.1, 1.2), '#fbbf24', 1.9, 0.85);
    }
  }

  public triggerGavelSlam(cardId: string, winnerName: string | null, winnerId: string | null) {
    this.showHeroCard(cardId, false, true, true);
    this.gavelSlamTime = 0;
    this.gavelGroup.visible = true;
    this.floorPulse = 1.0;
    this.cardFlash = 0.9;
    this.shakeIntensity = 0.45;

    const accent = winnerName ? '#fbbf24' : '#94a3b8';
    this.vfx.spawnShockwave(new THREE.Vector3(0, 0.75, 0), accent, 0.8, 13.0, 0.95);
    this.vfx.spawnBurst(new THREE.Vector3(0, 2.4, 0.4), accent, 95, 9.5, 1.25);
    this.vfx.spawnComicPop(winnerName ? 'SOLD!' : 'UNSOLD', new THREE.Vector3(0, 4.2, 1.4), winnerName ? '#fbbf24' : '#64748b', 2.4, 1.25);

    if (winnerId) {
      const pod = this.seatPods.get(winnerId);
      if (pod) {
        this.vfx.spawnLightning(new THREE.Vector3(0, 3.0, 0), pod.position.clone().add(new THREE.Vector3(0, 1.5, 0)), '#fbbf24', 0.65);
      }
    }
  }

  public triggerEmote(playerId: string, text: string, color: string) {
    const pod = this.seatPods.get(playerId);
    const pos = pod ? pod.position.clone().add(new THREE.Vector3(0, 3.1, 0)) : new THREE.Vector3(0, 4.4, 0.8);
    this.vfx.spawnComicPop(text, pos, color, 2.1, 1.35);
  }

  public playLaneClash(lane: LaneClashBreakdown) {
    if (this.clashCardA) this.clashGroup.remove(this.clashCardA);
    if (this.clashCardB) this.clashGroup.remove(this.clashCardB);
    this.clashCardA = null;
    this.clashCardB = null;

    if (lane.cardAId) {
      this.clashCardA = this.createCardMesh3D(lane.cardAId, false, 0.92).group;
      this.clashCardA.position.set(-4.0, 3.05, 0.4);
      this.clashCardA.rotation.y = 0.25;
      this.clashGroup.add(this.clashCardA);
    }
    if (lane.cardBId) {
      this.clashCardB = this.createCardMesh3D(lane.cardBId, false, 0.92).group;
      this.clashCardB.position.set(4.0, 3.05, 0.4);
      this.clashCardB.rotation.y = -0.25;
      this.clashGroup.add(this.clashCardB);
    }

    this.clashTimer = 0;
    this.clashActive = true;
    this.clashResolved = false;
    this.clashWinnerSide =
      lane.winnerId === lane.playerAId ? 'A' : lane.winnerId === lane.playerBId ? 'B' : 'DRAW';
    this.clashAccent =
      lane.vfxTag === 'MYSTIC' ? '#e879f9' : lane.vfxTag === 'VILLAIN' ? '#ef4444' : lane.vfxTag === 'MUTANTS' ? '#34d399' : '#38bdf8';

    this.floorMat.uniforms.uAccent.value.set(this.clashAccent);
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    const onDown = (x: number, y: number) => {
      this.isDragging = true;
      this.dragLastX = x;
      this.dragLastY = y;
    };
    const onMove = (x: number, y: number) => {
      if (!this.isDragging) return;
      const dx = x - this.dragLastX;
      const dy = y - this.dragLastY;
      this.dragLastX = x;
      this.dragLastY = y;
      this.dragRotY += dx * 0.011;
      this.dragRotX = Math.max(-0.42, Math.min(0.42, this.dragRotX + dy * 0.008));
    };
    const onUp = () => {
      this.isDragging = false;
    };

    dom.addEventListener('pointerdown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('pointerup', onUp);

    window.addEventListener('resize', () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.updateCameraTargets();
    });
  }

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    // Update shaders
    this.floorMat.uniforms.uTime.value = this.elapsed;
    this.floorPulse = Math.max(0, this.floorPulse - dt * 1.15);
    this.floorMat.uniforms.uPulse.value = this.floorPulse;
    this.auraMat.uniforms.uTime.value = this.elapsed;
    this.spotMats.forEach((m, i) => {
      m.uniforms.uTime.value = this.elapsed + i * 1.3;
    });

    // Spin pedestal rings
    this.pedestalRings.forEach((r, i) => {
      r.rotation.z = this.elapsed * (0.28 + i * 0.14) * (i % 2 === 0 ? 1 : -1);
    });

    // Title showcase carousel
    if (this.titleCarousel.visible) {
      this.titleCarousel.rotation.y = this.elapsed * 0.22;
      this.titleCarousel.children.forEach((child, i) => {
        child.position.y = 3.15 + Math.sin(this.elapsed * 1.4 + i * 1.1) * 0.3;
      });
    }

    // Active hero card bobbing, interactive tilt, flip, holographic shimmer
    if (this.heroCardPivot.visible) {
      this.heroCardPivot.position.y = 3.05 + Math.sin(this.elapsed * 1.8) * 0.14;
      this.cardFlipCurrent += (this.cardFlipTarget - this.cardFlipCurrent) * Math.min(1, dt * 8);
      if (!this.isDragging) {
        const autoSway = this.vaultMode ? 0 : Math.sin(this.elapsed * 0.85) * 0.26;
        this.dragRotY += (autoSway - this.dragRotY) * Math.min(1, dt * 2.2);
        this.dragRotX += (0 - this.dragRotX) * Math.min(1, dt * 2.5);
      }
      this.heroCardPivot.rotation.y = this.dragRotY + this.cardFlipCurrent;
      this.heroCardPivot.rotation.x = this.dragRotX;
    }

    if (this.heroFoilMat) {
      this.heroFoilMat.uniforms.uTime.value = this.elapsed;
      this.cardFlash = Math.max(0, this.cardFlash - dt * 1.8);
      this.heroFoilMat.uniforms.uFlash.value = this.cardFlash;
    }

    if (this.activeArtifact) {
      this.activeArtifact.update(this.elapsed, dt);
    }

    // Gavel SLAM animation
    if (this.gavelSlamTime >= 0) {
      this.gavelSlamTime += dt;
      const t = this.gavelSlamTime;
      if (t < 0.22) {
        const f = t / 0.22;
        this.gavelGroup.position.set(2.2 - f * 2.2, 8.2 - f * 5.8, 1.4);
        this.gavelGroup.rotation.z = 0.85 - f * 1.1;
      } else if (t < 0.45) {
        const bounce = Math.sin(((t - 0.22) / 0.23) * Math.PI) * 0.55;
        this.gavelGroup.position.set(0, 2.4 + bounce, 1.4);
      } else if (t < 1.2) {
        const fade = (t - 0.45) / 0.75;
        this.gavelGroup.position.set(fade * 2.2, 2.4 + fade * 6.0, 1.4);
      } else {
        this.gavelSlamTime = -1;
        this.gavelGroup.visible = false;
      }
    }

    // Battle clash physics animation
    if (this.clashActive) {
      this.clashTimer += dt;
      const t = this.clashTimer;
      if (t < 0.48) {
        // Pull back & charge!
        const p = t / 0.48;
        if (this.clashCardA) this.clashCardA.position.x = -4.0 - p * 0.65;
        if (this.clashCardB) this.clashCardB.position.x = 4.0 + p * 0.65;
      } else if (t < 0.72) {
        // SLAM together!
        const p = Math.pow((t - 0.48) / 0.24, 2);
        if (this.clashCardA) this.clashCardA.position.x = -4.65 + p * 3.15;
        if (this.clashCardB) this.clashCardB.position.x = 4.65 - p * 3.15;
      } else if (!this.clashResolved) {
        this.clashResolved = true;
        this.shakeIntensity = 0.55;
        this.floorPulse = 1.0;
        const words = ['BOOM!', 'KRAAK!', 'POW!', 'CLASH!', 'SNAP!'];
        const word = words[Math.floor(Math.random() * words.length)];
        this.vfx.spawnBurst(new THREE.Vector3(0, 3.1, 0.8), this.clashAccent, 100, 9.5, 1.1);
        this.vfx.spawnShockwave(new THREE.Vector3(0, 3.1, 0.6), this.clashAccent, 0.4, 7.5, 0.65, true);
        this.vfx.spawnLightning(new THREE.Vector3(-1.4, 3.2, 0.8), new THREE.Vector3(1.4, 3.0, 0.8), '#fde047', 0.45);
        this.vfx.spawnComicPop(word, new THREE.Vector3(0, 4.9, 1.6), this.clashAccent, 2.9, 1.25);
      } else {
        // Winner stands proud, loser knocks back!
        const post = Math.min(1, (t - 0.72) / 0.7);
        if (this.clashCardA) {
          const win = this.clashWinnerSide === 'A';
          this.clashCardA.position.x = -1.5 - (win ? 0.3 * post : 2.6 * post);
          this.clashCardA.position.z = win ? 0.4 + post * 1.4 : 0.4 - post * 1.8;
          this.clashCardA.rotation.z = win ? 0 : post * 0.42;
          this.clashCardA.scale.setScalar(win ? 1 + post * 0.14 : 1 - post * 0.22);
        }
        if (this.clashCardB) {
          const win = this.clashWinnerSide === 'B';
          this.clashCardB.position.x = 1.5 + (win ? 0.3 * post : 2.6 * post);
          this.clashCardB.position.z = win ? 0.4 + post * 1.4 : 0.4 - post * 1.8;
          this.clashCardB.rotation.z = win ? 0 : -post * 0.42;
          this.clashCardB.scale.setScalar(win ? 1 + post * 0.14 : 1 - post * 0.22);
        }
      }
    }

    // Victory trophy spin + celebratory fireworks
    if (this.victoryGroup.visible) {
      this.victoryGroup.rotation.y = this.elapsed * 0.85;
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        this.fireworkTimer = 1.35;
        this.vfx.spawnFireworks(new THREE.Vector3(0, 2.8, -1.0));
      }
    }

    // Smooth spring camera + subtle title orbit + screen shake
    const camGoal = this.camPosTarget.clone();
    if (this.phase === 'TITLE' && !this.vaultMode) {
      camGoal.x = Math.sin(this.elapsed * 0.18) * 3.2;
    } else if (this.phase === 'VICTORY' && !this.vaultMode) {
      camGoal.x = Math.sin(this.elapsed * 0.32) * 4.5;
    }
    this.camera.position.lerp(camGoal, Math.min(1, dt * 3.5));
    this.camLookCurrent.lerp(this.camLookTarget, Math.min(1, dt * 4.2));

    const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
    const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.4);
    this.camera.position.x += shakeX;
    this.camera.position.y += shakeY;
    this.camera.lookAt(this.camLookCurrent);

    this.vfx.update(dt, this.elapsed);
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    cancelAnimationFrame(this.rafId);
    this.renderer.dispose();
  }
}
