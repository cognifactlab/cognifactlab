import { useMemo, useState } from "react";
import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { FLAT_D, FLAT_W, SCENE_COLORS, WALL_H, type Layout, type Room } from "../data";
import { FLOOR_FINISH, furnitureFor } from "../furniture";

interface FlatInteriorProps {
  layout: Layout;
  activeRoomId: string | null;
  onSelectRoom: (room: Room) => void;
}

const WALL_T = 0.1;

export function FlatInterior({ layout, activeRoomId, onSelectRoom }: FlatInteriorProps) {
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);

  return (
    <group position={[-FLAT_W / 2, 0, -FLAT_D / 2]}>
      <mesh position={[FLAT_W / 2, -0.15, FLAT_D / 2]} receiveShadow>
        <boxGeometry args={[FLAT_W + 0.8, 0.3, FLAT_D + 0.8]} />
        <meshStandardMaterial color={SCENE_COLORS.concrete} roughness={0.9} />
      </mesh>
      {layout.rooms.map((room) => (
        <RoomShell
          key={room.id}
          room={room}
          isActive={room.id === activeRoomId}
          isHovered={room.id === hoveredRoomId}
          showLabel={activeRoomId === null}
          onHover={setHoveredRoomId}
          onSelect={onSelectRoom}
        />
      ))}
    </group>
  );
}

interface RoomShellProps {
  room: Room;
  isActive: boolean;
  isHovered: boolean;
  showLabel: boolean;
  onHover: (id: string | null) => void;
  onSelect: (room: Room) => void;
}

function RoomShell({ room, isActive, isHovered, showLabel, onHover, onSelect }: RoomShellProps) {
  const furniture = useMemo(() => furnitureFor(room), [room]);
  const cx = room.x + room.w / 2;
  const cz = room.z + room.d / 2;
  const walls: { position: [number, number, number]; size: [number, number, number] }[] = [
    { position: [cx, WALL_H / 2, room.z + WALL_T / 2], size: [room.w, WALL_H, WALL_T] },
    { position: [cx, WALL_H / 2, room.z + room.d - WALL_T / 2], size: [room.w, WALL_H, WALL_T] },
    { position: [room.x + WALL_T / 2, WALL_H / 2, cz], size: [WALL_T, WALL_H, room.d] },
    { position: [room.x + room.w - WALL_T / 2, WALL_H / 2, cz], size: [WALL_T, WALL_H, room.d] },
  ];

  return (
    <group>
      <mesh
        position={[cx, 0.02, cz]}
        receiveShadow
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover(room.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect(room);
        }}
      >
        <boxGeometry args={[room.w, 0.04, room.d]} />
        <meshStandardMaterial
          color={FLOOR_FINISH[room.type]}
          roughness={0.7}
          emissive={isHovered || isActive ? "#ffffff" : "#000000"}
          emissiveIntensity={isActive ? 0.12 : 0.2}
        />
      </mesh>

      {walls.map((wall, i) => (
        <mesh key={i} position={wall.position} castShadow receiveShadow>
          <boxGeometry args={wall.size} />
          <meshStandardMaterial color={SCENE_COLORS.wall} roughness={0.85} />
        </mesh>
      ))}

      {furniture.map((piece, i) => (
        <mesh key={i} position={piece.position} castShadow receiveShadow>
          <boxGeometry args={piece.size} />
          <meshStandardMaterial color={piece.color} roughness={0.75} />
        </mesh>
      ))}

      {showLabel && (
        <Html position={[cx, WALL_H + 0.5, cz]} center zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={() => onSelect(room)}
            className="whitespace-nowrap rounded-full border border-foreground/10 bg-surface/95 px-3 py-1 font-sans text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-foreground hover:text-surface"
          >
            {room.name}
          </button>
        </Html>
      )}
    </group>
  );
}
