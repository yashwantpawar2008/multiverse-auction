import * as THREE from 'three';
import type { HeroCard } from '../game/types';

export interface ArtifactRig {
  group: THREE.Group;
  update: (t: number, dt: number) => void;
  dispose: () => void;
}

export function buildSignatureArtifact(card: HeroCard, isMystery = false): ArtifactRig {
  const group = new THREE.Group();
  const updaters: ((t: number, dt: number) => void)[] = [];
  const accent = new THREE.Color(isMystery ? '#fbbf24' : card.accentHex);
  const secondary = new THREE.Color(isMystery ? '#38bdf8' : card.secondaryHex);

  const glowMat = (color: THREE.ColorRepresentation, opacity = 0.85) =>
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

  const metalMat = (color: THREE.ColorRepresentation, emissive?: THREE.ColorRepresentation, intensity = 0.6) =>
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.85,
      roughness: 0.22,
      emissive: emissive ?? color,
      emissiveIntensity: intensity
    });

  if (isMystery) {
    // Rotating encrypted holo-locks around mystery card
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.TorusGeometry(2.35 + i * 0.28, 0.035, 10, 48);
      const mesh = new THREE.Mesh(geo, glowMat(i % 2 === 0 ? '#fbbf24' : '#38bdf8', 0.72));
      mesh.rotation.set(i * 0.9, i * 0.5, 0);
      group.add(mesh);
      updaters.push((t) => {
        mesh.rotation.x = t * (0.45 + i * 0.2) * (i % 2 === 0 ? 1 : -1);
        mesh.rotation.y = t * (0.65 - i * 0.15);
      });
    }
  } else if (card.id === 'thanos') {
    // 6 blazing orbiting Infinity Stones around the card!
    const gemColors = ['#a855f7', '#38bdf8', '#ef4444', '#f97316', '#22c55e', '#facc15'];
    const pivots: THREE.Mesh[] = [];
    gemColors.forEach((hex, idx) => {
      const geo = new THREE.OctahedronGeometry(0.24, 0);
      const mesh = new THREE.Mesh(geo, metalMat(hex, hex, 2.2));
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.38, 16), glowMat(hex, 0.7));
      mesh.add(halo);
      group.add(mesh);
      pivots.push(mesh);
      updaters.push((t) => {
        const a = t * 1.15 + (idx / 6) * Math.PI * 2;
        mesh.position.set(Math.cos(a) * 2.55, Math.sin(a * 1.5) * 0.95, Math.sin(a) * 1.45);
        mesh.rotation.y = t * 2.4 + idx;
        mesh.rotation.x = t * 1.4;
        halo.rotation.z = t * 1.8;
      });
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.025, 8, 64), glowMat('#fbbf24', 0.45));
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  } else if (card.id === 'iron_man' || card.id === 'war_machine') {
    // Counter-rotating Stark Arc Reactor rings behind the card
    const outer = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.07, 12, 64), metalMat('#facc15', '#38bdf8', 1.4));
    outer.position.z = -0.35;
    group.add(outer);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.045, 10, 48), glowMat('#38bdf8', 0.8));
    inner.position.z = -0.25;
    group.add(inner);
    const segments: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 0.08), glowMat('#38bdf8', 0.85));
      const a = (i / 10) * Math.PI * 2;
      seg.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, -0.3);
      seg.rotation.z = a + Math.PI / 2;
      group.add(seg);
      segments.push(seg);
    }
    updaters.push((t) => {
      outer.rotation.z = t * 0.5;
      inner.rotation.z = -t * 0.9;
      segments.forEach((s, i) => {
        const a = (i / 10) * Math.PI * 2 + t * 0.35;
        s.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, -0.3);
        s.rotation.z = a + Math.PI / 2;
      });
    });
  } else if (card.id === 'thor' || card.id === 'storm') {
    // Orbiting miniature Mjolnir / Storm Crystals & Electric Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.035, 8, 64), glowMat('#38bdf8', 0.85));
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.03, 8, 64), glowMat('#e0f2fe', 0.72));
    ring1.rotation.x = 0.7;
    ring2.rotation.y = 0.9;
    group.add(ring1, ring2);
    const shards: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 5), glowMat(i % 2 === 0 ? '#38bdf8' : '#fef08a', 0.9));
      group.add(shard);
      shards.push(shard);
    }
    updaters.push((t) => {
      ring1.rotation.z = t * 1.4;
      ring1.rotation.x = 0.65 + Math.sin(t * 1.5) * 0.25;
      ring2.rotation.z = -t * 1.8;
      ring2.rotation.y = 0.8 + Math.cos(t * 1.3) * 0.3;
      shards.forEach((sh, i) => {
        const a = t * 1.7 + (i / 6) * Math.PI * 2;
        sh.position.set(Math.cos(a) * 2.45, Math.sin(a * 2) * 1.0, Math.sin(a) * 1.2);
        sh.rotation.z = -a;
      });
    });
  } else if (card.id === 'doctor_strange' || card.id === 'wong') {
    // Twin golden Eldritch spell mandalas spinning!
    for (const dir of [-1, 1]) {
      const m = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 8, 48), glowMat('#fbbf24', 0.9));
      const sq1 = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.82, 4), glowMat('#f59e0b', 0.85));
      const sq2 = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.82, 4), glowMat('#fef08a', 0.85));
      sq2.rotation.z = Math.PI / 4;
      m.add(ring, sq1, sq2);
      m.position.set(dir * 2.15, 0.2, 0.45);
      m.rotation.y = dir * 0.35;
      group.add(m);
      updaters.push((t) => {
        m.rotation.z = t * 1.35 * dir;
        m.position.y = 0.2 + Math.sin(t * 2.0 + dir) * 0.18;
      });
    }
  } else if (card.id === 'scarlet_witch') {
    // Swirling crimson chaos hex spheres + fractured rings
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.0 + i * 0.28, 0.035, 8, 64), glowMat(i % 2 === 0 ? '#f43f5e' : '#fda4af', 0.78));
      group.add(ring);
      updaters.push((t) => {
        ring.rotation.x = t * (0.5 + i * 0.18);
        ring.rotation.y = t * (0.35 - i * 0.12);
        ring.rotation.z = i * 0.8;
      });
    }
    const orbs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), glowMat('#fb7185', 0.95));
      group.add(orb);
      orbs.push(orb);
    }
    updaters.push((t) => {
      orbs.forEach((o, i) => {
        const a = t * 1.5 + (i / 4) * Math.PI * 2;
        o.position.set(Math.cos(a) * 2.3, Math.sin(a * 2.0) * 1.15, Math.sin(a) * 0.85);
        const s = 0.8 + 0.35 * Math.sin(t * 5 + i);
        o.scale.setScalar(s);
      });
    });
  } else {
    // Universal badass dual cosmic energy rings + floating prism crystals
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.04, 10, 64), glowMat(accent, 0.78));
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.028, 10, 64), glowMat(secondary, 0.6));
    r1.rotation.x = 0.45;
    r2.rotation.x = -0.65;
    group.add(r1, r2);

    const crystals: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), metalMat(i % 2 === 0 ? accent : secondary, accent, 1.4));
      group.add(cr);
      crystals.push(cr);
    }
    updaters.push((t) => {
      r1.rotation.z = t * 0.6;
      r2.rotation.z = -t * 0.42;
      r2.rotation.y = Math.sin(t * 0.5) * 0.35;
      crystals.forEach((cr, i) => {
        const a = t * 0.9 + (i / 4) * Math.PI * 2;
        cr.position.set(Math.cos(a) * 2.5, Math.sin(a * 1.6) * 0.85, Math.sin(a) * 1.2);
        cr.rotation.y = t * 2.2;
      });
    });
  }

  return {
    group,
    update: (t, dt) => {
      for (const fn of updaters) fn(t, dt);
    },
    dispose: () => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
    }
  };
}
