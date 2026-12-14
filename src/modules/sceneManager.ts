import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DepartmentId,
  getDepartmentById,
  getExhibitsByDepartment,
} from '../data/catalog';
import {
  buildMuseumHall,
  disposeObject3D,
  MuseumHallBuild,
  PEDESTAL_HEIGHT,
} from './architecture';
import { AnimatedExhibitHandle, buildExhibitModel } from './exhibits';
import { ProceduralTextureLibrary } from './textures';

export type CameraMode = 'walk' | 'inspect';

export interface SceneCallbacks {
  onSelectExhibit: (exhibitId: string | null) => void;
  onHoverExhibit: (exhibitId: string | null) => void;
  onModeChange: (mode: CameraMode) => void;
  onContextLost: (lost: boolean) => void;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camPosGoal = new THREE.Vector3();
const _camTargetGoal = new THREE.Vector3();
const _lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class MuseumSceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  public readonly isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private textures: ProceduralTextureLibrary;

  private activeDepartment: DepartmentId = 'space';
  private activeHall: MuseumHallBuild | null = null;
  private exhibitHandles: AnimatedExhibitHandle[] = [];
  private selectedExhibitId: string | null = null;
  private hoveredExhibitId: string | null = null;

  private mode: CameraMode = 'walk';
  private transitioning = false;
  private liteMode: boolean;
  private animationsEnabled = true;

  // Walk camera orientation & input state
  private walkPos = new THREE.Vector3(0, 1.72, 6.2);
  private walkYaw = 0;
  private walkPitch = -0.05;
  private keys = new Set<string>();
  private touchMove = { x: 0, z: 0 };

  // Pointer drag tracking for look & click disambiguation
  private pointerDown = false;
  private pointerMoved = 0;
  private lastPointer = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Clock();
  private elapsed = 0;
  private frameId = 0;
  private disposed = false;

  // Lighting refs
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  constructor(
    container: HTMLElement,
    callbacks: SceneCallbacks,
    initialDepartment: DepartmentId,
    initialLiteMode: boolean,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.liteMode = initialLiteMode || this.isSoftwareGl;
    this.activeDepartment = initialDepartment;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe9eff6);
    this.scene.fog = new THREE.FogExp2(0xe9eff6, 0.016);

    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 90);
    this.camera.position.copy(this.walkPos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !this.liteMode,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl || this.liteMode ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && !this.liteMode;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    // Mandatory studio environment reflection map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmremGenerator.dispose();

    const maxAniso = this.isSoftwareGl ? 1 : Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    this.textures = new ProceduralTextureLibrary(maxAniso);

    // Three-point architectural museum lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.95);
    this.hemiLight.position.set(0, 12, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    this.keyLight.position.set(8, 13, 6);
    this.keyLight.castShadow = !this.isSoftwareGl && !this.liteMode;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 36;
    const d = 14;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    this.rimLight.position.set(-9, 8, -10);
    this.scene.add(this.rimLight);

    // OrbitControls (enabled only in Inspect Mode)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.45;
    this.controls.maxDistance = 6.2;
    this.controls.minPolarAngle = 0.18;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.enabled = false;
    this.controls.addEventListener('start', () => {
      // Cancel scripted transition immediately when user interacts
      this.transitioning = false;
    });

    // Raycast only on layer 1 (hit proxies)
    this.raycaster.layers.set(1);

    this.bindEvents();
    this.loadDepartment(initialDepartment);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.clock.start();
    this.tick();
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private unbindEvents(): void {
    const canvas = this.renderer.domElement;
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);

    canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private onContextRestored = (): void => {
    this.callbacks.onContextLost(false);
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    this.keys.add(e.code);
    if (e.code === 'Escape' && this.mode === 'inspect') {
      this.exitInspect();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDown = true;
    this.pointerMoved = 0;
    this.lastPointer.x = e.clientX;
    this.lastPointer.y = e.clientY;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.pointerDown && this.mode === 'walk') {
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.pointerMoved += Math.hypot(dx, dy);
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      this.transitioning = false;
      this.walkYaw += dx * 0.0032;
      this.walkPitch = THREE.MathUtils.clamp(
        this.walkPitch + dy * 0.0028,
        -0.62,
        0.65,
      );
      return;
    }

    if (this.pointerDown) {
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.pointerMoved += Math.hypot(dx, dy);
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    }

    // Throttled hover raycast (50ms)
    const now = performance.now();
    if (now - this.lastHoverCheck < 55 || !this.activeHall) return;
    this.lastHoverCheck = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_pointerNdc, this.camera);

    const proxies = this.activeHall.pedestals.map((p) => p.hitProxy);
    const hits = this.raycaster.intersectObjects(proxies, false);
    const hitId = hits.length > 0 ? (hits[0].object.userData.exhibitId as string) : null;

    if (hitId !== this.hoveredExhibitId) {
      this.hoveredExhibitId = hitId;
      this.renderer.domElement.style.cursor = hitId ? 'pointer' : this.mode === 'walk' ? 'grab' : 'move';
      this.callbacks.onHoverExhibit(hitId);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.pointerDown) return;
    this.pointerDown = false;

    // Treat as intentional click/tap if pointer moved less than 8px
    if (this.pointerMoved < 8 && this.activeHall) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(_pointerNdc, this.camera);
        const proxies = this.activeHall.pedestals.map((p) => p.hitProxy);
        const hits = this.raycaster.intersectObjects(proxies, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.exhibitId as string;
          this.selectExhibit(id);
        }
      }
    }
  };

  public loadDepartment(departmentId: DepartmentId, resetWalkPosition = true): void {
    this.activeDepartment = departmentId;

    // Dispose previous wing hall & exhibit models to free GPU memory immediately
    if (this.activeHall) {
      this.scene.remove(this.activeHall.group);
      disposeObject3D(this.activeHall.group);
      this.activeHall = null;
      this.exhibitHandles = [];
    }

    const dept = getDepartmentById(departmentId);
    const exhibits = getExhibitsByDepartment(departmentId);

    // Match scene atmosphere subtly to active department
    const bgCol = new THREE.Color(dept.hallAmbientHex);
    this.scene.background = bgCol;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(bgCol);
    }

    const hall = buildMuseumHall(
      dept,
      exhibits,
      this.textures,
      this.liteMode,
      this.isSoftwareGl,
    );

    hall.pedestals.forEach((slot) => {
      const handle = buildExhibitModel(
        slot.exhibit.id,
        this.textures,
        this.liteMode,
        this.isSoftwareGl,
      );
      slot.exhibitMount.add(handle.group);
      this.exhibitHandles.push(handle);
    });

    this.activeHall = hall;
    this.scene.add(hall.group);

    if (resetWalkPosition) {
      this.mode = 'walk';
      this.controls.enabled = false;
      this.selectedExhibitId = null;
      this.walkPos.set(0, 1.72, 6.2);
      this.walkYaw = 0;
      this.walkPitch = -0.05;
      this.camera.position.copy(this.walkPos);
      _lookEuler.set(this.walkPitch, this.walkYaw, 0);
      this.camera.quaternion.setFromEuler(_lookEuler);
      this.transitioning = false;
      this.callbacks.onSelectExhibit(null);
      this.callbacks.onModeChange('walk');
    }
  }

  public selectExhibit(exhibitId: string): void {
    if (!this.activeHall) return;
    const slot = this.activeHall.pedestals.find((p) => p.exhibit.id === exhibitId);
    if (!slot) return;

    this.selectedExhibitId = exhibitId;
    this.mode = 'inspect';
    this.controls.enabled = true;
    this.transitioning = true;

    const [px, , pz] = slot.exhibit.pedestalPos;
    _camTargetGoal.set(px, PEDESTAL_HEIGHT + 0.58, pz);

    // Choose natural viewing angle facing toward the center walkway
    const angleToCenter = Math.atan2(-px, 4.5 - pz);
    const dist = 2.75;
    _camPosGoal.set(
      px + Math.sin(angleToCenter) * dist,
      PEDESTAL_HEIGHT + 1.05,
      pz + Math.cos(angleToCenter) * dist,
    );

    this.callbacks.onSelectExhibit(exhibitId);
    this.callbacks.onModeChange('inspect');
  }

  public exitInspect(): void {
    if (this.mode === 'walk') return;
    this.mode = 'walk';
    this.controls.enabled = false;

    if (this.selectedExhibitId && this.activeHall) {
      const slot = this.activeHall.pedestals.find(
        (p) => p.exhibit.id === this.selectedExhibitId,
      );
      if (slot) {
        const [px, , pz] = slot.exhibit.pedestalPos;
        const dirX = -px * 0.35;
        this.walkPos.set(
          THREE.MathUtils.clamp(px + dirX, -9.5, 9.5),
          1.72,
          THREE.MathUtils.clamp(pz + 3.4, -9.5, 8.2),
        );
        this.walkYaw = Math.atan2(this.walkPos.x - px, this.walkPos.z - pz);
        this.walkPitch = -0.06;
      }
    }

    this.selectedExhibitId = null;
    this.transitioning = true;
    this.callbacks.onSelectExhibit(null);
    this.callbacks.onModeChange('walk');
  }

  public setWalkInput(x: number, z: number): void {
    this.touchMove.x = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMove.z = THREE.MathUtils.clamp(z, -1, 1);
  }

  public setAnimationsEnabled(enabled: boolean): void {
    this.animationsEnabled = enabled;
  }

  public setLiteMode(lite: boolean): void {
    const effectiveLite = lite || this.isSoftwareGl;
    if (this.liteMode === effectiveLite) return;
    this.liteMode = effectiveLite;

    this.renderer.shadowMap.enabled = !effectiveLite;
    this.keyLight.castShadow = !effectiveLite;
    this.renderer.setPixelRatio(
      effectiveLite ? 1 : Math.min(window.devicePixelRatio, 2),
    );

    const prevSelected = this.selectedExhibitId;
    this.loadDepartment(this.activeDepartment, false);
    if (prevSelected) {
      this.selectExhibit(prevSelected);
    }
  }

  private updateWalkMovement(delta: number): void {
    if (!this.activeHall || this.mode !== 'walk') return;

    let forwardInput = this.touchMove.z;
    let strafeInput = this.touchMove.x;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafeInput += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafeInput -= 1;

    if (Math.abs(forwardInput) > 0.01 || Math.abs(strafeInput) > 0.01) {
      this.transitioning = false;
      const speed = 4.6 * delta;

      _forward.set(-Math.sin(this.walkYaw), 0, -Math.cos(this.walkYaw));
      _right.set(Math.cos(this.walkYaw), 0, -Math.sin(this.walkYaw));

      _moveDir
        .set(0, 0, 0)
        .addScaledVector(_forward, forwardInput)
        .addScaledVector(_right, strafeInput);
      if (_moveDir.lengthSq() > 1) _moveDir.normalize();

      this.walkPos.addScaledVector(_moveDir, speed);

      // Clamp to hall architectural walls
      const { bounds } = this.activeHall;
      this.walkPos.x = THREE.MathUtils.clamp(this.walkPos.x, bounds.minX, bounds.maxX);
      this.walkPos.z = THREE.MathUtils.clamp(this.walkPos.z, bounds.minZ, bounds.maxZ);

      // Soft radial collision avoidance around exhibit pedestals
      for (const slot of this.activeHall.pedestals) {
        const [px, , pz] = slot.exhibit.pedestalPos;
        const dx = this.walkPos.x - px;
        const dz = this.walkPos.z - pz;
        const dist = Math.hypot(dx, dz);
        const minRadius = 2.05;
        if (dist < minRadius && dist > 0.0001) {
          this.walkPos.x = px + (dx / dist) * minRadius;
          this.walkPos.z = pz + (dz / dist) * minRadius;
        }
      }
    }

    if (this.transitioning) {
      const k = 1 - Math.exp(-7 * delta);
      this.camera.position.lerp(this.walkPos, k);
      _lookEuler.set(this.walkPitch, this.walkYaw, 0);
      const targetQuat = this.camera.quaternion.clone().setFromEuler(_lookEuler);
      this.camera.quaternion.slerp(targetQuat, k);
      if (this.camera.position.distanceTo(this.walkPos) < 0.04) {
        this.transitioning = false;
      }
    } else {
      const k = 1 - Math.exp(-14 * delta);
      this.camera.position.lerp(this.walkPos, k);
      _lookEuler.set(this.walkPitch, this.walkYaw, 0);
      this.camera.quaternion.setFromEuler(_lookEuler);
    }
  }

  private updateInspectCamera(delta: number): void {
    if (this.mode !== 'inspect') return;

    if (this.transitioning) {
      const k = 1 - Math.exp(-6.5 * delta);
      this.camera.position.lerp(_camPosGoal, k);
      this.controls.target.lerp(_camTargetGoal, k);
      if (
        this.camera.position.distanceTo(_camPosGoal) < 0.03 &&
        this.controls.target.distanceTo(_camTargetGoal) < 0.03
      ) {
        this.transitioning = false;
      }
    }

    this.controls.update();
  }

  private updatePedestalHighlights(): void {
    if (!this.activeHall) return;
    for (const slot of this.activeHall.pedestals) {
      const mat = slot.ringMesh.material as THREE.MeshBasicMaterial;
      const isSelected = slot.exhibit.id === this.selectedExhibitId;
      const isHovered = slot.exhibit.id === this.hoveredExhibitId;
      mat.opacity = isSelected ? 0.92 : isHovered ? 0.72 : 0.34;
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    if (this.animationsEnabled) {
      this.elapsed += delta;
      for (let i = 0; i < this.exhibitHandles.length; i++) {
        this.exhibitHandles[i].update(this.elapsed, delta);
      }
    }

    if (this.mode === 'walk') {
      this.updateWalkMovement(delta);
    } else {
      this.updateInspectCamera(delta);
    }

    this.updatePedestalHighlights();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindEvents();

    if (this.activeHall) {
      disposeObject3D(this.activeHall.group);
      this.activeHall = null;
    }
    this.textures.disposeAll();
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    this.controls.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
