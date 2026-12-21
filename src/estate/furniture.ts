import type { Room, RoomType } from "./data";

export interface Piece {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}

const C = {
  wood: "#9C7B5C",
  oak: "#C4A27F",
  fabric: "#C9C6BE",
  fabricDark: "#5E6662",
  white: "#F7F6F2",
  dark: "#2B302E",
  metal: "#A9ADAA",
  rug: "#D7CFC0",
  tile: "#E4E2DC",
};

export const FLOOR_FINISH: Record<RoomType, string> = {
  living: "#C2A27F",
  master: "#B9966F",
  bedroom: "#B9966F",
  study: "#B9966F",
  dining: "#C2A27F",
  kitchen: "#D9D7D0",
  bath: "#CFD3D1",
  foyer: "#BDB8AE",
};

const PAD = 0.15;
const FLOOR_Y = 0.04;

export function furnitureFor(r: Room): Piece[] {
  const cx = r.x + r.w / 2;
  const cz = r.z + r.d / 2;
  const pieces: Piece[] = [];
  const add = (x: number, z: number, w: number, h: number, d: number, color: string, y = FLOOR_Y) =>
    pieces.push({ position: [x, y + h / 2, z], size: [w, h, d], color });

  switch (r.type) {
    case "master":
    case "bedroom": {
      const bw = Math.min(1.8, r.w - 1.0);
      const bl = Math.min(2.0, r.d - 1.0);
      const z0 = r.z + PAD;
      add(cx, z0 + 0.06, bw + 0.1, 1.0, 0.12, C.wood);
      add(cx, z0 + bl / 2 + 0.1, bw, 0.45, bl, C.fabric);
      add(cx, z0 + bl * 0.68 + 0.1, bw + 0.02, 0.06, bl * 0.6, C.fabricDark, FLOOR_Y + 0.45);
      add(cx - bw / 4, z0 + 0.4, bw / 2 - 0.12, 0.12, 0.35, C.white, FLOOR_Y + 0.45);
      add(cx + bw / 4, z0 + 0.4, bw / 2 - 0.12, 0.12, 0.35, C.white, FLOOR_Y + 0.45);
      if (r.w - bw > 1.3) {
        add(cx - bw / 2 - 0.35, z0 + 0.3, 0.45, 0.5, 0.4, C.oak);
        add(cx + bw / 2 + 0.35, z0 + 0.3, 0.45, 0.5, 0.4, C.oak);
      }
      const ww = Math.min(2.2, r.w - 0.6);
      add(r.x + PAD + ww / 2, r.z + r.d - PAD - 0.3, ww, 2.1, 0.6, C.oak);
      break;
    }
    case "living": {
      const sw = Math.min(2.4, r.w - 1.2);
      add(cx, cz, r.w * 0.6, 0.01, r.d * 0.45, C.rug);
      add(cx, r.z + PAD + 0.5, sw, 0.42, 0.9, C.fabricDark);
      add(cx, r.z + PAD + 0.12, sw, 0.85, 0.2, C.fabricDark);
      add(cx - sw / 2 - 0.1, r.z + PAD + 0.5, 0.2, 0.6, 0.9, C.fabricDark);
      add(cx + sw / 2 + 0.1, r.z + PAD + 0.5, 0.2, 0.6, 0.9, C.fabricDark);
      add(cx, cz + 0.1, 1.1, 0.4, 0.6, C.oak);
      add(cx, r.z + r.d - PAD - 0.22, 1.9, 0.5, 0.42, C.wood);
      add(cx, r.z + r.d - PAD - 0.08, 1.4, 0.8, 0.05, C.dark, FLOOR_Y + 0.75);
      add(r.x + PAD + 0.35, r.z + PAD + 0.35, 0.4, 1.2, 0.4, "#6F8A6B");
      break;
    }
    case "kitchen": {
      add(cx, r.z + PAD + 0.3, r.w - 0.3, 0.9, 0.6, C.white);
      add(r.x + PAD + 0.3, cz + 0.45, 0.6, 0.9, r.d - 1.5, C.white);
      add(cx + 0.3, r.z + PAD + 0.3, 0.6, 0.02, 0.45, C.dark, FLOOR_Y + 0.9);
      add(cx, r.z + PAD + 0.18, r.w - 0.3, 0.7, 0.35, C.oak, 1.5);
      add(r.x + r.w - PAD - 0.38, r.z + r.d - PAD - 0.38, 0.72, 1.85, 0.7, C.metal);
      break;
    }
    case "dining": {
      add(cx, cz, 1.6, 0.05, 0.9, C.oak, FLOOR_Y + 0.72);
      add(cx, cz, 1.3, 0.72, 0.08, C.wood);
      for (const dx of [-0.45, 0.45]) {
        for (const dz of [-0.7, 0.7]) {
          add(cx + dx, cz + dz, 0.42, 0.46, 0.42, C.fabric);
          add(cx + dx, cz + dz + Math.sign(dz) * 0.19, 0.42, 0.5, 0.05, C.wood, FLOOR_Y + 0.46);
        }
      }
      break;
    }
    case "bath": {
      add(r.x + PAD + 0.28, cz, 0.5, 0.85, 0.9, C.white);
      add(r.x + PAD + 0.04, cz, 0.04, 0.8, 0.7, C.metal, 1.1);
      add(cx + 0.1, r.z + PAD + 0.35, 0.4, 0.42, 0.6, C.white);
      add(r.x + r.w - PAD - 0.45, r.z + r.d - PAD - 0.45, 0.9, 0.06, 0.9, C.tile);
      add(r.x + r.w - PAD - 0.45, r.z + r.d - PAD - 0.92, 0.9, 2.0, 0.03, "#B9CBC8");
      break;
    }
    case "study": {
      add(cx, r.z + PAD + 0.3, Math.min(1.5, r.w - 0.8), 0.05, 0.6, C.oak, FLOOR_Y + 0.72);
      add(cx - 0.6, r.z + PAD + 0.3, 0.05, 0.72, 0.55, C.wood);
      add(cx + 0.6, r.z + PAD + 0.3, 0.05, 0.72, 0.55, C.wood);
      add(cx, r.z + PAD + 0.95, 0.5, 0.48, 0.5, C.fabricDark);
      add(cx, r.z + PAD + 1.18, 0.5, 0.5, 0.06, C.fabricDark, FLOOR_Y + 0.48);
      add(r.x + r.w - PAD - 0.18, cz + 0.4, 0.35, 1.9, 1.4, C.wood);
      break;
    }
    case "foyer": {
      add(r.x + PAD + 0.2, cz, 0.38, 1.0, 1.2, C.oak);
      add(cx, r.z + r.d - PAD - 0.05, 0.9, 2.1, 0.06, C.wood);
      break;
    }
  }
  return pieces;
}
