import { Edges, Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import {
  BUILDING_D,
  BUILDING_W,
  FLATS,
  FLAT_D,
  FLAT_W,
  FLOORS,
  FLOOR_H,
  LAYOUTS,
  PODIUM_H,
  SCENE_COLORS,
  STATUS_META,
  type Filter,
  type Flat,
  floorBaseY,
  formatINR,
  matchesFilter,
} from "../data";

interface BuildingProps {
  focusFloor: number | null;
  selectedFlatId: string | null;
  hoveredFlatId: string | null;
  filter: Filter;
  showStatus: boolean;
  onHover: (id: string | null) => void;
  onSelect: (flat: Flat) => void;
}

const SLAB_T = 0.3;
const TREE_SPOTS: [number, number, number][] = [
  [-20, 14, 1.1], [-14, 17, 0.9], [16, 15, 1.2], [21, 10, 0.8], [-22, -6, 1], [22, -9, 1.1], [-8, 20, 0.8], [9, 20, 1],
];

export function Building(props: BuildingProps) {
  const { focusFloor } = props;
  const topFloor = focusFloor ?? FLOORS;
  const mullionTop = floorBaseY(topFloor + 1);

  return (
    <group>
      <Ground />
      <Podium />

      {Array.from({ length: FLOORS }, (_, i) => i + 1).map((floor) => (
        <mesh
          key={`slab-${floor}`}
          position={[0, floorBaseY(floor) + SLAB_T / 2, 0]}
          castShadow
          receiveShadow
          visible={floor <= topFloor}
        >
          <boxGeometry args={[BUILDING_W + 0.6, SLAB_T, BUILDING_D + 0.6]} />
          <meshStandardMaterial color={SCENE_COLORS.concrete} roughness={0.9} />
        </mesh>
      ))}

      {FLATS.map((flat) => (
        <FlatVolume key={flat.id} flat={flat} {...props} />
      ))}

      <Mullions top={mullionTop} />
      {focusFloor === null && <Roof />}
    </group>
  );
}

function FlatVolume({
  flat,
  focusFloor,
  selectedFlatId,
  hoveredFlatId,
  filter,
  showStatus,
  onHover,
  onSelect,
}: BuildingProps & { flat: Flat }) {
  const ghost = focusFloor !== null && flat.floor > focusFloor;
  const dimmed = !matchesFilter(flat, filter);
  const interactive = !ghost;
  const isSelected = flat.id === selectedFlatId;
  const isHovered = flat.id === hoveredFlatId;
  const height = FLOOR_H - SLAB_T - 0.02;
  const position: [number, number, number] = [
    flat.origin[0] + FLAT_W / 2,
    floorBaseY(flat.floor) + SLAB_T + height / 2,
    flat.origin[1] + FLAT_D / 2,
  ];
  const color = showStatus ? STATUS_META[flat.status].color : SCENE_COLORS.glass;
  const opacity = ghost ? 0.05 : dimmed ? 0.2 : 0.88;

  const handlers = interactive
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover(flat.id);
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          onHover(null);
          document.body.style.cursor = "";
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(flat);
        },
      }
    : {};

  return (
    <mesh position={position} castShadow={!ghost} {...handlers}>
      <boxGeometry args={[FLAT_W - 0.12, height, FLAT_D - 0.12]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={!ghost && !dimmed}
        roughness={0.2}
        metalness={0.15}
        emissive={isSelected || isHovered ? "#ffffff" : "#000000"}
        emissiveIntensity={isSelected ? 0.28 : 0.14}
      />
      {(isSelected || isHovered) && <Edges color={SCENE_COLORS.ink} />}
      {isHovered && !isSelected && (
        <Html position={[0, height / 2 + 0.6, 0]} center style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
          <div className="whitespace-nowrap rounded-md bg-foreground px-3 py-2 font-sans text-xs text-surface shadow-lg">
            <p className="font-semibold">
              Flat {flat.id} · {LAYOUTS[flat.layoutId].label}
            </p>
            <p className="font-mono opacity-80">
              {STATUS_META[flat.status].label} · {formatINR(flat.price)}
            </p>
          </div>
        </Html>
      )}
    </mesh>
  );
}

function Mullions({ top }: { top: number }) {
  const height = top - PODIUM_H;
  const spots: [number, number][] = [];
  for (let x = -BUILDING_W / 2; x <= BUILDING_W / 2; x += 2) {
    spots.push([x, BUILDING_D / 2 + 0.05], [x, -BUILDING_D / 2 - 0.05]);
  }
  for (let z = -BUILDING_D / 2 + 2; z < BUILDING_D / 2; z += 2) {
    spots.push([BUILDING_W / 2 + 0.05, z], [-BUILDING_W / 2 - 0.05, z]);
  }
  return (
    <group>
      {spots.map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, PODIUM_H + height / 2, z]} castShadow>
          <boxGeometry args={[0.14, height, 0.14]} />
          <meshStandardMaterial color={SCENE_COLORS.ink} roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Podium() {
  return (
    <group>
      <mesh position={[0, PODIUM_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[BUILDING_W + 2, PODIUM_H, BUILDING_D + 2]} />
        <meshStandardMaterial color={SCENE_COLORS.podium} roughness={0.25} metalness={0.3} />
      </mesh>
      <mesh position={[0, 3.6, BUILDING_D / 2 + 2.5]} castShadow>
        <boxGeometry args={[8, 0.25, 4]} />
        <meshStandardMaterial color={SCENE_COLORS.concrete} />
      </mesh>
      <mesh position={[0, 1.4, BUILDING_D / 2 + 1.02]}>
        <boxGeometry args={[4, 2.8, 0.05]} />
        <meshStandardMaterial color="#E9D9A8" emissive="#E9D9A8" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

function Roof() {
  const y = floorBaseY(FLOORS + 1);
  return (
    <group>
      <mesh position={[0, y + SLAB_T / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[BUILDING_W + 0.6, SLAB_T, BUILDING_D + 0.6]} />
        <meshStandardMaterial color={SCENE_COLORS.concrete} />
      </mesh>
      <mesh position={[-3, y + 1.8, -2]} castShadow>
        <boxGeometry args={[7, 3.2, 5]} />
        <meshStandardMaterial color={SCENE_COLORS.concrete} roughness={0.9} />
      </mesh>
      <mesh position={[0, y + 0.9, BUILDING_D / 2 + 0.2]}>
        <boxGeometry args={[BUILDING_W + 0.6, 1.2, 0.1]} />
        <meshStandardMaterial color={SCENE_COLORS.glass} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color={SCENE_COLORS.ground} roughness={1} />
      </mesh>
      <mesh position={[0, 0.05, 4]} receiveShadow>
        <boxGeometry args={[40, 0.1, 34]} />
        <meshStandardMaterial color="#E3E1DA" roughness={0.95} />
      </mesh>
      {TREE_SPOTS.map(([x, z, s]) => (
        <group key={`${x}:${z}`} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.25, 2.4, 8]} />
            <meshStandardMaterial color={SCENE_COLORS.trunk} />
          </mesh>
          <mesh position={[0, 3.6, 0]} castShadow>
            <icosahedronGeometry args={[1.9, 0]} />
            <meshStandardMaterial color={SCENE_COLORS.foliage} flatShading roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
