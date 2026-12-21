import { ArrowLeft, Bath, BedDouble, BookOpen, ChefHat, DoorOpen, Eye, Mail, Sofa, UtensilsCrossed } from "lucide-react";
import type { ComponentType } from "react";
import {
  LAYOUTS,
  PROJECT,
  STATUS_META,
  type Flat,
  type Room,
  type RoomType,
  formatINR,
  roomAreaSqft,
} from "../data";

interface FlatPanelProps {
  flat: Flat;
  activeRoom: Room | null;
  onSelectRoom: (room: Room | null) => void;
  onBack: () => void;
}

const ROOM_ICON: Record<RoomType, ComponentType<{ className?: string }>> = {
  living: Sofa,
  master: BedDouble,
  bedroom: BedDouble,
  kitchen: ChefHat,
  dining: UtensilsCrossed,
  bath: Bath,
  foyer: DoorOpen,
  study: BookOpen,
};

export function FlatPanel({ flat, activeRoom, onSelectRoom, onBack }: FlatPanelProps) {
  const layout = LAYOUTS[flat.layoutId];
  const subject = encodeURIComponent(`Site visit request: ${PROJECT.name} Flat ${flat.id}`);

  return (
    <div className="flex flex-col gap-6 p-5">
      <button
        type="button"
        onClick={onBack}
        className="flex w-fit items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to tower
      </button>

      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          {PROJECT.name} · Level {flat.floor}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Flat {flat.id} · {layout.label}
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          {flat.carpetSqft.toLocaleString("en-IN")} sq ft carpet · {flat.facing} ·{" "}
          <span className="font-mono text-foreground">{formatINR(flat.price)}</span> ·{" "}
          {STATUS_META[flat.status].label}
        </p>
      </header>

      <section className="flex flex-col gap-3" aria-labelledby="rooms-heading">
        <div className="flex items-center justify-between">
          <h2 id="rooms-heading" className="text-xs font-semibold uppercase tracking-widest text-muted">
            Rooms
          </h2>
          {activeRoom && (
            <button
              type="button"
              onClick={() => onSelectRoom(null)}
              className="flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              Dollhouse view
            </button>
          )}
        </div>
        <ul className="flex flex-col gap-1">
          {layout.rooms.map((room) => {
            const Icon = ROOM_ICON[room.type];
            const isActive = activeRoom?.id === room.id;
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => onSelectRoom(room)}
                  aria-pressed={isActive}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    isActive ? "bg-foreground text-surface" : "hover:bg-background"
                  }`}
                >
                  <Icon className="size-4 shrink-0 opacity-70" />
                  <span className="flex-1 font-medium">{room.name}</span>
                  <span className="font-mono text-xs opacity-70">
                    {room.w} × {room.d} m · {roomAreaSqft(room)} ft²
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="rounded-lg bg-background p-4 text-sm leading-relaxed text-muted">
        {activeRoom
          ? `You are inside the ${activeRoom.name}. Drag to look around, scroll to step closer.`
          : "Pick a room to step inside it, or orbit the dollhouse to see how the spaces connect."}
      </p>

      <a
        href={`mailto:${PROJECT.salesEmail}?subject=${subject}`}
        className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Mail className="size-4" aria-hidden="true" />
        Book a site visit
      </a>
    </div>
  );
}
