import { Box, X } from "lucide-react";
import {
  FLATS,
  FLOORS,
  LAYOUTS,
  PROJECT,
  STATUS_META,
  type Filter,
  type Flat,
  type LayoutId,
  formatINR,
  matchesFilter,
} from "../data";

interface BuildingPanelProps {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
  showStatus: boolean;
  onShowStatusChange: (value: boolean) => void;
  focusFloor: number | null;
  onFocusFloor: (floor: number | null) => void;
  selectedFlat: Flat | null;
  onSelectFlat: (flat: Flat | null) => void;
  onHoverFlat: (id: string | null) => void;
  onEnterFlat: () => void;
}

const LAYOUT_OPTIONS: { value: "all" | LayoutId; label: string }[] = [
  { value: "all", label: "All" },
  { value: "2bhk", label: "2 BHK" },
  { value: "3bhk", label: "3 BHK" },
];

const CHIP_CLASS: Record<Flat["status"], string> = {
  available: "bg-primary text-primary-foreground",
  reserved: "bg-accent text-foreground",
  sold: "bg-line text-muted",
};

export function BuildingPanel(props: BuildingPanelProps) {
  const { filter, onFilterChange, focusFloor, onFocusFloor, selectedFlat } = props;
  const availableCount = FLATS.filter((f) => f.status === "available").length;
  const floors = Array.from({ length: FLOORS }, (_, i) => FLOORS - i);

  return (
    <div className="flex flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">{PROJECT.location}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{PROJECT.name}</h1>
        <p className="text-sm leading-relaxed text-muted">
          {availableCount} of {FLATS.length} residences available · Possession {PROJECT.possession}
        </p>
      </header>

      {selectedFlat ? (
        <SelectedFlatCard flat={selectedFlat} onClose={() => props.onSelectFlat(null)} onEnter={props.onEnterFlat} />
      ) : (
        <p className="rounded-lg border border-dashed border-line p-4 text-sm leading-relaxed text-muted">
          Select a flat on the tower or in the stacking plan below to see its details and walk through it in 3D.
        </p>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="filters-heading">
        <h2 id="filters-heading" className="text-xs font-semibold uppercase tracking-widest text-muted">
          Filter
        </h2>
        <div className="flex rounded-lg bg-background p-1" role="radiogroup" aria-label="Configuration">
          {LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={filter.layout === opt.value}
              onClick={() => onFilterChange({ ...filter, layout: opt.value })}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                filter.layout === opt.value ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <Toggle
          label="Available only"
          checked={filter.availableOnly}
          onChange={(v) => onFilterChange({ ...filter, availableOnly: v })}
        />
        <Toggle label="Colour tower by status" checked={props.showStatus} onChange={props.onShowStatusChange} />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="stack-heading">
        <div className="flex items-center justify-between">
          <h2 id="stack-heading" className="text-xs font-semibold uppercase tracking-widest text-muted">
            Stacking plan
          </h2>
          {focusFloor !== null && (
            <button
              type="button"
              onClick={() => onFocusFloor(null)}
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Show full tower
            </button>
          )}
        </div>
        <ul className="flex flex-col gap-1">
          {floors.map((floor) => (
            <li key={floor} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onFocusFloor(focusFloor === floor ? null : floor)}
                aria-pressed={focusFloor === floor}
                className={`w-14 shrink-0 rounded-md px-2 py-1.5 text-left font-mono text-xs transition-colors ${
                  focusFloor === floor ? "bg-foreground text-surface" : "text-muted hover:bg-background hover:text-foreground"
                }`}
              >
                L{String(floor).padStart(2, "0")}
              </button>
              <div className="grid flex-1 grid-cols-4 gap-1">
                {FLATS.filter((f) => f.floor === floor).map((flat) => {
                  const matches = matchesFilter(flat, filter);
                  const isSelected = selectedFlat?.id === flat.id;
                  return (
                    <button
                      key={flat.id}
                      type="button"
                      onClick={() => props.onSelectFlat(flat)}
                      onMouseEnter={() => props.onHoverFlat(flat.id)}
                      onMouseLeave={() => props.onHoverFlat(null)}
                      aria-label={`Flat ${flat.id}, ${LAYOUTS[flat.layoutId].label}, ${STATUS_META[flat.status].label}`}
                      aria-pressed={isSelected}
                      className={`rounded-md py-1.5 font-mono text-xs font-medium transition ${CHIP_CLASS[flat.status]} ${
                        matches ? "" : "opacity-25"
                      } ${isSelected ? "ring-2 ring-foreground ring-offset-1 ring-offset-surface" : "hover:brightness-95"}`}
                    >
                      {flat.unit}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
        <StatusLegend />
      </section>
    </div>
  );
}

function SelectedFlatCard({ flat, onClose, onEnter }: { flat: Flat; onClose: () => void; onEnter: () => void }) {
  const layout = LAYOUTS[flat.layoutId];
  const rows: [string, string][] = [
    ["Configuration", layout.label],
    ["Carpet area", `${flat.carpetSqft.toLocaleString("en-IN")} sq ft`],
    ["Floor", `Level ${flat.floor}`],
    ["Aspect", flat.facing],
  ];
  return (
    <article className="flex flex-col gap-4 rounded-xl bg-foreground p-5 text-surface">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest opacity-70">
            {STATUS_META[flat.status].label}
          </p>
          <h2 className="text-xl font-semibold">Flat {flat.id}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
          aria-label="Clear selection"
        >
          <X className="size-4" />
        </button>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5">
            <dt className="text-xs opacity-60">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-end justify-between gap-3 border-t border-surface/15 pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs opacity-60">All-inclusive price</span>
          <span className="font-mono text-lg font-semibold">{formatINR(flat.price)}</span>
        </div>
        <button
          type="button"
          onClick={onEnter}
          className="flex items-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-background"
        >
          <Box className="size-4" aria-hidden="true" />
          Walk through in 3D
        </button>
      </div>
    </article>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 rounded-full bg-line transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-foreground after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-surface after:transition-transform peer-checked:after:translate-x-4"
      />
    </label>
  );
}

export function StatusLegend() {
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted">
      {Object.entries(STATUS_META).map(([key, meta]) => (
        <li key={key} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: meta.color }} aria-hidden="true" />
          {meta.label}
        </li>
      ))}
    </ul>
  );
}
