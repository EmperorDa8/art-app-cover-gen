"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, TorusKnot } from "@react-three/drei";
import * as THREE from "three";

// ─── Floating Particle Field ───────────────────────────────────────
function Particles({ count = 2000 }: { count?: number }) {
    const meshRef = useRef<THREE.Points>(null!);

    const [positions, colors] = useMemo(() => {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            pos[i * 3 + 0] = (Math.random() - 0.5) * 40;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
            // Purples / blues / magentas
            const pick = Math.random();
            if (pick < 0.4) {
                col[i * 3 + 0] = 0.5; col[i * 3 + 1] = 0.1; col[i * 3 + 2] = 1.0;
            } else if (pick < 0.7) {
                col[i * 3 + 0] = 0.1; col[i * 3 + 1] = 0.4; col[i * 3 + 2] = 1.0;
            } else {
                col[i * 3 + 0] = 0.9; col[i * 3 + 1] = 0.3; col[i * 3 + 2] = 0.8;
            }
        }
        return [pos, col];
    }, [count]);

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() * 0.04;
        meshRef.current.rotation.x = t;
        meshRef.current.rotation.y = t * 1.3;
    });

    return (
        <points ref={meshRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    args={[colors, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.06}
                vertexColors
                transparent
                opacity={0.75}
                sizeAttenuation
            />
        </points>
    );
}

// ─── Glowing Orb ───────────────────────────────────────────────────
function GlowOrb({
    position,
    color,
    speed,
    radius,
}: {
    position: [number, number, number];
    color: string;
    speed: number;
    radius: number;
}) {
    const ref = useRef<THREE.Mesh>(null!);

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() * speed;
        ref.current.position.y = position[1] + Math.sin(t) * 1.5;
        ref.current.position.x = position[0] + Math.cos(t * 0.7) * 1.2;
        const s = 1 + Math.sin(t * 2) * 0.08;
        ref.current.scale.set(s, s, s);
    });

    return (
        <mesh ref={ref} position={position}>
            <sphereGeometry args={[radius, 32, 32]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={1.8}
                transparent
                opacity={0.18}
                roughness={0}
                metalness={0.1}
            />
        </mesh>
    );
}

// ─── Animated Torus Knot ───────────────────────────────────────────
function AnimatedKnot() {
    const ref = useRef<THREE.Mesh>(null!);

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() * 0.12;
        ref.current.rotation.x = t;
        ref.current.rotation.y = t * 1.5;
    });

    return (
        <mesh ref={ref} position={[0, 0, -8]}>
            <torusKnotGeometry args={[3.5, 0.5, 160, 8]} />
            <meshStandardMaterial
                color="#6d28d9"
                emissive="#7c3aed"
                emissiveIntensity={0.6}
                wireframe
                transparent
                opacity={0.25}
            />
        </mesh>
    );
}

// ─── Scene Root ────────────────────────────────────────────────────
function Scene() {
    return (
        <>
            <ambientLight intensity={0.1} />
            <pointLight position={[0, 0, 0]} intensity={2} color="#7c3aed" />
            <pointLight position={[10, 10, 10]} intensity={0.8} color="#3b82f6" />
            <pointLight position={[-10, -10, 5]} intensity={0.8} color="#db2777" />

            <Particles count={2500} />
            <AnimatedKnot />

            <GlowOrb position={[-6, 2, -4]} color="#7c3aed" speed={0.5} radius={2.5} />
            <GlowOrb position={[7, -3, -5]} color="#2563eb" speed={0.35} radius={3} />
            <GlowOrb position={[0, 5, -6]} color="#db2777" speed={0.45} radius={2} />
        </>
    );
}

// ─── Exported Component ────────────────────────────────────────────
export default function ThreeBackground() {
    return (
        <Canvas
            camera={{ position: [0, 0, 15], fov: 60 }}
            style={{ width: "100%", height: "100%" }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 2]}
        >
            <Scene />
        </Canvas>
    );
}
