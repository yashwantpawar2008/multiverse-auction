import * as THREE from 'three';

interface ParticleBurst {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
}

interface ComicPop {
  sprite: THREE.Sprite;
  age: number;
  maxAge: number;
  baseY: number;
}

interface BoltLine {
  line: THREE.Line;
  age: number;
  maxAge: number;
}

export class VFXEngine {
  private scene: THREE.Scene;
  private bursts: ParticleBurst[] = [];
  private waves: ShockwaveRing[] = [];
  private pops: ComicPop[] = [];
  private bolts: BoltLine[] = [];
  private ambientStars: THREE.Points;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.ambientStars = this.createAmbientEmbers();
    this.scene.add(this.ambientStars);
  }

  private createAmbientEmbers(): THREE.Points {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#fbbf24'),
      new THREE.Color('#f43f5e'),
      new THREE.Color('#e2e8f0')
    ];
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 24;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 14 - 1;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const c = palette[i % palette.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    return new THREE.Points(geo, mat);
  }

  public spawnBurst(origin: THREE.Vector3, colorHex: string, count = 70, speed = 7.5, life = 0.95) {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const col = new THREE.Color(colorHex);
    const cols = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const sp = speed * (0.35 + Math.random() * 0.95);
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * sp;
      vel[i * 3 + 1] = Math.abs(Math.cos(phi)) * sp * 0.95 + 1.2;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * sp;

      const shade = 0.8 + Math.random() * 0.4;
      cols[i * 3] = Math.min(1, col.r * shade + 0.12);
      cols[i * 3 + 1] = Math.min(1, col.g * shade + 0.08);
      cols[i * 3 + 2] = Math.min(1, col.b * shade + 0.06);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.bursts.push({ points, velocities: vel, age: 0, maxAge: life });
  }

  public spawnShockwave(origin: THREE.Vector3, colorHex: string, startScale = 0.5, endScale = 9.5, maxAge = 0.72, vertical = false) {
    const geo = new THREE.RingGeometry(0.75, 1.0, 48);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    if (!vertical) mesh.rotation.x = -Math.PI / 2;
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.waves.push({ mesh, age: 0, maxAge, startScale, endScale });
  }

  public spawnLightning(from: THREE.Vector3, to: THREE.Vector3, colorHex = '#38bdf8', maxAge = 0.38) {
    const segments = 12;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const p = new THREE.Vector3().lerpVectors(from, to, f);
      if (i > 0 && i < segments) {
        const jitter = Math.sin(f * Math.PI) * 0.75;
        p.x += (Math.random() - 0.5) * jitter;
        p.y += (Math.random() - 0.5) * jitter;
        p.z += (Math.random() - 0.5) * jitter;
      }
      pts.push(p);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.bolts.push({ line, age: 0, maxAge });
  }

  public spawnComicPop(text: string, origin: THREE.Vector3, colorHex = '#fbbf24', size = 2.8, maxAge = 1.25) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d')!;

    // Jagged starburst behind text
    ctx.save();
    ctx.translate(256, 96);
    ctx.fillStyle = colorHex;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 10;
    ctx.beginPath();
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const rx = i % 2 === 0 ? 225 : 168;
      const ry = i % 2 === 0 ? 80 : 54;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rx, Math.sin(a) * ry);
      else ctx.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 84px "Bangers", "Impact", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(text, 0, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 0, 4);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(origin);
    sprite.scale.set(size * 1.45, size * 0.56, 1);
    this.scene.add(sprite);
    this.pops.push({ sprite, age: 0, maxAge, baseY: origin.y });
  }

  public clearPops() {
    for (const pop of this.pops) {
      this.scene.remove(pop.sprite);
      pop.sprite.material.map?.dispose();
      pop.sprite.material.dispose();
    }
    this.pops = [];
  }

  public spawnFireworks(center: THREE.Vector3) {
    const colors = ['#fbbf24', '#38bdf8', '#f43f5e', '#10b981', '#e879f9'];
    for (let i = 0; i < 4; i++) {
      const p = center.clone().add(
        new THREE.Vector3((Math.random() - 0.5) * 10, 2.5 + Math.random() * 4.5, (Math.random() - 0.5) * 6)
      );
      this.spawnBurst(p, colors[i % colors.length], 65, 8.5, 1.35);
    }
  }

  public update(dt: number, elapsed: number) {
    // Rise & gently swirl ambient cosmic embers
    this.ambientStars.rotation.y = elapsed * 0.04;
    const starPos = this.ambientStars.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < starPos.count; i++) {
      let y = starPos.getY(i) + dt * (0.28 + (i % 5) * 0.06);
      if (y > 14) y = -1;
      starPos.setY(i, y);
    }
    starPos.needsUpdate = true;

    // Update bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      if (b.age >= b.maxAge) {
        this.scene.remove(b.points);
        b.points.geometry.dispose();
        (b.points.material as THREE.Material).dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      const p = b.points.geometry.attributes.position as THREE.BufferAttribute;
      const t = b.age / b.maxAge;
      for (let k = 0; k < p.count; k++) {
        b.velocities[k * 3 + 1] -= 9.5 * dt;
        p.setXYZ(
          k,
          p.getX(k) + b.velocities[k * 3] * dt,
          p.getY(k) + b.velocities[k * 3 + 1] * dt,
          p.getZ(k) + b.velocities[k * 3 + 2] * dt
        );
      }
      p.needsUpdate = true;
      (b.points.material as THREE.PointsMaterial).opacity = 1 - t * t;
    }

    // Update shockwaves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.age += dt;
      if (w.age >= w.maxAge) {
        this.scene.remove(w.mesh);
        w.mesh.geometry.dispose();
        (w.mesh.material as THREE.Material).dispose();
        this.waves.splice(i, 1);
        continue;
      }
      const t = w.age / w.maxAge;
      const ease = 1 - Math.pow(1 - t, 3);
      w.mesh.scale.setScalar(w.startScale + (w.endScale - w.startScale) * ease);
      (w.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
    }

    // Update comic pops
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const pop = this.pops[i];
      pop.age += dt;
      if (pop.age >= pop.maxAge) {
        this.scene.remove(pop.sprite);
        pop.sprite.material.map?.dispose();
        pop.sprite.material.dispose();
        this.pops.splice(i, 1);
        continue;
      }
      const t = pop.age / pop.maxAge;
      const bounce = t < 0.16 ? 0.35 + (t / 0.16) * 0.9 : t < 0.28 ? 1.25 - ((t - 0.16) / 0.12) * 0.25 : 1.0;
      pop.sprite.scale.set(3.85 * bounce, 1.44 * bounce, 1);
      pop.sprite.position.y = pop.baseY + t * 0.65;
      pop.sprite.material.opacity = t > 0.6 ? (1 - t) / 0.4 : 1;
    }

    // Update lightning bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const bl = this.bolts[i];
      bl.age += dt;
      if (bl.age >= bl.maxAge) {
        this.scene.remove(bl.line);
        bl.line.geometry.dispose();
        (bl.line.material as THREE.Material).dispose();
        this.bolts.splice(i, 1);
        continue;
      }
      (bl.line.material as THREE.LineBasicMaterial).opacity = 1 - bl.age / bl.maxAge;
    }
  }
}
