"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface OrbSceneProps {
  isConnected: boolean;
  isRecording: boolean;
  isPlaying: boolean;
  volume: number;
}

export default function OrbScene({ isConnected, isRecording, isPlaying, volume }: OrbSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    orb: THREE.Mesh;
    wireframe: THREE.Mesh;
    particles: THREE.Points;
    animId: number;
  } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const w = mountRef.current.clientWidth;
    const h = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    camera.position.z = 2.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(0.8, 4);
    const material = new THREE.MeshPhongMaterial({
      color: 0x6366f1,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.1,
      shininess: 100,
      transparent: true,
      opacity: 0.85,
      wireframe: false,
    });
    const orb = new THREE.Mesh(geometry, material);
    scene.add(orb);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    const wireframe = new THREE.Mesh(geometry.clone(), wireMat);
    wireframe.scale.setScalar(1.02);
    scene.add(wireframe);

    const particleCount = 200;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1.2 + Math.random() * 0.8;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.015,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const ambientLight = new THREE.AmbientLight(0x6366f1, 0.5);
    scene.add(ambientLight);
    const pointLight1 = new THREE.PointLight(0x22d3ee, 2, 10);
    pointLight1.position.set(2, 2, 2);
    scene.add(pointLight1);
    const pointLight2 = new THREE.PointLight(0x6366f1, 2, 10);
    pointLight2.position.set(-2, -2, -2);
    scene.add(pointLight2);

    let time = 0;
    const animate = () => {
      const animId = requestAnimationFrame(animate);
      sceneRef.current!.animId = animId;
      time += 0.01;

      orb.rotation.x += 0.003;
      orb.rotation.y += 0.005;
      wireframe.rotation.x -= 0.002;
      wireframe.rotation.y -= 0.003;
      particles.rotation.y += 0.001;

      const scale = 1 + volume * 0.3;
      orb.scale.setScalar(scale);
      wireframe.scale.setScalar(scale * 1.02);

      if (isRecording) {
        (orb.material as THREE.MeshPhongMaterial).emissive.setHex(0xff4444);
        (orb.material as THREE.MeshPhongMaterial).emissiveIntensity = 0.2 + volume * 0.5;
        (wireMat).color.setHex(0xff4444);
      } else if (isPlaying) {
        (orb.material as THREE.MeshPhongMaterial).emissive.setHex(0x22d3ee);
        (orb.material as THREE.MeshPhongMaterial).emissiveIntensity = 0.3 + Math.sin(time * 5) * 0.2;
        (wireMat).color.setHex(0x22d3ee);
      } else if (isConnected) {
        (orb.material as THREE.MeshPhongMaterial).emissive.setHex(0x6366f1);
        (orb.material as THREE.MeshPhongMaterial).emissiveIntensity = 0.1 + Math.sin(time) * 0.05;
        (wireMat).color.setHex(0x6366f1);
      } else {
        (orb.material as THREE.MeshPhongMaterial).emissiveIntensity = 0.05;
      }

      renderer.render(scene, camera);
    };

    const animId = requestAnimationFrame(animate);
    sceneRef.current = { renderer, scene, camera, orb, wireframe, particles, animId };

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={mountRef} className="w-full h-full">
      <div className="absolute top-2 left-3 text-[10px] font-mono text-cyan-400/30 tracking-widest">
        ARIA.CORE
      </div>
    </div>
  );
}