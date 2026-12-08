import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import type * as ThreeTypes from 'three';

type ThreeModule = typeof import('three');

@Component({
  selector: 'app-hero-scene',
  standalone: true,
  template: `
    <div class="hero-canvas-host" aria-hidden="true">
      <canvas #canvas class="hero-canvas"></canvas>
    </div>
  `,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        display: block;
        pointer-events: none;
        overflow: hidden;
        border-radius: inherit;
        z-index: 0;
      }

      .hero-canvas-host,
      .hero-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
})
export class HeroSceneComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true })
  private canvasRef!: ElementRef<HTMLCanvasElement>;

  private threeModule: ThreeModule | null = null;
  private destroyed = false;
  private renderer: ThreeTypes.WebGLRenderer | null = null;
  private scene: ThreeTypes.Scene | null = null;
  private camera: ThreeTypes.PerspectiveCamera | null = null;
  private waveMesh: ThreeTypes.Mesh | null = null;
  private waveMaterial: ThreeTypes.MeshBasicMaterial | null = null;
  private waveGeometry: ThreeTypes.PlaneGeometry | null = null;
  private particles: ThreeTypes.Points | null = null;
  private particleGeometry: ThreeTypes.BufferGeometry | null = null;
  private particleMaterial: ThreeTypes.PointsMaterial | null = null;
  private baseWaveY: Float32Array = new Float32Array(0);
  private particleBasePositions: Float32Array = new Float32Array(0);
  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private themeObserver: MutationObserver | null = null;
  private isVisible = true;
  private prefersReducedMotion = false;
  private pointerX = 0;
  private pointerY = 0;
  private scrollFactor = 0;
  private startTime = 0;

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (typeof window === 'undefined') return;
    this.pointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    this.pointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  };

  private readonly onScroll = (): void => {
    if (typeof window === 'undefined') return;
    this.scrollFactor = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
  };

  private readonly onVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isVisible && !this.prefersReducedMotion) {
      this.startLoop();
    }
  };

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    this.prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.ngZone.runOutsideAngular(() => {
      void this.initScene();
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.themeObserver?.disconnect();

    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('scroll', this.onScroll);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }

    this.waveGeometry?.dispose();
    this.waveMaterial?.dispose();
    this.particleGeometry?.dispose();
    this.particleMaterial?.dispose();
    this.renderer?.dispose();
    this.renderer = null;
  }

  private async initScene(): Promise<void> {
    const THREE = await import('three');
    if (this.destroyed) return;
    this.threeModule = THREE;

    const canvas = this.canvasRef.nativeElement;
    const width = Math.max(1, canvas.clientWidth || canvas.parentElement?.clientWidth || 800);
    const height = Math.max(1, canvas.clientHeight || canvas.parentElement?.clientHeight || 500);
    const isCompact = width < 768;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isCompact,
        powerPreference: 'high-performance',
      });
    } catch {
      this.renderer = null;
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(width, height, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    this.camera.position.set(0, 2.2, 8.2);
    this.camera.lookAt(0, 0.2, 0);

    // Organic wireframe contour wave representing fertile soil & growth layers
    const segX = isCompact ? 22 : 38;
    const segY = isCompact ? 14 : 24;
    this.waveGeometry = new THREE.PlaneGeometry(18, 10, segX, segY);
    this.waveGeometry.rotateX(-Math.PI / 2.35);

    const posAttr = this.waveGeometry.attributes['position'] as ThreeTypes.BufferAttribute;
    this.baseWaveY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      this.baseWaveY[i] = posAttr.getY(i);
    }

    this.waveMaterial = new THREE.MeshBasicMaterial({
      color: 0x2ea35f,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    this.waveMesh = new THREE.Mesh(this.waveGeometry, this.waveMaterial);
    this.waveMesh.position.set(0, -1.25, -1.2);
    this.scene.add(this.waveMesh);

    // Floating biostimulant particles (emerald + warm amber accents)
    const particleCount = isCompact ? 90 : 180;
    this.particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    this.particleBasePositions = new Float32Array(particleCount * 3);

    const emerald = new THREE.Color(0x3fb871);
    const amber = new THREE.Color(0xf8a116);
    const mint = new THREE.Color(0xa8bdb3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * 14;
      const y = (Math.random() - 0.35) * 6.5;
      const z = (Math.random() - 0.5) * 7;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      this.particleBasePositions[i3] = x;
      this.particleBasePositions[i3 + 1] = y;
      this.particleBasePositions[i3 + 2] = z;

      const palette = i % 5 === 0 ? amber : i % 3 === 0 ? mint : emerald;
      colors[i3] = palette.r;
      colors[i3 + 1] = palette.g;
      colors[i3 + 2] = palette.b;
    }

    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.particleMaterial = new THREE.PointsMaterial({
      size: isCompact ? 0.085 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particles = new THREE.Points(this.particleGeometry, this.particleMaterial);
    this.scene.add(this.particles);

    this.syncThemePalette();
    this.observeEnvironment(canvas);

    this.startTime = performance.now();
    this.renderFrame(0);

    if (!this.prefersReducedMotion) {
      this.startLoop();
    }
  }

  private observeEnvironment(canvas: HTMLCanvasElement): void {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !this.renderer || !this.camera) return;
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
        if (this.prefersReducedMotion) {
          this.renderFrame(0);
        }
      });
      this.resizeObserver.observe(canvas.parentElement);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.isVisible = entry?.isIntersecting ?? true;
          if (!this.isVisible) {
            this.stopLoop();
          } else if (!this.prefersReducedMotion && !document.hidden) {
            this.startLoop();
          }
        },
        { threshold: 0.02 }
      );
      this.intersectionObserver.observe(canvas);
    }

    if (typeof MutationObserver !== 'undefined') {
      this.themeObserver = new MutationObserver(() => {
        this.syncThemePalette();
        if (this.prefersReducedMotion) {
          this.renderFrame(0);
        }
      });
      this.themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }
  }

  private syncThemePalette(): void {
    const THREE = this.threeModule;
    if (!THREE) return;
    const isLight = document.body.classList.contains('theme-light');
    if (this.waveMaterial) {
      this.waveMaterial.color.setHex(isLight ? 0x17683a : 0x2ea35f);
      this.waveMaterial.opacity = isLight ? 0.16 : 0.26;
    }
    if (this.particleMaterial) {
      this.particleMaterial.opacity = isLight ? 0.55 : 0.78;
      this.particleMaterial.blending = isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
      this.particleMaterial.needsUpdate = true;
    }
  }

  private startLoop(): void {
    if (this.animationFrameId !== null) return;
    const tick = (now: number): void => {
      const elapsed = (now - this.startTime) * 0.001;
      this.renderFrame(elapsed);
      this.animationFrameId = window.requestAnimationFrame(tick);
    };
    this.animationFrameId = window.requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.animationFrameId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private renderFrame(elapsed: number): void {
    if (!this.renderer || !this.scene || !this.camera) return;

    if (this.waveGeometry) {
      const posAttr = this.waveGeometry.attributes['position'] as ThreeTypes.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const wave =
          Math.sin(x * 0.55 + elapsed * 0.9) * 0.24 +
          Math.cos(z * 0.65 + elapsed * 0.7) * 0.18;
        posAttr.setY(i, this.baseWaveY[i] + wave);
      }
      posAttr.needsUpdate = true;
    }

    if (this.particleGeometry && this.particles) {
      const posAttr = this.particleGeometry.attributes['position'] as ThreeTypes.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const i3 = i * 3;
        const bx = this.particleBasePositions[i3];
        const by = this.particleBasePositions[i3 + 1];
        const bz = this.particleBasePositions[i3 + 2];

        posAttr.setXYZ(
          i,
          bx + Math.sin(elapsed * 0.45 + i) * 0.18,
          by + Math.cos(elapsed * 0.6 + i * 0.5) * 0.22 + this.scrollFactor * 0.4,
          bz + Math.sin(elapsed * 0.35 + i * 0.3) * 0.14
        );
      }
      posAttr.needsUpdate = true;
      this.particles.rotation.y = elapsed * 0.03 + this.pointerX * 0.12;
      this.particles.rotation.x = this.pointerY * 0.06;
    }

    this.camera.position.x += (this.pointerX * 0.45 - this.camera.position.x) * 0.05;
    this.camera.position.y += (2.2 - this.pointerY * 0.28 - this.scrollFactor * 0.4 - this.camera.position.y) * 0.05;
    this.camera.lookAt(0, 0.15, 0);

    this.renderer.render(this.scene, this.camera);
  }
}
