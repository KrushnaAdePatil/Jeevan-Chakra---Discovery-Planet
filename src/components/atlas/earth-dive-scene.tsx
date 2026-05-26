"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";

export type IntroChapter = "none" | "earth" | "clouds" | "ocean" | "jungle";

interface EarthDiveSceneProps {
  mode: "landing" | "diving" | "ascending" | "hub";
  onDiveComplete: () => void;
  onAscendComplete: () => void;
}

// Soft organic sunlit cumulus cloud puff texture
function createCloudPuffTexture(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  const puffs = [
    { x: 256, y: 242, r: 122, a: 0.65, top: true },
    { x: 174, y: 266, r: 98, a: 0.56, top: true },
    { x: 338, y: 262, r: 104, a: 0.58, top: true },
    { x: 215, y: 196, r: 86, a: 0.52, top: true },
    { x: 300, y: 204, r: 84, a: 0.5, top: true },
    { x: 256, y: 168, r: 72, a: 0.45, top: true },
    { x: 138, y: 298, r: 76, a: 0.36, top: false },
    { x: 374, y: 298, r: 78, a: 0.36, top: false },
    { x: 256, y: 312, r: 118, a: 0.4, top: false },
  ];

  for (let i = 0; i < 22; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 36 + Math.random() * 114;
    puffs.push({
      x: 256 + Math.cos(angle) * dist,
      y: 254 + Math.sin(angle) * dist * 0.56,
      r: 34 + Math.random() * 52,
      a: 0.16 + Math.random() * 0.18,
      top: Math.sin(angle) < 0,
    });
  }

  for (const p of puffs) {
    const g = ctx.createRadialGradient(p.x, p.y - p.r * 0.18, p.r * 0.08, p.x, p.y, p.r);
    if (p.top) {
      g.addColorStop(0, `rgba(255, 253, 248, ${p.a})`);
      g.addColorStop(0.5, `rgba(238, 246, 255, ${p.a * 0.65})`);
      g.addColorStop(1, "rgba(218, 234, 252, 0)");
    } else {
      g.addColorStop(0, `rgba(196, 210, 228, ${p.a})`);
      g.addColorStop(0.58, `rgba(164, 184, 210, ${p.a * 0.5})`);
      g.addColorStop(1, "rgba(148, 172, 206, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

// Soft translucent rainbow spectrum arc
function createRainbowTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(512, 502, 315, 512, 502, 445);
  grad.addColorStop(0.0, "rgba(139,92,246,0)");
  grad.addColorStop(0.14, "rgba(139,92,246,0.34)");
  grad.addColorStop(0.28, "rgba(59,130,246,0.38)");
  grad.addColorStop(0.44, "rgba(16,185,129,0.4)");
  grad.addColorStop(0.6, "rgba(250,204,21,0.42)");
  grad.addColorStop(0.76, "rgba(249,115,22,0.38)");
  grad.addColorStop(0.9, "rgba(239,68,68,0.34)");
  grad.addColorStop(1.0, "rgba(239,68,68,0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(512, 502, 445, Math.PI, 0, false);
  ctx.arc(512, 502, 315, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  return c;
}

function createSoftGlow(inner: string, outer: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

const VIDEO_CLIPS: Array<{
  id: "ocean" | "jungle";
  label: string;
  videoId: string;
  start: number;
}> = [
  { id: "ocean", label: "Ocean", videoId: "Yiy8sMasWUc", start: 12 },
  { id: "jungle", label: "Jungle", videoId: "31kB_wO7Q50", start: 12 },
];

const CHAPTER_LABELS: Array<{ id: Exclude<IntroChapter, "none" | "earth">; label: string }> = [
  { id: "clouds", label: "Clouds" },
  { id: "ocean", label: "Ocean" },
  { id: "jungle", label: "Jungle" },
];

export default function EarthDiveScene({
  mode,
  onDiveComplete,
  onAscendComplete,
}: EarthDiveSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modeRef = useRef(mode);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const cloudOpRef = useRef(0);
  const rainbowOpRef = useRef(0);
  const oceanOpRef = useRef(0);
  const jungleOpRef = useRef(0);
  const earthOpRef = useRef(1);

  const [chapter, setChapter] = useState<IntroChapter>("none");
  const [progress, setProgress] = useState(0);
  const [preloadVideos, setPreloadVideos] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Preload Ocean & Jungle streams silently so crossfades have zero black gap!
  useEffect(() => {
    const t = setTimeout(() => setPreloadVideos(true), 800);
    return () => clearTimeout(t);
  }, []);

  const handleSkip = () => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    cloudOpRef.current = 0;
    rainbowOpRef.current = 0;
    oceanOpRef.current = 0;
    jungleOpRef.current = 0;
    earthOpRef.current = 1;
    setChapter("none");
    setProgress(0);
    onDiveComplete();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0.15, 6.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x6b8eb8, 0.62));
    const sun = new THREE.DirectionalLight(0xfff4d9, 2.85);
    sun.position.set(7, 2.8, 5.5);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rim.position.set(-6, -2, -5);
    scene.add(rim);

    // ===== 1. SPACE STARS =====
    const starCount = 2600;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 22 + Math.random() * 90;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      starPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      starPos[i * 3 + 2] = r * Math.cos(p);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf0f7ff,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ===== 2. PHOTOREALISTIC NASA EARTH =====
    const earthGroup = new THREE.Group();
    earthGroup.position.set(0, -0.1, 0);
    earthGroup.rotation.z = THREE.MathUtils.degToRad(14);
    scene.add(earthGroup);

    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const earthMap = loader.load("/textures/earth/earth_atmos_2048.jpg");
    earthMap.colorSpace = THREE.SRGBColorSpace;
    earthMap.anisotropy = maxAniso;
    const normalMap = loader.load("/textures/earth/earth_normal_2048.jpg");
    const specMap = loader.load("/textures/earth/earth_specular_2048.jpg");
    const cloudMap = loader.load("/textures/earth/earth_clouds_1024.png");
    const lightsMap = loader.load("/textures/earth/earth_lights_2048.png");
    lightsMap.colorSpace = THREE.SRGBColorSpace;

    const earthMat = new THREE.MeshPhongMaterial({
      map: earthMap,
      normalMap,
      specularMap: specMap,
      specular: new THREE.Color(0x285680),
      shininess: 22,
      emissiveMap: lightsMap,
      emissive: new THREE.Color(0xffd28a),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 1,
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(2.08, 96, 96), earthMat);
    earth.rotation.y = -2.25;
    earthGroup.add(earth);

    const earthCloudMat = new THREE.MeshPhongMaterial({
      map: cloudMap,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    });
    const earthClouds = new THREE.Mesh(new THREE.SphereGeometry(2.118, 64, 64), earthCloudMat);
    earthClouds.rotation.y = -2.25;
    earthGroup.add(earthClouds);

    const outerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(2.36, 64, 64),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: `varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vN; void main(){ float i=pow(0.66-dot(vN,vec3(0.,0.,1.)),4.2); gl_FragColor=vec4(0.18,0.62,1.0,1.0)*i*1.6; }`,
      })
    );
    earthGroup.add(outerGlow);

    // ===== 3. NATIVE 3D VOLUMETRIC CLOUD SEA + RAINBOW =====
    const puffTex = new THREE.CanvasTexture(createCloudPuffTexture());
    puffTex.colorSpace = THREE.SRGBColorSpace;
    const cloudGroup = new THREE.Group();
    cloudGroup.visible = false;
    scene.add(cloudGroup);

    const rainbowTex = new THREE.CanvasTexture(createRainbowTexture());
    rainbowTex.colorSpace = THREE.SRGBColorSpace;
    const rainbowMat = new THREE.MeshBasicMaterial({
      map: rainbowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rainbow = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), rainbowMat);
    rainbow.position.set(0, 0.75, -13);
    cloudGroup.add(rainbow);

    const cloudSprites: Array<{ sprite: THREE.Sprite; speed: number; baseOp: number; driftX: number }> = [];
    for (let i = 0; i < 72; i++) {
      const mat = new THREE.SpriteMaterial({
        map: puffTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        color: i % 3 === 0 ? 0xffffff : i % 3 === 1 ? 0xedf5ff : 0xdce8f8,
      });
      const sp = new THREE.Sprite(mat);
      const angle = (i / 72) * Math.PI * 2 * 5 + Math.random() * 0.5;
      const radius = 0.7 + Math.random() * 5.2;
      sp.position.set(
        Math.cos(angle) * radius * 1.4,
        Math.sin(angle) * radius * 0.65,
        -15 + Math.random() * 20
      );
      const sc = 3.4 + Math.random() * 4.8;
      sp.scale.set(sc * 1.4, sc * 0.86, 1);
      cloudGroup.add(sp);
      cloudSprites.push({
        sprite: sp,
        speed: 0.08 + Math.random() * 0.08,
        baseOp: 0.45 + Math.random() * 0.42,
        driftX: (Math.random() - 0.5) * 0.008,
      });
    }

    // ===== 4. SUNRISE OCEAN SURFACE (Low Drone Skim) =====
    const oceanGroup = new THREE.Group();
    oceanGroup.visible = false;
    scene.add(oceanGroup);

    const sunTex = new THREE.CanvasTexture(
      createSoftGlow("rgba(255,250,210,1)", "rgba(251,146,60,0.68)")
    );
    const sunriseMat = new THREE.SpriteMaterial({
      map: sunTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sunriseOrb = new THREE.Sprite(sunriseMat);
    sunriseOrb.position.set(0, 1.35, -18);
    sunriseOrb.scale.set(10, 10, 1);
    oceanGroup.add(sunriseOrb);

    const waveGeo = new THREE.PlaneGeometry(46, 36, 52, 52);
    waveGeo.rotateX(-Math.PI / 2);
    const waveBaseY = new Float32Array(waveGeo.attributes.position.count);
    for (let i = 0; i < waveGeo.attributes.position.count; i++) {
      waveBaseY[i] = waveGeo.attributes.position.getY(i);
    }
    const waveMat = new THREE.MeshPhongMaterial({
      color: 0x0a5a7d,
      emissive: 0x134e63,
      emissiveIntensity: 0.35,
      specular: 0xffd07a,
      shininess: 95,
      transparent: true,
      opacity: 0,
    });
    const oceanMesh = new THREE.Mesh(waveGeo, waveMat);
    oceanMesh.position.set(0, -1.55, -9);
    oceanGroup.add(oceanMesh);

    // ===== 5. JUNGLE CANOPY CORRIDOR + FIREFLIES =====
    const jungleGroup = new THREE.Group();
    jungleGroup.visible = false;
    scene.add(jungleGroup);

    const trees: THREE.Group[] = [];
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x3b2716, transparent: true, opacity: 0 });
    const leafMat1 = new THREE.MeshLambertMaterial({ color: 0x166534, transparent: true, opacity: 0 });
    const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x228b4e, transparent: true, opacity: 0 });

    for (let i = 0; i < 30; i++) {
      const tg = new THREE.Group();
      const side = i % 2 === 0 ? -1 : 1;
      tg.position.set(side * (1.8 + Math.random() * 4.4), -2.2, -18 + i * 0.85);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.8, 7), trunkMat);
      trunk.position.y = 1.6;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.5, 8), leafMat1);
      c1.position.y = 3.5;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.0, 8), leafMat2);
      c2.position.y = 4.65;
      tg.add(trunk, c1, c2);
      jungleGroup.add(tg);
      trees.push(tg);
    }

    const ffTex = new THREE.CanvasTexture(
      createSoftGlow("rgba(255,250,175,1)", "rgba(74,222,128,0.5)")
    );
    const ffPos = new Float32Array(150 * 3);
    for (let i = 0; i < 150; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 10;
      ffPos[i * 3 + 1] = -1.4 + Math.random() * 5;
      ffPos[i * 3 + 2] = -12 + Math.random() * 14;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute("position", new THREE.BufferAttribute(ffPos, 3));
    const ffMat = new THREE.PointsMaterial({
      map: ffTex,
      size: 0.25,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    jungleGroup.add(new THREE.Points(ffGeo, ffMat));

    let mx = 0;
    let my = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.55;
      my = (e.clientY / window.innerHeight - 0.5) * 0.32;
    };
    window.addEventListener("mousemove", onMove);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      earth.rotation.y += 0.00095;
      earthClouds.rotation.y += 0.00145;
      stars.rotation.y += 0.0001;

      const eOp = earthOpRef.current;
      earthGroup.visible = eOp > 0.02;
      earthMat.opacity = eOp;
      earthCloudMat.opacity = 0.84 * eOp;
      starMat.opacity = 0.85 * eOp;
      outerGlow.visible = eOp > 0.2;

      if (modeRef.current === "landing") {
        earthGroup.position.x += (mx * 0.38 - earthGroup.position.x) * 0.04;
        earthGroup.position.y += (-0.1 - my * 0.24 - earthGroup.position.y) * 0.04;
      }

      // Volumetric Cloud Sea + Rainbow
      const cOp = cloudOpRef.current;
      cloudGroup.visible = cOp > 0.01;
      rainbowMat.opacity = rainbowOpRef.current;
      if (cloudGroup.visible) {
        const dir = modeRef.current === "ascending" ? -1 : 1;
        for (const c of cloudSprites) {
          c.sprite.position.z += c.speed * 1.9 * dir;
          c.sprite.position.x += c.driftX;
          if (dir === 1 && c.sprite.position.z > camera.position.z + 2.4) {
            c.sprite.position.z = camera.position.z - 16 - Math.random() * 5;
          } else if (dir === -1 && c.sprite.position.z < camera.position.z - 19) {
            c.sprite.position.z = camera.position.z + 2.2;
          }
          const dz = camera.position.z - c.sprite.position.z;
          const distFade =
            dz < 0.9 ? Math.max(0, dz / 0.9) : dz > 14 ? Math.max(0, 1 - (dz - 14) / 4.5) : 1;
          (c.sprite.material as THREE.SpriteMaterial).opacity = c.baseOp * cOp * distFade;
        }
      }

      // Animated Sunrise Ocean Waves
      const oOp = oceanOpRef.current;
      oceanGroup.visible = oOp > 0.01;
      waveMat.opacity = oOp * 0.94;
      sunriseMat.opacity = oOp;
      if (oceanGroup.visible) {
        const pos = waveGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          pos.setY(
            i,
            waveBaseY[i] +
              Math.sin(x * 0.35 + t * 1.9) * 0.28 +
              Math.cos(z * 0.42 + t * 2.3) * 0.24
          );
        }
        pos.needsUpdate = true;
        waveGeo.computeVertexNormals();
      }

      // Emerald Jungle Canopy Rush
      const jOp = jungleOpRef.current;
      jungleGroup.visible = jOp > 0.01;
      trunkMat.opacity = jOp;
      leafMat1.opacity = jOp;
      leafMat2.opacity = jOp;
      ffMat.opacity = jOp * 0.95;
      if (jungleGroup.visible) {
        for (const tr of trees) {
          tr.position.z += 0.145;
          if (tr.position.z > 5) tr.position.z = -18;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      earthMap.dispose();
      normalMap.dispose();
      specMap.dispose();
      cloudMap.dispose();
      lightsMap.dispose();
      puffTex.dispose();
      rainbowTex.dispose();
      sunTex.dispose();
      ffTex.dispose();
      waveGeo.dispose();
      ffGeo.dispose();
      starGeo.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Combined Fast Seamless Continuous Timeline (~5.2s total):
  // 0.0 -> 0.8s: Space dive directly into Earth atmosphere
  // 0.8 -> 2.4s: Native 3D Volumetric Clouds + Rainbow + Soaring Birds
  // 2.4 -> 3.8s: Preloaded Real Ocean Video (Yiy8sMasWUc)
  // 3.8 -> 5.2s: Preloaded Real Jungle Video (31kB_wO7Q50) -> Kingdoms Hub!
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;

    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    if (mode === "landing") {
      earthOpRef.current = 1;
      cloudOpRef.current = 0;
      rainbowOpRef.current = 0;
      oceanOpRef.current = 0;
      jungleOpRef.current = 0;
      camera.position.set(0, 0.15, 6.2);
      camera.rotation.set(0, 0, 0);
      setChapter("none");
      setProgress(0);
      return;
    }

    if (mode === "diving") {
      const prog = { p: 0 };
      const tl = gsap.timeline({
        onUpdate: () => setProgress(prog.p),
        onComplete: () => {
          cloudOpRef.current = 0;
          rainbowOpRef.current = 0;
          oceanOpRef.current = 0;
          jungleOpRef.current = 0;
          earthOpRef.current = 1;
          camera.rotation.set(0, 0, 0);
          setChapter("none");
          setProgress(100);
          onDiveComplete();
        },
      });
      timelineRef.current = tl;
      tl.to(prog, { p: 100, duration: 5.2, ease: "none" }, 0);

      // Dive straight into Earth (0 -> 0.8s)
      tl.call(() => setChapter("earth"), undefined, 0)
        .to(camera.position, { z: 2.15, y: 0.08, duration: 0.8, ease: "power3.in" }, 0)
        .to(earthOpRef, { current: 0, duration: 0.4, ease: "power2.in" }, 0.55);

      // Native 3D Clouds + Rainbow + Birds (0.8 -> 2.4s)
      tl.call(() => setChapter("clouds"), undefined, 0.75)
        .to(cloudOpRef, { current: 1, duration: 0.45, ease: "power2.out" }, 0.75)
        .to(rainbowOpRef, { current: 0.9, duration: 0.5, ease: "power2.out" }, 0.95)
        .to(camera.position, { z: 1.65, y: 0.12, duration: 1.6, ease: "sine.inOut" }, 0.8)
        .to(rainbowOpRef, { current: 0, duration: 0.35 }, 2.05)
        .to(cloudOpRef, { current: 0, duration: 0.4, ease: "power2.inOut" }, 2.05);

      // Real Ocean Video Clip (2.4 -> 3.8s)
      tl.call(() => setChapter("ocean"), undefined, 2.4);

      // Real Jungle Video Clip (3.8 -> 5.2s) -> Auto-open Kingdoms Hub!
      tl.call(() => setChapter("jungle"), undefined, 3.8);

      return () => {
        tl.kill();
      };
    }

    if (mode === "ascending") {
      setChapter("clouds");
      earthOpRef.current = 0;
      cloudOpRef.current = 0.9;
      camera.position.set(0, 0.12, 2.0);
      const tl = gsap.timeline({
        onComplete: () => {
          cloudOpRef.current = 0;
          earthOpRef.current = 1;
          setChapter("none");
          setProgress(0);
          onAscendComplete();
        },
      });
      tl.to(cloudOpRef, { current: 0, duration: 0.55, ease: "power2.out" })
        .to(earthOpRef, { current: 1, duration: 0.5, ease: "power2.out" }, 0.2)
        .to(camera.position, { x: 0, y: 0.15, z: 6.2, duration: 0.75, ease: "power3.out" }, 0);
      return () => {
        tl.kill();
      };
    }
  }, [mode, onDiveComplete, onAscendComplete]);

  const isVisible = mode !== "hub";

  const skyGradient =
    chapter === "clouds"
      ? "linear-gradient(180deg, #1b5ea8 0%, #5ca4e4 46%, #d5ecfc 82%, #fef3c7 100%)"
      : chapter === "ocean"
        ? "linear-gradient(180deg, #1e3a5f 0%, #9a4a3f 34%, #f59e0b 52%, #0c4a6e 60%, #06283d 100%)"
        : chapter === "jungle"
          ? "linear-gradient(180deg, #0d3b24 0%, #14532d 46%, #052012 100%)"
          : "radial-gradient(circle at 50% 45%, #04101f 0%, #01040b 60%, #000103 100%)";

  return (
    <div
      className={`fixed inset-0 z-10 overflow-hidden transition-opacity duration-700 ${
        isVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      style={{ background: "radial-gradient(circle at 50% 45%, #04101f 0%, #01040b 60%, #000103 100%)" }}
    >
      {/* Seamless Native Sky Crossfade */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-1000 ease-in-out"
        style={{
          background: skyGradient,
          opacity: chapter === "none" || chapter === "earth" ? 0 : 0.96,
        }}
      >
        {(chapter === "clouds" || chapter === "jungle") && (
          <div className="sun-rays absolute inset-0 opacity-65" />
        )}
      </div>

      {/* Persistent 60fps Three.js Scene: NASA Earth -> Volumetric Clouds+Rainbow -> Sunrise Ocean -> Jungle */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Soaring Birds During Clouds Chapter */}
      {chapter === "clouds" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { top: "24%", delay: "0.15s", size: 68, dur: "3.0s" },
            { top: "36%", delay: "0.55s", size: 52, dur: "2.8s" },
            { top: "48%", delay: "0.95s", size: 78, dur: "3.2s" },
            { top: "29%", delay: "1.35s", size: 46, dur: "2.7s" },
            { top: "55%", delay: "0.75s", size: 58, dur: "3.0s" },
          ].map((b, i) => (
            <svg
              key={i}
              viewBox="0 0 100 40"
              className="bird-swoop absolute -left-24 text-slate-900/75 drop-shadow"
              style={{ top: b.top, width: b.size, animationDelay: b.delay, animationDuration: b.dur }}
            >
              <path
                d="M2 22 Q26 4 50 22 Q74 4 98 22 Q74 16 50 28 Q26 16 2 22 Z"
                fill="currentColor"
                className="bird-wings"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Preloaded Seamless Ocean & Jungle Real Video Clips (Zero black gaps!) */}
      {preloadVideos && mode !== "hub" && (
        <div
          className={`fixed inset-0 z-20 overflow-hidden transition-opacity duration-700 pointer-events-none ${
            mode === "diving" && (chapter === "ocean" || chapter === "jungle")
              ? "opacity-100"
              : "opacity-0"
          }`}
        >
          {VIDEO_CLIPS.map((clip) => {
            const active = mode === "diving" && chapter === clip.id;
            return (
              <div
                key={clip.id}
                className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${
                  active ? "opacity-100 z-10" : "opacity-0 z-0"
                }`}
              >
                <iframe
                  src={`https://www.youtube.com/embed/${clip.videoId}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&rel=0&modestbranding=1&showinfo=0&playsinline=1&start=${clip.start}&loop=1&playlist=${clip.videoId}&vq=hd2160`}
                  title={`${clip.label} Nature View`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[142%] w-[142%] -translate-x-1/2 -translate-y-1/2 border-0"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle Cinematic Vignette Over Ocean & Jungle Streams */}
      {mode === "diving" && (chapter === "ocean" || chapter === "jungle") && (
        <div
          className="pointer-events-none fixed inset-0 z-30"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, transparent 55%, rgba(2,6,12,0.58) 100%)",
          }}
        />
      )}

      {/* Minimal Floating Pill Controls */}
      {mode === "diving" && (
        <div className="fixed inset-x-0 bottom-5 z-40 flex flex-col items-center gap-2 px-4">
          <div className="flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 backdrop-blur-xl shadow-2xl">
            {CHAPTER_LABELS.map((c) => {
              const active = c.id === chapter;
              return (
                <button
                  key={c.id}
                  onClick={() => setChapter(c.id)}
                  className={`rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                    active
                      ? "bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.5)]"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
            <button
              onClick={handleSkip}
              className="ml-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white transition hover:bg-white/25 cursor-pointer"
            >
              Skip →
            </button>
          </div>
          <div className="h-0.5 w-56 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full bg-gradient-to-r from-sky-300 via-amber-300 to-emerald-400 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
