import { useState } from "react";
import { ChevronRight, MousePointer2 } from "lucide-react";
import { FLATS, PROJECT, type Filter, type Flat, type Room } from "./data";
import { Experience, type ViewMode } from "./scene/Experience";
import { BuildingPanel, StatusLegend } from "./ui/BuildingPanel";
import { FlatPanel } from "./ui/FlatPanel";

export default function EstateApp() {
  const [mode, setMode] = useState<ViewMode>("building");
  const [focusFloor, setFocusFloor] = useState<number | null>(null);
  const [selectedFlatId, setSelectedFlatId] = useState<string | null>(null);
  const [hoveredFlatId, setHoveredFlatId] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [filter, setFilter] = useState<Filter>({ layout: "all", availableOnly: false });
  const [showStatus, setShowStatus] = useState(true);

  const selectedFlat = FLATS.find((f) => f.id === selectedFlatId) ?? null;

  const selectFlat = (flat: Flat | null) => {
    setSelectedFlatId(flat?.id ?? null);
    if (flat) setFocusFloor(flat.floor);
  };

  const enterFlat = () => {
    setHoveredFlatId(null);
    setActiveRoom(null);
    setMode("flat");
  };

  const backToTower = () => {
    setActiveRoom(null);
    setMode("building");
  };

  const crumbs: { label: string; onClick?: () => void }[] = [
    { label: PROJECT.name, onClick: mode === "flat" || focusFloor !== null ? () => { backToTower(); setFocusFloor(null); } : undefined },
  ];
  if (focusFloor !== null || mode === "flat") {
    crumbs.push({ label: `Level ${selectedFlat?.floor ?? focusFloor}`, onClick: mode === "flat" ? backToTower : undefined });
  }
  if (mode === "flat" && selectedFlat) {
    crumbs.push({ label: `Flat ${selectedFlat.id}`, onClick: activeRoom ? () => setActiveRoom(null) : undefined });
  }
  if (activeRoom) crumbs.push({ label: activeRoom.name });

  return (
    <div className="flex h-dvh flex-col bg-background font-sans text-foreground md:flex-row">
      <main className="relative min-h-0 flex-1">
        <Experience
          mode={mode}
          focusFloor={focusFloor}
          selectedFlat={selectedFlat}
          hoveredFlatId={hoveredFlatId}
          activeRoom={activeRoom}
          filter={filter}
          showStatus={showStatus}
          onHoverFlat={setHoveredFlatId}
          onSelectFlat={selectFlat}
          onSelectRoom={setActiveRoom}
        />

        <nav aria-label="Breadcrumb" className="pointer-events-none absolute inset-x-0 top-0 flex p-4">
          <ol className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full bg-surface/90 px-2 py-1 text-sm shadow-sm backdrop-blur">
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5 text-muted" aria-hidden="true" />}
                {crumb.onClick ? (
                  <button
                    type="button"
                    onClick={crumb.onClick}
                    className="rounded-full px-2 py-0.5 text-muted transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span className="px-2 py-0.5 font-medium" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
          <p className="flex items-center gap-2 rounded-full bg-surface/90 px-3 py-1.5 text-xs text-muted shadow-sm backdrop-blur">
            <MousePointer2 className="size-3.5" aria-hidden="true" />
            Drag to rotate · Scroll to zoom · Right-drag to pan
          </p>
          {mode === "building" && showStatus && (
            <div className="hidden rounded-full bg-surface/90 px-3 py-1.5 shadow-sm backdrop-blur sm:block">
              <StatusLegend />
            </div>
          )}
        </div>
      </main>

      <aside className="max-h-[46dvh] shrink-0 overflow-y-auto border-t border-line bg-surface md:max-h-none md:w-96 md:border-l md:border-t-0">
        {mode === "flat" && selectedFlat ? (
          <FlatPanel flat={selectedFlat} activeRoom={activeRoom} onSelectRoom={setActiveRoom} onBack={backToTower} />
        ) : (
          <BuildingPanel
            filter={filter}
            onFilterChange={setFilter}
            showStatus={showStatus}
            onShowStatusChange={setShowStatus}
            focusFloor={focusFloor}
            onFocusFloor={setFocusFloor}
            selectedFlat={selectedFlat}
            onSelectFlat={selectFlat}
            onHoverFlat={setHoveredFlatId}
            onEnterFlat={enterFlat}
          />
        )}
      </aside>
    </div>
  );
}
