import { Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const MODEL_URL =
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb';

// Pre-load so the model is cached
useGLTF.preload(MODEL_URL);

/* ─── The actual shoe mesh ─── */
function ShoeModel({ rotY, floatY, isDragging }) {
  const { scene } = useGLTF(MODEL_URL);
  const groupRef = useRef();

  // Clone scene so multiple instances don't conflict
  const cloned = useRef(scene.clone());

  useFrame(() => {
    if (!groupRef.current) return;
    // Sync rotation and float from parent state (passed as refs for perf)
    groupRef.current.rotation.y = THREE.MathUtils.degToRad(rotY.current);
    groupRef.current.rotation.x = THREE.MathUtils.degToRad(-8); // slight tilt always
    groupRef.current.position.y = (floatY.current / 100) * 0.4; // normalise px → scene units
  });

  return (
    <group ref={groupRef} scale={[11, 11, 11]} position={[0, -0.55, 0]}>
      <primitive object={cloned.current} />
    </group>
  );
}

/* ─── Loader placeholder ─── */
function LoadingMesh() {
  const meshRef = useRef();
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.8;
      meshRef.current.material.opacity =
        0.3 + Math.abs(Math.sin(clock.getElapsedTime() * 2)) * 0.4;
    }
  });
  return (
    <mesh ref={meshRef}>
      <torusGeometry args={[0.55, 0.04, 16, 80]} />
      <meshStandardMaterial
        color="#ff4d4d"
        transparent
        opacity={0.5}
        emissive="#ff2200"
        emissiveIntensity={0.6}
      />
    </mesh>
  );
}

/* ─── Public component ─── */
export default function ShoeViewer3D({ rotYRef, floatYRef, isDragging }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.2, 2.8], fov: 42 }}
      style={{
        width: '100%',
        height: '100%',
        background: 'transparent',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.3,
      }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 4]} intensity={2.5} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#6699ff" />
      <pointLight position={[0, -1, 2]} intensity={0.4} color="#ff4444" />

      {/* Environment for PBR reflections */}
      <Environment preset="city" />

      {/* Shoe model with loading fallback */}
      <Suspense fallback={<LoadingMesh />}>
        <ShoeModel rotY={rotYRef} floatY={floatYRef} isDragging={isDragging} />

        {/* Soft shadow pool under the shoe */}
        <ContactShadows
          position={[0, -0.58, 0]}
          opacity={0.55}
          scale={3}
          blur={2.5}
          far={1.2}
          color="#000000"
        />
      </Suspense>
    </Canvas>
  );
}
