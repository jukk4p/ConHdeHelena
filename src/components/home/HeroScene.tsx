"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { computeParallaxTarget } from "./hero-parallax";

const MAX_PARALLAX_SHIFT = 0.6; // world units at the nearest layer
const DAMPING = 4;

type PointerTarget = { rotationX: number; rotationY: number };

const CENTER_TARGET: PointerTarget = { rotationX: 0, rotationY: 0 };

/**
 * One depth layer of ambient dust. `depthFactor` scales how far this layer
 * drifts with the mouse relative to the others (farther layers move less),
 * which is what reads as real depth instead of a single flat particle plane.
 */
function DustLayer({
    depthFactor,
    position,
    scale,
    count,
    size,
    speed,
    opacity,
    color,
    prefersReducedMotion,
    pointerTargetRef,
}: {
    depthFactor: number;
    position: [number, number, number];
    scale: [number, number, number];
    count: number;
    size: number;
    speed: number;
    opacity: number;
    color: string;
    prefersReducedMotion: boolean;
    pointerTargetRef: React.RefObject<PointerTarget>;
}) {
    const groupRef = useRef<THREE.Group>(null);
    const dampedXRef = useRef(0);
    const dampedYRef = useRef(0);

    useFrame((_, delta) => {
        const group = groupRef.current;
        if (!group || prefersReducedMotion) return;

        const target = pointerTargetRef.current;
        dampedXRef.current = THREE.MathUtils.damp(dampedXRef.current, target.rotationY * depthFactor, DAMPING, delta);
        dampedYRef.current = THREE.MathUtils.damp(dampedYRef.current, -target.rotationX * depthFactor, DAMPING, delta);

        group.position.x = position[0] + dampedXRef.current;
        group.position.y = position[1] + dampedYRef.current;
    });

    return (
        <group ref={groupRef} position={position}>
            <Sparkles
                count={count}
                scale={scale}
                size={size}
                speed={prefersReducedMotion ? 0 : speed}
                opacity={opacity}
                color={color}
                noise={1}
            />
        </group>
    );
}

export default function HeroScene() {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    const [canUseFineHover, setCanUseFineHover] = useState(false);
    const pointerTargetRef = useRef<PointerTarget>(CENTER_TARGET);

    useEffect(() => {
        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        const updateMotion = () => setPrefersReducedMotion(motionQuery.matches);
        updateMotion();
        motionQuery.addEventListener("change", updateMotion);
        return () => motionQuery.removeEventListener("change", updateMotion);
    }, []);

    useEffect(() => {
        const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
        const updateHover = () => setCanUseFineHover(hoverQuery.matches);
        updateHover();
        hoverQuery.addEventListener("change", updateHover);
        return () => hoverQuery.removeEventListener("change", updateHover);
    }, []);

    // This container is `fixed inset-0` and `pointer-events-none` (it sits behind
    // the whole page and must never intercept clicks meant for real content), so
    // it can never receive its own pointer events. We track the pointer at the
    // window level instead — its rect equals window.innerWidth/innerHeight anyway
    // because of `fixed inset-0` — and keep the target in a ref (not state) so a
    // mousemove doesn't trigger a React re-render on every pixel; useFrame reads
    // it once per animation frame instead.
    useEffect(() => {
        if (!canUseFineHover) return;

        const handlePointerMove = (event: PointerEvent) => {
            const halfWidth = Math.max(window.innerWidth / 2, 1);
            const halfHeight = Math.max(window.innerHeight / 2, 1);
            const pointerX = (event.clientX - halfWidth) / halfWidth;
            const pointerY = (event.clientY - halfHeight) / halfHeight;
            pointerTargetRef.current = computeParallaxTarget(pointerX, pointerY, MAX_PARALLAX_SHIFT);
        };

        const handlePointerLeaveWindow = () => {
            pointerTargetRef.current = CENTER_TARGET;
        };

        window.addEventListener("pointermove", handlePointerMove);
        document.documentElement.addEventListener("mouseleave", handlePointerLeaveWindow);
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            document.documentElement.removeEventListener("mouseleave", handlePointerLeaveWindow);
            pointerTargetRef.current = CENTER_TARGET;
        };
    }, [canUseFineHover]);

    return (
        <div className="absolute inset-0 -z-10 pointer-events-none opacity-100 overflow-hidden">
            <Canvas camera={{ position: [0, 0, 10], fov: 40 }}>
                <ambientLight intensity={1.2} />
                <pointLight position={[5, 10, 10]} intensity={4} color="#FFC2CE" />
                <pointLight position={[-5, -10, -10]} intensity={2} color="#8c7a6b" />

                {/* Far layer: soft core glow, barely moves with the mouse */}
                <group position={[2, 0, -6]}>
                    <mesh>
                        <sphereGeometry args={[1.8, 32, 32]} />
                        <meshStandardMaterial
                            color="#FFC2CE"
                            emissive="#FFC2CE"
                            emissiveIntensity={1}
                            transparent
                            opacity={0.12}
                        />
                    </mesh>
                </group>
                <DustLayer
                    depthFactor={0.3}
                    position={[2, 0, -8]}
                    scale={[20, 20, 6]}
                    count={50}
                    size={4.5}
                    speed={0.2}
                    opacity={0.35}
                    color="#8c7a6b"
                    prefersReducedMotion={prefersReducedMotion}
                    pointerTargetRef={pointerTargetRef}
                />

                {/* Mid layer: the brand-pink dust that was here before */}
                <DustLayer
                    depthFactor={0.6}
                    position={[2, 0, -2]}
                    scale={[16, 16, 8]}
                    count={70}
                    size={3.5}
                    speed={0.4}
                    opacity={0.55}
                    color="#FFC2CE"
                    prefersReducedMotion={prefersReducedMotion}
                    pointerTargetRef={pointerTargetRef}
                />

                {/* Near layer: fewer, brighter, closer specks for extra depth */}
                <DustLayer
                    depthFactor={1}
                    position={[1, 0, 3]}
                    scale={[10, 10, 4]}
                    count={25}
                    size={2.5}
                    speed={0.6}
                    opacity={0.7}
                    color="#ffffff"
                    prefersReducedMotion={prefersReducedMotion}
                    pointerTargetRef={pointerTargetRef}
                />
            </Canvas>

            {/* Premium background glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/15 via-transparent to-primary/15 opacity-60" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(var(--background-rgb),_0.4)_100%)]" />
        </div>
    );
}
