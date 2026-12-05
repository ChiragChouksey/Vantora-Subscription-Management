import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

interface SceneBackgroundProps {
  className?: string;
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    const particleCount = prefersReduced || isMobile ? 320 : 850;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const isDark = theme === 'dark';
    const gold = isDark ? 0xe7c873 : 0xa5823a;
    const bronze = isDark ? 0x8a6d1f : 0xb08d57;
    const fogColor = isDark ? 0x16120e : 0xf6f0e4;

    scene.fog = new THREE.Fog(fogColor, 8, 18);
    scene.add(new THREE.AmbientLight(0xffffff, isDark ? 0.55 : 0.75));
    const key = new THREE.PointLight(gold, isDark ? 2.2 : 1.4, 30);
    key.position.set(4, 5, 4);
    scene.add(key);
    const fill = new THREE.PointLight(0x8fb6a4, isDark ? 0.7 : 0.9, 25);
    fill.position.set(-5, -2, 3);
    scene.add(fill);

    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = -Math.random() * 10 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: gold,
      size: isMobile ? 0.045 : 0.032,
      transparent: true,
      opacity: isDark ? 0.75 : 0.5,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const meshes: THREE.Mesh[] = [];
    const shapes = [
      { geo: new THREE.IcosahedronGeometry(0.9, 0), pos: [-3.4, 1.6, -4], speed: 0.12 },
      { geo: new THREE.TorusKnotGeometry(0.55, 0.16, 80, 12), pos: [3.1, -1.4, -5], speed: -0.09 },
      { geo: new THREE.OctahedronGeometry(0.65, 0), pos: [0.4, 2.4, -6], speed: 0.16 },
    ];
    shapes.forEach((s, i) => {
      geometries.push(s.geo);
      const mat = new THREE.MeshStandardMaterial({
        color: i === 1 ? bronze : gold,
        metalness: 0.55,
        roughness: isDark ? 0.35 : 0.5,
        wireframe: i !== 1,
        transparent: true,
        opacity: isDark ? 0.55 : 0.42,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(s.geo, mat);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      scene.add(mesh);
      meshes.push(mesh);
    });

    const resize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      meshes.forEach((m, i) => {
        m.rotation.x += 0.002 + i * 0.0004;
        m.rotation.y += 0.003 - i * 0.0003;
        m.position.y += Math.sin(t * 0.6 + i) * 0.0008;
      });
      particles.rotation.y = t * 0.015;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, [theme]);

  return <div ref={containerRef} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true" />;
};
