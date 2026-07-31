"use client";

import { useMemo } from "react";

export type CarportVariant = "Carson" | "Vetro" | "Luise";

type MetalProps = {
  color: string;
  metalness?: number;
  roughness?: number;
};

function Metal({ color, metalness = 0.9, roughness = 0.35 }: MetalProps) {
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

/** A tilted roof made of a grid of solar-panel cells. */
function SolarRoof({
  width,
  depth,
  thickness = 0.12,
  cols = 6,
  rows = 4,
  frameColor = "#2b3240",
}: {
  width: number;
  depth: number;
  thickness?: number;
  cols?: number;
  rows?: number;
  frameColor?: string;
}) {
  const cells = useMemo(() => {
    const gap = 0.06;
    const cellW = (width - gap * (cols + 1)) / cols;
    const cellD = (depth - gap * (rows + 1)) / rows;
    const out: { x: number; z: number; w: number; d: number }[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        out.push({
          x: -width / 2 + gap + cellW / 2 + c * (cellW + gap),
          z: -depth / 2 + gap + cellD / 2 + r * (cellD + gap),
          w: cellW,
          d: cellD,
        });
      }
    }
    return out;
  }, [width, depth, cols, rows]);

  return (
    <group>
      {/* frame slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, thickness, depth]} />
        <Metal color={frameColor} metalness={0.7} roughness={0.5} />
      </mesh>
      {/* solar cells sitting on top */}
      {cells.map((cell, i) => (
        <mesh
          key={i}
          position={[cell.x, thickness / 2 + 0.015, cell.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[cell.w, 0.03, cell.d]} />
          <meshStandardMaterial
            color="#16263f"
            metalness={0.45}
            roughness={0.18}
            emissive="#0b1a30"
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

function Beam({
  length,
  size = 0.18,
  color = "#3a4150",
}: {
  length: number;
  size?: number;
  color?: string;
}) {
  return (
    <mesh castShadow receiveShadow>
      <boxGeometry args={[length, size, size]} />
      <Metal color={color} />
    </mesh>
  );
}

function Column({
  height,
  size = 0.26,
  color = "#454c5b",
}: {
  height: number;
  size?: number;
  color?: string;
}) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size, height, size]} />
        <Metal color={color} />
      </mesh>
      {/* base plate */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[size * 2, 0.08, size * 2]} />
        <Metal color="#2f343f" metalness={0.6} roughness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Carson — T-span: a central row of columns with panels cantilevering to both
 * sides, gently peaked. Mirrors the symmetric steel-beam reference.
 */
function CarsonModel() {
  const roofW = 8;
  const roofD = 5;
  const colH = 3;
  const tilt = 0.14;
  return (
    <group>
      {/* two central columns */}
      {[-2.4, 2.4].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Column height={colH} />
        </group>
      ))}
      {/* spine beam */}
      <group position={[0, colH, 0]}>
        <Beam length={roofW} />
      </group>
      {/* two panel wings */}
      <group position={[0, colH + 0.25, -roofD / 2 - 0.15]} rotation={[tilt, 0, 0]}>
        <SolarRoof width={roofW} depth={roofD} cols={6} rows={4} />
      </group>
      <group position={[0, colH + 0.25, roofD / 2 + 0.15]} rotation={[-tilt, 0, 0]}>
        <SolarRoof width={roofW} depth={roofD} cols={6} rows={4} />
      </group>
    </group>
  );
}

/**
 * Vetro — Full cantilever: a single rear row of columns with one large tilted
 * roof reaching far forward, like the modern dark render reference.
 */
function VetroModel() {
  const roofW = 9;
  const roofD = 6.5;
  const colH = 3.4;
  const tilt = 0.18;
  return (
    <group>
      {/* rear columns only */}
      {[-3, 0, 3].map((x) => (
        <group key={x} position={[x, 0, 2.4]}>
          <Column height={colH} size={0.3} />
        </group>
      ))}
      {/* rear support beam */}
      <group position={[0, colH, 2.4]}>
        <Beam length={roofW} size={0.22} />
      </group>
      {/* diagonal struts to the roof */}
      {[-3, 3].map((x) => (
        <mesh key={x} position={[x, colH + 0.6, 1.1]} rotation={[0.7, 0, 0]} castShadow>
          <boxGeometry args={[0.14, 2.4, 0.14]} />
          <Metal color="#3a4150" />
        </mesh>
      ))}
      {/* single big cantilevered roof */}
      <group position={[0, colH + 0.9, -0.3]} rotation={[tilt, 0, 0]}>
        <SolarRoof width={roofW} depth={roofD} cols={7} rows={5} frameColor="#23272f" />
      </group>
    </group>
  );
}

/**
 * Luise — Semi-cantilever with elegant V / Y columns and a light, airy roof,
 * echoing the white architectural canopy reference.
 */
function LuiseModel() {
  const roofW = 8.5;
  const roofD = 5.5;
  const colH = 3.2;
  const tilt = 0.1;
  const lightSteel = "#8a929e";
  return (
    <group>
      {/* Y-shaped columns: a post that splits into two angled arms */}
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, colH * 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.2, colH * 0.9, 16]} />
            <Metal color={lightSteel} metalness={0.85} roughness={0.3} />
          </mesh>
          {/* base */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <cylinderGeometry args={[0.4, 0.45, 0.1, 20]} />
            <Metal color="#6c747f" metalness={0.6} roughness={0.55} />
          </mesh>
          {/* two angled arms */}
          {[-1, 1].map((dir) => (
            <mesh
              key={dir}
              position={[0, colH * 0.95, dir * 1]}
              rotation={[dir * 0.5, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.1, 0.13, 2.4, 14]} />
              <Metal color={lightSteel} metalness={0.85} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
      {/* long beam across the arms */}
      <group position={[0, colH + 1.1, 0]}>
        <Beam length={roofW} size={0.16} color={lightSteel} />
      </group>
      {/* light, glassy roof */}
      <group position={[0, colH + 1.25, 0]} rotation={[tilt, 0, 0]}>
        <SolarRoof width={roofW} depth={roofD} cols={6} rows={4} frameColor="#aeb6c1" />
      </group>
    </group>
  );
}

export function CarportModel({ variant }: { variant: CarportVariant }) {
  if (variant === "Vetro") return <VetroModel />;
  if (variant === "Luise") return <LuiseModel />;
  return <CarsonModel />;
}
