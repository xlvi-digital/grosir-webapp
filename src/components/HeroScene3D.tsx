import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Rotate3d } from 'lucide-react';
import { GAMBAR_ASET } from '../dataContoh';
import { useReducedMotion } from '../hooks/useReducedMotion';

const _isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 8);
  tex.needsUpdate = true;
  return tex;
}

function createWoodTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c59d6c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const y = (i / 90) * h;
        const alpha = 0.04 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.08;
        ctx.fillStyle = i % 2 === 0 ? `rgba(92,58,28,${alpha})` : `rgba(235,212,175,${alpha})`;
        ctx.fillRect(0, y, w, 2 + (i % 3));
      }
      ctx.strokeStyle = 'rgba(72,44,20,0.16)';
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 10; k++) {
        const y0 = (k / 10) * h + 12;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        for (let x = 0; x <= w; x += 24) {
          ctx.lineTo(x, y0 + Math.sin(x * 0.02 + k) * 4);
        }
        ctx.stroke();
      }
    },
    maxAniso
  );
}

function createRiceSackTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#f5f2ea';
      ctx.fillRect(0, 0, w, h);

      // Tekstur anyaman karung
      ctx.strokeStyle = 'rgba(182, 173, 152, 0.25)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Garis hijau tua samping dan tengah
      ctx.fillStyle = '#14452f';
      ctx.fillRect(0, 0, 26, h);
      ctx.fillRect(w - 26, 0, 26, h);
      ctx.fillRect(42, 68, w - 84, 14);
      ctx.fillRect(42, h - 86, w - 84, 14);

      // Garis aksen oranye tipis
      ctx.fillStyle = '#d94e14';
      ctx.fillRect(42, 86, w - 84, 5);
      ctx.fillRect(42, h - 96, w - 84, 5);

      // Bingkai label karung
      ctx.fillStyle = '#14452f';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BERAS', w / 2, 198);

      ctx.fillStyle = '#1b5e3f';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText('PULEN SUPER', w / 2, 248);

      // Lingkaran cap berat
      ctx.fillStyle = '#d94e14';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 92, 286, 184, 72, 10);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px sans-serif';
      ctx.fillText('25 KG', w / 2, 338);

      ctx.fillStyle = '#57534e';
      ctx.font = '600 20px sans-serif';
      ctx.fillText('KUALITAS GUDANG · CONTOH', w / 2, 396);
    },
    maxAniso
  );
}

function createCardboardTexture(
  maxAniso: number,
  judul: string,
  subjudul: string,
  aksen: string,
  tapeTop: boolean
): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#c89e6e';
      ctx.fillRect(0, 0, w, h);

      // Serat kardus bergelombang halus
      for (let i = 0; i < h; i += 4) {
        ctx.fillStyle = i % 8 === 0 ? 'rgba(98,64,32,0.05)' : 'rgba(255,240,210,0.04)';
        ctx.fillRect(0, i, w, 2);
      }

      // Garis warna grosir
      ctx.fillStyle = aksen;
      ctx.fillRect(0, h - 54, w, 54);

      if (tapeTop) {
        ctx.fillStyle = 'rgba(218, 194, 152, 0.72)';
        ctx.fillRect(w / 2 - 26, 0, 52, 72);
      }

      // Kotak label putih
      ctx.fillStyle = 'rgba(255,253,248,0.92)';
      ctx.fillRect(38, 66, w - 76, 188);

      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(judul, 62, 134);

      ctx.fillStyle = '#44403c';
      ctx.font = '600 26px sans-serif';
      ctx.fillText(subjudul, 62, 178);

      // Barcode garis sederhana
      ctx.fillStyle = '#292524';
      let bx = 62;
      for (let b = 0; b < 24; b++) {
        const bw = b % 3 === 0 ? 4 : b % 2 === 0 ? 2 : 3;
        ctx.fillRect(bx, 198, bw, 36);
        bx += bw + (b % 4 === 0 ? 4 : 2);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOKO GROSIR CONTOH · JANGAN DIBANTING', w / 2, h - 20);
    },
    maxAniso
  );
}

function createCardboardTopTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#d1a878';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < h; i += 5) {
        ctx.fillStyle = i % 10 === 0 ? 'rgba(98,64,32,0.04)' : 'rgba(255,240,210,0.05)';
        ctx.fillRect(0, i, w, 2);
      }
      // Garis lipatan tengah
      ctx.strokeStyle = 'rgba(72,44,20,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Lakban cokelat bening memanjang
      ctx.fillStyle = 'rgba(182, 134, 80, 0.72)';
      ctx.fillRect(0, h / 2 - 36, w, 72);
      ctx.fillStyle = 'rgba(255, 244, 224, 0.25)';
      ctx.fillRect(0, h / 2 - 12, w, 6);
    },
    maxAniso
  );
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(20, 45, 32, 0.34)');
  grad.addColorStop(0.55, 'rgba(20, 45, 32, 0.14)');
  grad.addColorStop(1, 'rgba(20, 45, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function buildRiceSackMesh(sackMat: THREE.Material, plainMat: THREE.Material): THREE.Group {
  const sack = new THREE.Group();

  // Bentuk karung empuk menggembung di tengah
  const geo = new THREE.BoxGeometry(0.92, 1.38, 0.56, 14, 18, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const yn = y / 0.69; // -1..1
    const bulge = Math.cos(yn * Math.PI * 0.46);
    const topPinch = yn > 0.55 ? 1 - (yn - 0.55) * 1.15 : 1;
    const belly = 1 + 0.14 * bulge;
    x *= Math.max(0.55, topPinch) * (1 + 0.05 * bulge);
    z *= Math.max(0.28, 1 - Math.pow(Math.max(0, yn), 2) * 0.55) * belly;
    // Bulatkan sudut horizontal agar tidak kotak kaku
    const r = Math.min(1, Math.abs(x) / 0.52);
    z *= 1 - r * r * 0.12;
    // Sedikit ratakan alas bawah
    if (yn < -0.75) {
      y = -0.69 + (yn + 1) * 0.15;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();

  const body = new THREE.Mesh(geo, [
    plainMat,
    plainMat,
    plainMat,
    plainMat,
    sackMat,
    sackMat,
  ]);
  body.position.y = 0.69;
  body.castShadow = true;
  body.receiveShadow = true;
  sack.add(body);

  // Jahitan atas karung (cuff hijau tua)
  const cuffGeo = new THREE.BoxGeometry(0.54, 0.1, 0.18, 8, 2, 2);
  const cuffMat = new THREE.MeshStandardMaterial({
    color: 0x14452f,
    roughness: 0.78,
    metalness: 0.02,
  });
  const cuff = new THREE.Mesh(cuffGeo, cuffMat);
  cuff.position.y = 1.38;
  cuff.castShadow = true;
  sack.add(cuff);

  // Lipatan atas karung yang diikat
  const frillGeo = new THREE.CylinderGeometry(0.22, 0.14, 0.18, 12);
  frillGeo.scale(1.25, 1, 0.62);
  const frill = new THREE.Mesh(frillGeo, plainMat);
  frill.position.y = 1.48;
  frill.castShadow = true;
  sack.add(frill);

  // Pita ikat oranye di leher karung
  const tieGeo = new THREE.TorusGeometry(0.14, 0.024, 8, 18);
  tieGeo.scale(1.15, 0.68, 1);
  tieGeo.rotateX(Math.PI / 2);
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xd94e14,
    roughness: 0.45,
    metalness: 0.05,
  });
  const tie = new THREE.Mesh(tieGeo, tieMat);
  tie.position.y = 1.41;
  sack.add(tie);

  return sack;
}

function buildPallet(woodMat: THREE.Material): THREE.Group {
  const pallet = new THREE.Group();
  const darkWood = (woodMat as THREE.MeshStandardMaterial).clone();
  darkWood.color.setHex(0xb08655);

  // 3 balok penopang bawah
  const runnerGeo = new THREE.BoxGeometry(2.55, 0.12, 0.16);
  [-0.78, 0, 0.78].forEach((z) => {
    const runner = new THREE.Mesh(runnerGeo, darkWood);
    runner.position.set(0, 0.06, z);
    runner.castShadow = true;
    runner.receiveShadow = true;
    pallet.add(runner);
  });

  // 5 papan atas
  const plankGeo = new THREE.BoxGeometry(2.6, 0.05, 0.28);
  for (let i = 0; i < 5; i++) {
    const plank = new THREE.Mesh(plankGeo, woodMat);
    plank.position.set(0, 0.145, -0.76 + i * 0.38);
    plank.castShadow = true;
    plank.receiveShadow = true;
    pallet.add(plank);
  }

  return pallet;
}

export function HeroScene3D({ scrollProgress = 0 }: { scrollProgress?: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const reducedRef = useRef(reducedMotion);
  const scrollRef = useRef(scrollProgress);
  const [fallbackMode, setFallbackMode] = useState(false);

  reducedRef.current = reducedMotion;
  scrollRef.current = scrollProgress;

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    // Cek dukungan WebGL dengan aman
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !_isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = Math.max(mount.clientWidth, 280);
    const height = Math.max(mount.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.setPixelRatio(_isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !_isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(2.9, 2.2, 4.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.76, 0);
    controls.enablePan = false;
    controls.enableZoom = false; // jangan menghambat scroll halaman di HP
    controls.enableDamping = !_isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !_isSoftwareGl && !reducedRef.current;
    controls.autoRotateSpeed = 1.1;
    controls.update();

    // Pencahayaan studio hangat + sejuk
    const hemi = new THREE.HemisphereLight(0xf2f7ff, 0xded3c0, 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e2, 2.1);
    key.position.set(4.5, 6.2, 4.2);
    key.castShadow = !_isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2.6;
    key.shadow.camera.right = 2.6;
    key.shadow.camera.top = 2.6;
    key.shadow.camera.bottom = -2.6;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd7eee0, 0.75);
    rim.position.set(-4, 2.5, -3.5);
    scene.add(rim);

    // Tekstur prosedural (nol ketergantungan file eksternal)
    const woodTex = createWoodTexture(maxAniso);
    const sackTex = createRiceSackTexture(maxAniso);
    const miFrontTex = createCardboardTexture(
      maxAniso,
      'MI INSTAN',
      '1 DUS · ISI 40 PCS',
      '#14452f',
      true
    );
    const minyakFrontTex = createCardboardTexture(
      maxAniso,
      'MINYAK',
      '12 LITER · POUCH',
      '#d94e14',
      true
    );
    const boxTopTex = createCardboardTopTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    // Material library dengan variasi roughness jelas
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.88,
      metalness: 0.02,
    });
    const sackMat = new THREE.MeshStandardMaterial({
      map: sackTex,
      roughness: 0.84,
      metalness: 0.0,
    });
    const sackPlainMat = new THREE.MeshStandardMaterial({
      color: 0xf4f0e7,
      roughness: 0.86,
      metalness: 0.0,
    });
    const boxSidePlainMat = new THREE.MeshStandardMaterial({
      color: 0xc59a6a,
      roughness: 0.78,
      metalness: 0.0,
    });
    const boxTopMat = new THREE.MeshStandardMaterial({
      map: boxTopTex,
      roughness: 0.62,
      metalness: 0.04,
    });
    const miFrontMat = new THREE.MeshStandardMaterial({
      map: miFrontTex,
      roughness: 0.74,
      metalness: 0.0,
    });
    const minyakFrontMat = new THREE.MeshStandardMaterial({
      map: minyakFrontTex,
      roughness: 0.74,
      metalness: 0.0,
    });

    const stage = new THREE.Group();
    scene.add(stage);

    // Bayangan lembut menempel di lantai
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    stage.add(shadowPlane);

    // Palet kayu dasar
    const pallet = buildPallet(woodMat);
    stage.add(pallet);
    const palletTopY = 0.17;

    // Karung beras 25kg (kiri belakang)
    const riceSack = buildRiceSackMesh(sackMat, sackPlainMat);
    riceSack.position.set(-0.56, palletTopY, -0.05);
    riceSack.rotation.y = 0.28;
    stage.add(riceSack);

    // Kardus mi instan besar (kanan belakang)
    const miBoxGeo = new THREE.BoxGeometry(1.18, 0.78, 0.84);
    const miBox = new THREE.Mesh(miBoxGeo, [
      boxSidePlainMat,
      boxSidePlainMat,
      boxTopMat,
      boxSidePlainMat,
      miFrontMat,
      miFrontMat,
    ]);
    miBox.position.set(0.54, palletTopY + 0.39, -0.18);
    miBox.rotation.y = -0.16;
    miBox.castShadow = true;
    miBox.receiveShadow = true;
    stage.add(miBox);

    // Kardus minyak goreng di atas kardus mi
    const minyakGeo = new THREE.BoxGeometry(0.84, 0.52, 0.62);
    const minyakBox = new THREE.Mesh(minyakGeo, [
      boxSidePlainMat,
      boxSidePlainMat,
      boxTopMat,
      boxSidePlainMat,
      minyakFrontMat,
      minyakFrontMat,
    ]);
    minyakBox.position.set(0.52, palletTopY + 0.78 + 0.26, -0.18);
    minyakBox.rotation.y = 0.18;
    minyakBox.castShadow = true;
    minyakBox.receiveShadow = true;
    stage.add(minyakBox);

    // Miniatur paket label kecil di depan kiri palet
    const accentCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.34, 0.44),
      [
        new THREE.MeshStandardMaterial({ color: 0x14452f, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x14452f, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0xd94e14, roughness: 0.45 }),
        new THREE.MeshStandardMaterial({ color: 0x14452f, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x1b5e3f, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x1b5e3f, roughness: 0.55 }),
      ]
    );
    accentCrate.position.set(0.38, palletTopY + 0.17, 0.56);
    accentCrate.rotation.y = -0.25;
    accentCrate.castShadow = true;
    accentCrate.receiveShadow = true;
    stage.add(accentCrate);

    // Tangani kehilangan konteks WebGL -> pindah ke gambar cadangan
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!_isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const applyParallax = () => {
      if (reducedRef.current) {
        stage.rotation.x = 0;
        stage.position.y = 0;
      } else {
        const sp = Math.min(1, Math.max(0, scrollRef.current));
        stage.rotation.x = THREE.MathUtils.lerp(stage.rotation.x, sp * 0.14, 0.1);
        stage.position.y = THREE.MathUtils.lerp(stage.position.y, sp * -0.18, 0.1);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        applyParallax();
        controls.autoRotate = !_isSoftwareGl && !reducedRef.current;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (_isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    // Loop halus hanya untuk GPU saat autoRotate aktif; on-demand untuk software WebGL
    const tick = (now: number) => {
      if (disposed) return;
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!_isSoftwareGl && !reducedRef.current) {
        applyParallax();
        controls.autoRotate = true;
        controls.update();
        riceSack.rotation.z = Math.sin(now * 0.0011) * 0.014;
        void dt;
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(tick);
      }
    };

    const onControlChange = () => {
      if (_isSoftwareGl || reducedRef.current) {
        requestRender();
      }
    };
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (disposed || !mount) return;
      const w = Math.max(mount.clientWidth, 240);
      const h = Math.max(mount.clientHeight, 220);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          if (!_isSoftwareGl && !reducedRef.current) {
            lastTime = performance.now();
            cancelAnimationFrame(frameId);
            frameId = requestAnimationFrame(tick);
          } else {
            requestRender();
          }
        }
      },
      { threshold: 0.05 }
    );
    io.observe(mount);

    // Gambar frame awal
    requestRender();
    if (!_isSoftwareGl && !reducedRef.current) {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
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
      woodTex.dispose();
      sackTex.dispose();
      miFrontTex.dispose();
      minyakFrontTex.dispose();
      boxTopTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-3xl bg-hutan-50">
        <img
          src={GAMBAR_ASET.cadangan3d}
          alt="Ilustrasi karung beras dan kardus grosir sembako"
          className="h-full w-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-700">
          Tampilan foto cadangan aktif
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden rounded-3xl bg-gradient-to-br from-hutan-50 via-white to-senja-50/70">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/92 px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm ring-1 ring-stone-200/80">
        <Rotate3d className="h-3.5 w-3.5 text-hutan-700" aria-hidden="true" />
        <span>{reducedMotion ? 'Geser untuk putar objek 3D' : 'Geser jari untuk putar 3D'}</span>
      </div>
    </div>
  );
}
