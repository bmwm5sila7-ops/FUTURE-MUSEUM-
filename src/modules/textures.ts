import * as THREE from 'three';

/**
 * Procedural Canvas & DataTexture library with caching, SRGB color space,
 * anisotropic filtering, and full disposal support.
 */
export class ProceduralTextureLibrary {
  private cache = new Map<string, THREE.Texture>();
  private maxAnisotropy: number;

  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = maxAnisotropy;
  }

  private register(key: string, tex: THREE.Texture, isColor = true): THREE.Texture {
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.anisotropy = this.maxAnisotropy;
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  public getTerrazzoFloorTexture(lite = false): THREE.Texture {
    const key = `terrazzo_${lite ? 'lite' : 'hd'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const size = lite ? 256 : 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    // Architectural off-white cool stone base
    ctx.fillStyle = '#e9edf2';
    ctx.fillRect(0, 0, size, size);

    // Subtle terrazzo aggregate flecks
    const count = lite ? 260 : 680;
    const tones = ['#cbd5e1', '#94a3b8', '#ffffff', '#64748b', '#d4dce6'];
    for (let i = 0; i < count; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      const r = 1 + (i % 4) * (lite ? 0.7 : 1.0);
      ctx.fillStyle = tones[i % tones.length];
      ctx.globalAlpha = 0.35 + (i % 3) * 0.12;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Fine architectural slab grid lines
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
    ctx.lineWidth = lite ? 1 : 2;
    ctx.strokeRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 10);
    return this.register(key, tex, true);
  }

  public getBrushedMetalTexture(lite = false): THREE.Texture {
    const key = `brushed_metal_${lite ? 'lite' : 'hd'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const size = lite ? 128 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#c8d1dc';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const shade = 185 + Math.floor(Math.sin(y * 0.7) * 18 + ((y * 17) % 19));
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      ctx.fillRect(0, y, size, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return this.register(key, tex, true);
  }

  public getGoldFoilHexTexture(lite = false): THREE.Texture {
    const key = `gold_hex_${lite ? 'lite' : 'hd'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const size = lite ? 128 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#facc15');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(113, 63, 18, 0.38)';
    ctx.lineWidth = 2;
    const step = size / 8;
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return this.register(key, tex, true);
  }

  public getSaturnBodyTexture(lite = false): THREE.Texture {
    const key = `saturn_body_${lite ? 'lite' : 'hd'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const w = lite ? 256 : 512;
    const h = lite ? 128 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    const bands = [
      '#7a6d58',
      '#b7a37e',
      '#d9c69e',
      '#e5d5b0',
      '#c8b38a',
      '#e9d9b8',
      '#cfb991',
      '#a6906d',
      '#d5c199',
      '#8b7b62',
    ];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    bands.forEach((c, idx) => grad.addColorStop(idx / (bands.length - 1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle atmospheric swirls
    for (let i = 0; i < 40; i++) {
      const y = (i / 40) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(90,70,40,0.06)';
      ctx.fillRect(0, y, w, h / 65);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return this.register(key, tex, true);
  }

  public getSaturnRingTexture(lite = false): THREE.Texture {
    const key = `saturn_ring_${lite ? 'lite' : 'hd'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const size = lite ? 256 : 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    const radial = ctx.createRadialGradient(cx, cy, size * 0.24, cx, cy, size * 0.49);
    radial.addColorStop(0.0, 'rgba(190, 175, 145, 0.0)');
    radial.addColorStop(0.08, 'rgba(180, 165, 138, 0.35)');
    radial.addColorStop(0.24, 'rgba(225, 208, 175, 0.85)');
    radial.addColorStop(0.42, 'rgba(240, 224, 192, 0.92)');
    radial.addColorStop(0.55, 'rgba(80, 72, 62, 0.15)'); // Cassini division
    radial.addColorStop(0.62, 'rgba(218, 200, 168, 0.78)');
    radial.addColorStop(0.86, 'rgba(195, 180, 152, 0.55)');
    radial.addColorStop(1.0, 'rgba(180, 165, 140, 0.0)');

    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    return this.register(key, tex, true);
  }

  public getContactShadowTexture(): THREE.Texture {
    const key = 'contact_shadow';
    const existing = this.cache.get(key);
    if (existing) return existing;

    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    return this.register(key, tex, true);
  }

  public getWallPlaqueTexture(title: string, subtitle: string, accentHex: string): THREE.Texture {
    const key = `plaque_${title}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const w = 512;
    const h = 160;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 10, h);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(subtitle.toUpperCase().slice(0, 44), 32, 48);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 32px serif';
    ctx.fillText(title.slice(0, 32), 32, 102);

    const tex = new THREE.CanvasTexture(canvas);
    return this.register(key, tex, true);
  }

  public disposeAll(): void {
    this.cache.forEach((tex) => tex.dispose());
    this.cache.clear();
  }
}
