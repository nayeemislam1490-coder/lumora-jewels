import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";

const CHAMPAGNE_GOLD = "#E4C482";
const WARM_GOLD = "#C8A158";
const EMERALD_TINT = "#2B5B4B";
const GEM_FACET = "#FBF5E6";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isAndroidLowPower() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  return (isAndroid && (cores <= 4 || mem <= 3)) || cores <= 2;
}

function FacetedGem({ position = [0, 0, 0], scale = 1, color = GEM_FACET, emissive = "#8A6828", squash = 0.86 }) {
  const geometry = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(0.32, 1);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <mesh position={position} scale={[scale, scale * squash, scale]} geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={0.08}
        metalness={0.08}
        roughness={0.05}
        transmission={0.65}
        ior={2.2}
        thickness={0.7}
        clearcoat={1}
        clearcoatRoughness={0.04}
        reflectivity={1}
        flatShading
      />
    </mesh>
  );
}

function SculptedRing({ reducedMotion }) {
  const groupRef = useRef(null);
  const dragState = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    targetYaw: -0.32,
    targetPitch: 0.28,
    velocityYaw: 0,
  });

  const { gl } = useThree();

  const geometries = useMemo(() => {
    // Tapered sculptural band built from a LatheGeometry profile
    const profile = [];
    const steps = 48;
    const majorRadius = 1.05;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      // Subtle crown swell toward the top setting (angle near PI/2)
      const crownFactor = 1 + 0.24 * Math.pow(Math.max(0, Math.sin(t)), 3);
      const r = 0.105 * crownFactor;
      const x = Math.cos(t) * r;
      const y = Math.sin(t) * r * 1.15;
      profile.push(new THREE.Vector2(majorRadius + x, y));
    }
    const bandGeo = new THREE.LatheGeometry(profile, 112);
    bandGeo.rotateX(Math.PI / 2);
    bandGeo.computeVertexNormals();

    const galleryGeo = new THREE.CylinderGeometry(0.25, 0.16, 0.22, 32, 1, true);
    const prongGeo = new THREE.CylinderGeometry(0.022, 0.032, 0.3, 12);

    return { bandGeo, galleryGeo, prongGeo };
  }, []);

  const materials = useMemo(() => {
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(CHAMPAGNE_GOLD),
      metalness: 0.94,
      roughness: 0.15,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.9,
      reflectivity: 1,
    });

    const settingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(WARM_GOLD),
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.35,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.75,
    });

    return { goldMat, settingMat };
  }, []);

  useEffect(() => {
    return () => {
      geometries.bandGeo.dispose();
      geometries.galleryGeo.dispose();
      geometries.prongGeo.dispose();
      materials.goldMat.dispose();
      materials.settingMat.dispose();
    };
  }, [geometries, materials]);

  useEffect(() => {
    const domElement = gl.domElement;
    if (!domElement) return;

    domElement.style.touchAction = "pan-y";
    domElement.style.cursor = "grab";

    const handlePointerDown = (e) => {
      dragState.current.active = true;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      dragState.current.velocityYaw = 0;
      domElement.style.cursor = "grabbing";
    };

    const handlePointerMove = (e) => {
      if (!dragState.current.active) return;
      const dx = e.clientX - dragState.current.lastX;
      const dy = e.clientY - dragState.current.lastY;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;

      const yawDelta = dx * 0.011;
      const pitchDelta = dy * 0.008;

      dragState.current.targetYaw += yawDelta;
      dragState.current.targetPitch = Math.max(
        -0.65,
        Math.min(0.85, dragState.current.targetPitch + pitchDelta)
      );
      dragState.current.velocityYaw = yawDelta * 0.6;
    };

    const handlePointerUp = () => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      domElement.style.cursor = "grab";
    };

    domElement.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      domElement.style.cursor = "";
      domElement.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;

    const ds = dragState.current;
    if (!ds.active) {
      if (!reducedMotion) {
        ds.targetYaw += delta * 0.42 + ds.velocityYaw;
      }
      ds.velocityYaw *= 0.92;
    }

    const subtlePointerX = reducedMotion || ds.active ? 0 : state.pointer.x * 0.14;
    const subtlePointerY = reducedMotion || ds.active ? 0 : -state.pointer.y * 0.1;

    g.rotation.y += (ds.targetYaw + subtlePointerX - g.rotation.y) * 0.08;
    g.rotation.x += (ds.targetPitch + subtlePointerY - g.rotation.x) * 0.08;
    g.rotation.z = reducedMotion ? 0.05 : Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
    g.position.y = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
  });

  const prongAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  const sideAngles = [-0.46, -0.23, 0.23, 0.46];

  return (
    <group ref={groupRef} scale={1.25} rotation={[0.28, -0.32, 0.05]}>
      {/* Sculpted champagne-gold band */}
      <mesh geometry={geometries.bandGeo} material={materials.goldMat} castShadow receiveShadow />

      {/* Crown gallery & four prongs */}
      <group position={[0, 1.14, 0]}>
        <mesh geometry={geometries.galleryGeo} material={materials.settingMat} position={[0, -0.04, 0]} />
        {prongAngles.map((angle, idx) => (
          <mesh
            key={idx}
            geometry={geometries.prongGeo}
            material={materials.goldMat}
            position={[Math.cos(angle) * 0.21, 0.06, Math.sin(angle) * 0.21]}
            rotation={[Math.sin(angle) * -0.22, 0, Math.cos(angle) * -0.22]}
          />
        ))}

        {/* Center hero gemstone */}
        <FacetedGem position={[0, 0.22, 0]} scale={1.18} color="#FFFDF7" emissive={EMERALD_TINT} squash={0.82} />
      </group>

      {/* Channel-set shoulder stones */}
      {sideAngles.map((angle, i) => (
        <FacetedGem
          key={i}
          position={[Math.sin(angle) * 1.13, Math.cos(angle) * 1.13, 0]}
          scale={0.23}
          color="#FFF7E2"
          emissive="#8A6828"
          squash={0.92}
        />
      ))}
    </group>
  );
}

export default function Hero3D() {
  const [contextLost, setContextLost] = useState(false);
  const reducedMotion = prefersReducedMotion();
  const lowPower = isAndroidLowPower();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  if (contextLost) {
    return null;
  }

  return (
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? [1, 1.25] : isMobile ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 0.35, isMobile ? 5.6 : 4.8], fov: 36 }}
      gl={{
        alpha: true,
        antialias: !lowPower,
        powerPreference: lowPower ? "low-power" : "high-performance",
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const onLost = (e) => {
          e.preventDefault();
          setContextLost(true);
        };
        canvas.addEventListener("webglcontextlost", onLost, false);
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {/* Luxury studio lighting: warm cream key, soft emerald fill, champagne rim */}
      <ambientLight intensity={0.42} color="#FFF9EE" />
      <hemisphereLight args={["#FFFDF8", "#1B3B30", 0.95]} />
      <directionalLight
        position={[3.6, 5.2, 4.4]}
        intensity={2.6}
        color="#FFF0CC"
        castShadow={!lowPower}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[-4.0, 2.2, -2.5]} intensity={1.25} color="#B8D4C8" />
      <pointLight position={[0.8, 2.4, 2.2]} intensity={2.0} distance={8} color="#F7E1AE" />

      <Environment resolution={lowPower ? 64 : isMobile ? 128 : 256} frames={lowPower ? 1 : Infinity}>
        <color attach="background" args={["#142822"]} />
        <Lightformer form="rect" intensity={5.5} color="#FFF5DC" position={[0, 5, 3]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#8CC2AE" position={[-5, 1.5, -3]} scale={[6, 5, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={3.8} color="#E8C680" position={[5, 2, 2]} scale={[4, 7, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={3.2} color="#FFFDF7" position={[0, 0, -5]} scale={5} />
      </Environment>

      <SculptedRing reducedMotion={reducedMotion} />

      {!lowPower && !reducedMotion && (
        <>
          <Float speed={1.5} rotationIntensity={0.9} floatIntensity={1.1}>
            <FacetedGem position={[-2.15, 1.15, -0.6]} scale={0.55} color="#FFF8E7" emissive="#8A6828" />
          </Float>
          <Float speed={1.3} rotationIntensity={0.8} floatIntensity={1.0}>
            <FacetedGem position={[2.2, -1.05, -0.4]} scale={0.62} color="#F4DFAC" emissive="#2B5B4B" />
          </Float>
        </>
      )}

      {!lowPower && !reducedMotion && (
        <Sparkles
          count={isMobile ? 16 : 36}
          scale={[5.5, 4, 3.5]}
          size={2.2}
          speed={0.28}
          color="#F3DDA8"
        />
      )}
    </Canvas>
  );
}
