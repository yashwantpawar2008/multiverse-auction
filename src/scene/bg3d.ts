import * as THREE from 'three';

export class Bg3D {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rings: THREE.Mesh[] = [];
  private embers: THREE.Points;
  private accent = new THREE.Color('#38bdf8');
  private targetAccent = new THREE.Color('#38bdf8');
  private shake = 0;
  private raf = 0;
  private clock = new THREE.Clock();

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#040711');
    this.scene.fog = new THREE.FogExp2('#040711', 0.045);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 80);
    this.camera.position.set(0, 0, 11);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(this.renderer.domElement);

    // Glowing multiverse incursion portal rings
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.TorusGeometry(3.4 + i * 1.15, 0.035 + (i === 0 ? 0.02 : 0), 10, 72);
      const mat = new THREE.MeshBasicMaterial({
        color: this.accent.clone(),
        transparent: true,
        opacity: 0.28 - i * 0.04,
        blending: THREE.AdditiveBlending
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.z = -4 - i * 1.8;
      this.scene.add(m);
      this.rings.push(m);
    }

    // Cosmic starfield & rising embers
    const count = 460;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = -Math.random() * 20 + 4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.embers = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        size: 0.095,
        color: '#bae6fd',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.scene.add(this.embers);

    window.addEventListener('resize', () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    });

    this.loop();
  }

  public setMood(hex: string) {
    this.targetAccent.set(hex);
  }

  public pulse(strength = 0.28) {
    this.shake = Math.max(this.shake, strength);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    this.accent.lerp(this.targetAccent, Math.min(1, dt * 2.5));
    this.rings.forEach((r, i) => {
      r.rotation.z = t * (0.12 + i * 0.04) * (i % 2 === 0 ? 1 : -1);
      r.rotation.x = Math.sin(t * 0.22 + i) * 0.28;
      r.rotation.y = Math.cos(t * 0.18 + i) * 0.22;
      (r.material as THREE.MeshBasicMaterial).color.copy(this.accent);
    });
    (this.embers.material as THREE.PointsMaterial).color.copy(this.accent).lerp(new THREE.Color('#ffffff'), 0.45);
    this.embers.rotation.z = t * 0.015;
    const p = this.embers.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + dt * (0.35 + (i % 4) * 0.14);
      if (y > 10) y = -10;
      p.setY(i, y);
    }
    p.needsUpdate = true;

    this.camera.position.x = (Math.random() - 0.5) * this.shake + Math.sin(t * 0.2) * 0.35;
    this.camera.position.y = (Math.random() - 0.5) * this.shake + Math.cos(t * 0.18) * 0.2;
    this.shake = Math.max(0, this.shake - dt * 1.1);
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    cancelAnimationFrame(this.raf);
    this.renderer.dispose();
  }
}
