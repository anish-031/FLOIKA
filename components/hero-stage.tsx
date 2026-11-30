"use client";

import { useEffect, useRef, useState } from "react";
import { HeroFan } from "@/components/hero-fan";

type Cleanup = () => void;

export function HeroStage({ srcs }: { srcs: string[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    if (reduce || !wide) return;

    let dead = false;
    let cleanup: Cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (dead) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);
      node.appendChild(renderer.domElement);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0.05, 7.4);

      scene.add(new THREE.AmbientLight(0xfff4c8, 1.25));
      const key = new THREE.DirectionalLight(0xffffff, 1.35);
      key.position.set(3.2, 4.2, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xff3b1f, 0.28);
      rim.position.set(-4, 0.4, -2);
      scene.add(rim);

      const group = new THREE.Group();
      scene.add(group);

      const labels = srcs.length > 0 ? srcs : ["01", "02", "03", "04", "05", "06", "07"];
      const n = Math.min(labels.length, 7);
      const mid = (n - 1) / 2;
      const meshes: import("three").Mesh[] = [];
      const bases: number[] = [];
      const loader = new THREE.TextureLoader();

      const plateTexture = (label: string) => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.fillStyle = "#FFE500";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = "#16140F";
        ctx.lineWidth = 10;
        ctx.strokeRect(36, 36, 440, 440);
        ctx.fillStyle = "#16140F";
        ctx.font = "500 28px sans-serif";
        ctx.fillText(`FLK / ${label}`, 56, 92);
        ctx.fillStyle = "#FF3B1F";
        ctx.beginPath();
        ctx.arc(256, 280, 28, 0, Math.PI * 2);
        ctx.fill();
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
      };

      for (let i = 0; i < n; i += 1) {
        const sourceIndex = (i - Math.floor(n / 2) + n) % n;
        const src = srcs[sourceIndex];
        const map = src ? loader.load(src) : plateTexture(String(sourceIndex + 1).padStart(2, "0"));
        if (map) map.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshStandardMaterial({
          map: map ?? undefined,
          color: map ? 0xffffff : 0xffe500,
          roughness: 0.78,
          metalness: 0.02,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), material);
        const angle = (i - mid) * 0.34;
        const y = Math.sin(i * 1.2) * 0.08;
        mesh.position.set(Math.sin(angle) * 2.25, y, Math.cos(angle) * 0.7 - 0.35);
        mesh.rotation.y = -angle * 0.55;
        group.add(mesh);
        meshes.push(mesh);
        bases.push(y);

        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(1.2, 0.28),
          new THREE.MeshBasicMaterial({
            color: 0x16140f,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
          }),
        );
        shadow.position.set(mesh.position.x, y - 0.86, mesh.position.z);
        shadow.rotation.x = -1.05;
        group.add(shadow);
      }

      const pointer = { x: 0, y: 0 };
      const onMove = (event: PointerEvent) => {
        const rect = node.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let running = true;
      const io = new IntersectionObserver(([entry]) => {
        running = entry.isIntersecting;
      });
      io.observe(node);

      const resize = () => {
        const width = node.clientWidth || 1;
        const height = node.clientHeight || 1;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(node);

      let dolly = 0;
      const onScroll = () => {
        const rect = node.getBoundingClientRect();
        dolly = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)));
      };
      window.addEventListener("scroll", onScroll, { passive: true });

      const clock = new THREE.Clock();
      let frame = 0;
      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (!running) return;
        const t = clock.getElapsedTime();
        group.rotation.y += (pointer.x * 0.28 - group.rotation.y) * 0.06;
        group.rotation.x += (-pointer.y * 0.08 - group.rotation.x) * 0.06;
        camera.position.z = 7.4 - dolly * 0.85;
        meshes.forEach((mesh, index) => {
          mesh.position.y = bases[index] + Math.sin(t * 0.85 + index * 0.7) * 0.045;
        });
        renderer.render(scene, camera);
      };
      tick();
      setWebgl(true);

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", onScroll);
        resizeObserver.disconnect();
        io.disconnect();
        scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          const material = object.material;
          const materials = Array.isArray(material) ? material : [material];
          materials.forEach((item) => {
            item.map?.dispose();
            item.dispose();
          });
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      dead = true;
      cleanup();
    };
  }, [srcs]);

  return (
    <div className="relative h-full w-full">
      {!webgl ? <HeroFan srcs={srcs} /> : null}
      <div ref={host} className="absolute inset-0" aria-hidden />
    </div>
  );
}
