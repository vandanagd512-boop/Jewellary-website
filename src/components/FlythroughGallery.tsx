import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PRODUCTS, type Product } from '../data/products';

interface FlythroughGalleryProps {
  onSelectProduct: (product: Product) => void;
}

function createDustTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,230,190,1)');
    grad.addColorStop(0.35, 'rgba(233,185,143,0.45)');
    grad.addColorStop(1, 'rgba(233,185,143,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function FlythroughGallery({ onSelectProduct }: FlythroughGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectProduct);
  onSelectRef.current = onSelectProduct;

  const [webglError, setWebglError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = pinRef.current;
    const canvasEl = canvasRef.current;
    if (!sectionEl || !pinEl || !canvasEl) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x14050c, 7, 36);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 90);
    const total = PRODUCTS.length;
    const zSpacing = 7;
    const isMobile = window.innerWidth < 700;

    const pickables: THREE.Mesh[] = [];
    const groups: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
    const disposables: Array<{ dispose: () => void }> = [];
    const loader = new THREE.TextureLoader();

    PRODUCTS.forEach((product, i) => {
      loader.load(product.image, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = isSoftwareGl ? 1 : 4;
        disposables.push(texture);

        const img = texture.image as HTMLImageElement | undefined;
        const aspect = img && img.height > 0 ? img.width / img.height : 0.8;
        const height = 3.4;
        const width = Math.min(height * aspect, 5.2);
        const side = i % 2 === 1 ? 1 : -1;

        const group = new THREE.Group();

        const frameGeo = new THREE.PlaneGeometry(width + 0.16, height + 0.16);
        const frameMat = new THREE.MeshBasicMaterial({ color: 0xe9b98f });
        const frameMesh = new THREE.Mesh(frameGeo, frameMat);
        frameMesh.position.z = -0.02;
        group.add(frameMesh);

        const photoGeo = new THREE.PlaneGeometry(width, height);
        const photoMat = new THREE.MeshBasicMaterial({ map: texture });
        const photoMesh = new THREE.Mesh(photoGeo, photoMat);
        photoMesh.userData.productIndex = i;
        group.add(photoMesh);

        disposables.push(frameGeo, frameMat, photoGeo, photoMat);
        pickables.push(photoMesh);

        const baseY = ((i % 3) - 1) * 0.5;
        group.position.set(side * (isMobile ? 0.9 : 2.7), baseY, -4 - i * zSpacing);
        group.rotation.y = -side * 0.3;
        if (isMobile) {
          group.scale.set(0.55, 0.55, 0.55);
        }

        scene.add(group);
        groups.push({ group, baseY, phase: i });
      });
    });

    const dustCount = isSoftwareGl ? 500 : 1100;
    const positions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = 10 - Math.random() * (total * zSpacing + 20);
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dustTexture = createDustTexture();
    const dustMat = new THREE.PointsMaterial({
      map: dustTexture,
      size: 0.26,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);
    disposables.push(dustGeo, dustMat, dustTexture);

    const handleResize = () => {
      const w = pinEl.clientWidth;
      const h = pinEl.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let mx = 0;
    let my = 0;
    let cur = 0;
    let tgt = 0;
    let lastActive = -1;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getHit = (e: MouseEvent | PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      );
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(pickables)[0];
    };

    const handlePointerMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      canvasEl.style.cursor = getHit(e) ? 'pointer' : 'default';
    };

    const handleClick = (e: MouseEvent) => {
      const hit = getHit(e);
      if (hit) {
        const idx = hit.object.userData.productIndex as number;
        const product = PRODUCTS[idx];
        if (product) onSelectRef.current(product);
      }
    };

    pinEl.addEventListener('pointermove', handlePointerMove);
    canvasEl.addEventListener('click', handleClick);

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(renderFrame);
        }, 50);
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = () => {
      if (disposed) return;

      const rect = sectionEl.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      tgt = Math.max(0, Math.min(1, -rect.top / scrollable));
      cur += (tgt - cur) * 0.07;

      const z = 4 - cur * (total - 1) * zSpacing;
      const t = performance.now() / 1000;

      camera.position.set(
        Math.sin(cur * 7) * 0.6 + mx * 1.4,
        -my * 0.9 + Math.cos(cur * 5) * 0.25,
        z,
      );
      camera.lookAt(mx * 0.8, -my * 0.5, z - 10);

      if (!reduceMotion) {
        for (let i = 0; i < groups.length; i++) {
          const item = groups[i];
          item.group.position.y = item.baseY + Math.sin(t + item.phase) * 0.12;
          item.group.rotation.x = Math.sin(t * 0.7 + item.phase) * 0.03;
        }
        dust.rotation.z = t * 0.01;
        dustMat.opacity = 0.75 + Math.sin(t * 2) * 0.12;
      }

      const k = Math.max(0, Math.min(total - 1, Math.round((2 - z) / zSpacing)));
      const showOverlay = cur > 0.035;

      if (introRef.current) introRef.current.style.opacity = showOverlay ? '0' : '1';
      if (hintRef.current) hintRef.current.style.opacity = cur < 0.02 ? '0.6' : '0';
      if (labelRef.current) labelRef.current.style.opacity = showOverlay ? '1' : '0';
      if (countRef.current) countRef.current.style.opacity = showOverlay ? '1' : '0';

      if (k !== lastActive) {
        lastActive = k;
        setActiveIndex(k);
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      pinEl.removeEventListener('pointermove', handlePointerMove);
      canvasEl.removeEventListener('click', handleClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const activeProduct = PRODUCTS[activeIndex] ?? PRODUCTS[0];

  return (
    <div ref={sectionRef} id="fly" className="relative h-[520vh]">
      <div ref={pinRef} className="fly-pin-bg sticky top-0 h-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full touch-pan-y"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, rgba(20,5,12,0.7), transparent 55%)',
          }}
        >
          <div
            ref={introRef}
            className="absolute left-[5vw] top-1/2 max-w-[560px] -translate-y-1/2 transition-opacity duration-500"
          >
            <h1
              className="font-display intro-title text-[clamp(46px,7vw,104px)]"
              style={{ textShadow: '0 4px 30px rgba(0,0,0,0.6)' }}
            >
              Jewels you can <i className="intro-shimmer italic">step inside</i>
            </h1>
            <p className="intro-copy mt-4 max-w-[380px] opacity-90">
              Scroll to fly through the collection. Tap any piece to take a closer look.
            </p>
            {webglError && (
              <p className="mt-4 text-sm text-[#e9b98f]">
                3D gallery preview is not available on this device. Explore the full collection below.
              </p>
            )}
          </div>

          <div
            ref={labelRef}
            className="absolute bottom-[10vh] left-[5vw] opacity-0 transition-opacity duration-400"
          >
            <div
              className="font-display text-[clamp(30px,4.2vw,58px)]"
              style={{ textShadow: '0 4px 24px rgba(0,0,0,0.7)' }}
            >
              {activeProduct.name}
            </div>
            <small className="mb-3.5 mt-1.5 block text-[15px] opacity-80">
              {activeProduct.category} · {activeProduct.price}
            </small>
            <button
              type="button"
              onClick={() => onSelectProduct(activeProduct)}
              className="btn-aurelle pointer-events-auto"
            >
              View this piece
            </button>
          </div>

          <div
            ref={countRef}
            className="absolute bottom-[10vh] right-[5vw] font-sans text-sm font-medium text-[#e9b98f] opacity-0 transition-opacity duration-400"
          >
            {activeIndex + 1} / {PRODUCTS.length}
          </div>

          <div
            ref={hintRef}
            className="absolute bottom-[3vh] left-0 right-0 text-center text-xs opacity-60 transition-opacity duration-400"
          >
            Scroll down
          </div>
        </div>
      </div>
    </div>
  );
}
