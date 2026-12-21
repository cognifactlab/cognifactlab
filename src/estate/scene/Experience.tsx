import { useEffect, useRef, type ElementRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import type { PerspectiveCamera } from "three";
import {
  FLAT_D,
  FLAT_W,
  FLOOR_H,
  LAYOUTS,
  SCENE_COLORS,
  type Filter,
  type Flat,
  type Room,
  floorBaseY,
} from "../data";
import { Building } from "./Building";
import { FlatInterior } from "./FlatInterior";

export type ViewMode = "building" | "flat";

export interface ExperienceProps {
  mode: ViewMode;
  focusFloor: number | null;
  selectedFlat: Flat | null;
  hoveredFlatId: string | null;
  activeRoom: Room | null;
  filter: Filter;
  showStatus: boolean;
  onHoverFlat: (id: string | null) => void;
  onSelectFlat: (flat: Flat) => void;
  onSelectRoom: (room: Room) => void;
}

interface CameraView {
  key: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  minDistance: number;
  maxDistance: number;
  minPolar: number;
  maxPolar: number;
}

function computeView({ mode, focusFloor, selectedFlat, activeRoom }: ExperienceProps): CameraView {
  if (mode === "flat" && activeRoom) {
    const target: [number, number, number] = [
      activeRoom.x + activeRoom.w / 2 - FLAT_W / 2,
      1.3,
      activeRoom.z + activeRoom.d / 2 - FLAT_D / 2,
    ];
    const reach = Math.min(activeRoom.w, activeRoom.d) * 0.42;
    const len = Math.hypot(activeRoom.w, activeRoom.d);
    return {
      key: `room-${activeRoom.id}`,
      position: [target[0] - (activeRoom.w / len) * reach, 1.6, target[2] + (activeRoom.d / len) * reach],
      target,
      fov: 70,
      minDistance: 0.2,
      maxDistance: reach * 1.1,
      minPolar: Math.PI * 0.28,
      maxPolar: Math.PI * 0.62,
    };
  }
  if (mode === "flat") {
    return {
      key: "dollhouse",
      position: [7, 13, 12],
      target: [0, 0, 0.5],
      fov: 45,
      minDistance: 6,
      maxDistance: 30,
      minPolar: 0,
      maxPolar: Math.PI * 0.45,
    };
  }
  const base = { fov: 45, minDistance: 12, maxDistance: 110, minPolar: 0, maxPolar: Math.PI * 0.49 };
  if (focusFloor !== null) {
    const y = floorBaseY(focusFloor) + FLOOR_H / 2;
    const tx = selectedFlat && selectedFlat.floor === focusFloor ? selectedFlat.origin[0] + FLAT_W / 2 : 0;
    const tz = selectedFlat && selectedFlat.floor === focusFloor ? selectedFlat.origin[1] + FLAT_D / 2 : 0;
    return { key: `floor-${focusFloor}-${tx}-${tz}`, position: [tx + 30, y + 30, tz + 42], target: [tx, y, tz], ...base };
  }
  return { key: "overview", position: [40, 30, 52], target: [0, 20, 0], ...base };
}

function CameraRig({ view }: { view: CameraView }) {
  const controls = useRef<ElementRef<typeof CameraControls>>(null);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const v = viewRef.current;
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
    c.minDistance = 0.1;
    c.maxDistance = 200;
    c.minPolarAngle = 0;
    c.maxPolarAngle = Math.PI;
    void c.setLookAt(...v.position, ...v.target, true).then(() => {
      if (viewRef.current.key !== v.key) return;
      c.minDistance = v.minDistance;
      c.maxDistance = v.maxDistance;
      c.minPolarAngle = v.minPolar;
      c.maxPolarAngle = v.maxPolar;
    });
  }, [view.key, camera]);

  return <CameraControls ref={controls} makeDefault smoothTime={0.55} />;
}

export function Experience(props: ExperienceProps) {
  const view = computeView(props);
  const { mode, selectedFlat } = props;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [40, 30, 52], fov: 45, near: 0.05, far: 600 }}
      onPointerMissed={() => (document.body.style.cursor = "")}
      aria-label="Interactive 3D view of the building"
    >
      <color attach="background" args={[SCENE_COLORS.background]} />
      {mode === "building" && <fog attach="fog" args={[SCENE_COLORS.background, 90, 220]} />}
      <hemisphereLight args={["#F6F5F0", "#8E8A80", 1.1]} />
      <directionalLight
        position={[30, 55, 25]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={60}
        shadow-camera-bottom={-45}
        shadow-bias={-0.0005}
      />
      <CameraRig view={view} />

      {mode === "flat" && selectedFlat ? (
        <FlatInterior
          layout={LAYOUTS[selectedFlat.layoutId]}
          activeRoomId={props.activeRoom?.id ?? null}
          onSelectRoom={props.onSelectRoom}
        />
      ) : (
        <Building
          focusFloor={props.focusFloor}
          selectedFlatId={selectedFlat?.id ?? null}
          hoveredFlatId={props.hoveredFlatId}
          filter={props.filter}
          showStatus={props.showStatus}
          onHover={props.onHoverFlat}
          onSelect={props.onSelectFlat}
        />
      )}
    </Canvas>
  );
}
