import * as THREE from 'three';
import type { FoilSkin } from '../game/types';

export function getFoilParams(skin: FoilSkin): { hueShift: number; intensity: number; mono: number } {
  switch (skin) {
    case 'PRISM':
      return { hueShift: 0.42, intensity: 1.05, mono: 0.0 };
    case 'VIBRANIUM':
      return { hueShift: 0.62, intensity: 0.9, mono: 0.25 };
    case 'NOIR':
      return { hueShift: 0.0, intensity: 0.72, mono: 0.82 };
    default:
      return { hueShift: 0.08, intensity: 0.78, mono: 0.0 };
  }
}

export function createCardFoilMaterial(texture: THREE.Texture, rarityColor: string, glowStrength: number, skin: FoilSkin = 'CLASSIC'): THREE.ShaderMaterial {
  const foil = getFoilParams(skin);
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uTime: { value: 0 },
      uRarityColor: { value: new THREE.Color(rarityColor) },
      uGlow: { value: glowStrength },
      uFoilIntensity: { value: foil.intensity },
      uHueShift: { value: foil.hueShift },
      uMono: { value: foil.mono },
      uFlash: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform vec3 uRarityColor;
      uniform float uGlow;
      uniform float uFoilIntensity;
      uniform float uHueShift;
      uniform float uMono;
      uniform float uFlash;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      vec3 palette(float t) {
        vec3 a = vec3(0.55, 0.52, 0.58);
        vec3 b = vec3(0.45, 0.45, 0.45);
        vec3 c = vec3(1.0, 1.0, 1.0);
        vec3 d = vec3(0.00 + uHueShift, 0.33 + uHueShift, 0.67 + uHueShift);
        return a + b * cos(6.28318 * (c * t + d));
      }

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        vec3 base = tex.rgb;
        float lum = dot(base, vec3(0.299, 0.587, 0.114));
        base = mix(base, vec3(lum * 1.08), uMono * 0.72);

        float ndv = clamp(abs(dot(normalize(vNormalWorld), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.8);

        // Diagonal rainbow holographic foil diffraction
        float angleShift = vViewDir.x * 1.1 + vViewDir.y * 0.7;
        float holoBand = sin((vUv.x * 7.5 + vUv.y * 5.2) + angleShift * 3.8 + uTime * 1.3);
        vec3 holo = palette(vUv.x * 0.9 + vUv.y * 0.6 + angleShift * 0.55 + uTime * 0.12);

        // Crisp metallic sweep gleam
        float gleamPos = fract(uTime * 0.28);
        float gleam = smoothstep(0.08, 0.0, abs((vUv.x * 0.7 + vUv.y * 0.3) - gleamPos));

        // Edge border highlight where cards have metallic frames
        float edgeMask = smoothstep(0.36, 0.49, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));

        vec3 color = base;
        color += holo * (0.12 + 0.10 * max(0.0, holoBand)) * uFoilIntensity * (0.32 + edgeMask * 0.85) * (0.4 + uGlow * 0.32);
        color += vec3(1.0, 0.98, 0.92) * gleam * (0.10 + edgeMask * 0.32);
        color += uRarityColor * fresnel * (0.50 + uGlow * 0.42);
        color += vec3(1.0, 0.96, 0.85) * uFlash * 0.72;

        gl_FragColor = vec4(color, tex.a);
      }
    `,
    side: THREE.FrontSide
  });
}

export function createArenaFloorMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color('#38bdf8') },
      uPulse: { value: 0 },
      uPulseOrigin: { value: new THREE.Vector2(0, 0) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPos = worldPos.xz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uAccent;
      uniform float uPulse;
      uniform vec2 uPulseOrigin;
      varying vec2 vPos;

      void main() {
        float r = length(vPos);
        vec3 base = mix(vec3(0.045, 0.055, 0.088), vec3(0.015, 0.018, 0.03), smoothstep(2.0, 22.0, r));

        // Concentric metallic stage rings
        float ring1 = smoothstep(0.08, 0.0, abs(r - 3.0));
        float ring2 = smoothstep(0.10, 0.0, abs(r - 6.2));
        float ring3 = smoothstep(0.12, 0.0, abs(r - 10.5));
        float ring4 = smoothstep(0.14, 0.0, abs(r - 15.8));

        // Subtle radial angle lines like Stark arc compass
        float ang = atan(vPos.y, vPos.x);
        float spokes = smoothstep(0.025, 0.0, abs(sin(ang * 6.0))) * smoothstep(2.6, 3.3, r) * (1.0 - smoothstep(10.0, 16.0, r));

        // Rotating scanner sweep
        float sweep = smoothstep(0.28, 0.0, abs(sin((ang - uTime * 0.45) * 0.5))) * smoothstep(2.8, 3.2, r) * (1.0 - smoothstep(9.0, 15.0, r));

        // Reactive bid/gavel shockwave
        float pr = length(vPos - uPulseOrigin);
        float waveRadius = (1.0 - uPulse) * 14.0;
        float shock = smoothstep(0.75, 0.0, abs(pr - waveRadius)) * uPulse;

        vec3 col = base;
        col += uAccent * (ring1 * 0.9 + ring2 * 0.48 + ring3 * 0.35 + ring4 * 0.25);
        col += vec3(0.95, 0.78, 0.35) * ring2 * 0.32;
        col += uAccent * spokes * 0.16;
        col += uAccent * sweep * 0.12;
        col += mix(uAccent, vec3(1.0, 0.92, 0.65), 0.5) * shock * 1.35;

        // Subtle outer vignette fade
        float alpha = 1.0 - smoothstep(18.0, 24.0, r);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true
  });
}

export function createSpotlightMaterial(colorHex: string, opacity = 0.16): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vViewFalloff;
      void main() {
        vUv = uv;
        vec3 n = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vec3 viewDir = normalize(-mvPos.xyz);
        vViewFalloff = pow(abs(dot(n, viewDir)), 1.5);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying float vViewFalloff;
      void main() {
        float vertical = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float shimmer = 0.88 + 0.12 * sin(vUv.y * 18.0 - uTime * 2.5);
        float alpha = vertical * vViewFalloff * uOpacity * shimmer;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

export function createAuraRingMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uUrgency: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uUrgency;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float ring = smoothstep(0.14, 0.0, abs(r - 0.78));
        float energy = 0.55 + 0.45 * sin(ang * 8.0 - uTime * (3.0 + uUrgency * 6.0));
        vec3 col = mix(uColor, vec3(1.0, 0.25, 0.25), uUrgency * 0.65);
        float alpha = ring * energy * (0.65 + uUrgency * 0.35);
        gl_FragColor = vec4(col * 1.4, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}
