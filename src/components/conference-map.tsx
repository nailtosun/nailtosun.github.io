import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  CONFERENCE_DOT_CLASS,
  conferencePlace,
  formatDateRange,
  type Conference,
} from "@/lib/conferences";
import {
  WORLD_LAND_PATH,
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
} from "@/lib/world-land";
import { projectToMap } from "@/lib/world-map";

/** Below this map width (px) the markers are drawn smaller. */
const COMPACT_WIDTH = 480;

/** Closest two markers may sit, centre to centre (px): a dot and its ring. */
const MIN_MARKER_GAP = 14;
const MIN_MARKER_GAP_COMPACT = 11;

/** Tooltip metrics (px), used to choose which side of the marker it opens on. */
const TOOLTIP_MAX_WIDTH = 184;
const TOOLTIP_HEIGHT = 60; // three lines of text-xs plus padding
const TOOLTIP_PADDING_X = 24;
const TOOLTIP_CHAR_WIDTH = 6.3; // average glyph width at text-xs
/** Space between a marker's centre and its tooltip (px). */
const TOOLTIP_GAP = 14;
/** The tooltip may rise this far above the map (px), unless the caller says. */
const TOOLTIP_TOP_OVERFLOW = 30;
/** A marker within this distance of the tooltip counts as hidden by it (px). */
const MARKER_RADIUS = 6;
/** A pointer within this distance of a marker's centre is on that marker (px). */
const HIT_RADIUS = 14;

interface Point {
  x: number;
  y: number;
}

const TOOLTIP_SIDES = ["top", "left", "right", "bottom"] as const;
type TooltipSide = (typeof TOOLTIP_SIDES)[number];

/**
 * Chooses the side of `anchor` the tooltip opens on: the first of top, left,
 * right, bottom that stays on the map and hides the fewest other markers.
 */
function placeTooltip(
  anchor: Point,
  others: Point[],
  tooltipWidth: number,
  mapWidth: number,
  mapHeight: number,
  topOverflow: number,
) {
  // top and bottom tooltips slide sideways to stay on the map
  const centerX =
    mapWidth < tooltipWidth
      ? mapWidth / 2
      : Math.min(
          Math.max(anchor.x, tooltipWidth / 2),
          mapWidth - tooltipWidth / 2,
        );

  const corners: Record<TooltipSide, Point> = {
    top: {
      x: centerX - tooltipWidth / 2,
      y: anchor.y - TOOLTIP_GAP - TOOLTIP_HEIGHT,
    },
    left: {
      x: anchor.x - TOOLTIP_GAP - tooltipWidth,
      y: anchor.y - TOOLTIP_HEIGHT / 2,
    },
    right: { x: anchor.x + TOOLTIP_GAP, y: anchor.y - TOOLTIP_HEIGHT / 2 },
    bottom: { x: centerX - tooltipWidth / 2, y: anchor.y + TOOLTIP_GAP },
  };

  let side: TooltipSide = "top";
  let lowestCost = Infinity;

  for (const candidate of TOOLTIP_SIDES) {
    const { x, y } = corners[candidate];
    const offMap =
      x < 0 ||
      x + tooltipWidth > mapWidth ||
      y < -topOverflow ||
      y + TOOLTIP_HEIGHT > mapHeight;
    const hidden = others.filter(
      (other) =>
        other.x > x - MARKER_RADIUS &&
        other.x < x + tooltipWidth + MARKER_RADIUS &&
        other.y > y - MARKER_RADIUS &&
        other.y < y + TOOLTIP_HEIGHT + MARKER_RADIUS,
    ).length;

    const cost = hidden + (offMap ? 100 : 0);
    if (cost < lowestCost) {
      side = candidate;
      lowestCost = cost;
    }
  }

  return { side, centerX };
}

/**
 * Nudges markers that would overlap (cities a few pixels apart at world scale)
 * until each pair is at least `minGap` apart.
 */
function spreadPoints(points: Point[], minGap: number): Point[] {
  const spread = points.map((point) => ({ ...point }));

  for (let pass = 0; pass < 20; pass++) {
    let moved = false;

    for (let i = 0; i < spread.length; i++) {
      for (let j = i + 1; j < spread.length; j++) {
        let dx = spread[j].x - spread[i].x;
        let dy = spread[j].y - spread[i].y;
        let distance = Math.hypot(dx, dy);
        if (distance >= minGap) continue;

        // same spot: split them vertically
        if (distance < 0.01) {
          dx = 0;
          dy = 1;
          distance = 1;
        }

        const push = (minGap - distance) / 2;
        spread[i].x -= (dx / distance) * push;
        spread[i].y -= (dy / distance) * push;
        spread[j].x += (dx / distance) * push;
        spread[j].y += (dy / distance) * push;
        moved = true;
      }
    }

    if (!moved) break;
  }

  return spread;
}

/** Index of the marker nearest to `point` and within `HIT_RADIUS`, or -1. */
function nearestMarker(markers: Point[], point: Point): number {
  let nearest = -1;
  let shortest = HIT_RADIUS;

  markers.forEach((marker, index) => {
    const distance = Math.hypot(marker.x - point.x, marker.y - point.y);
    if (distance <= shortest) {
      nearest = index;
      shortest = distance;
    }
  });

  return nearest;
}

/**
 * World map with one marker per conference. Hovering, focusing or tapping a
 * marker makes it the active one (`onActiveChange`), which shows its details.
 */
export function ConferenceMap({
  conferences,
  active,
  onActiveChange,
  tooltipTopOverflow = TOOLTIP_TOP_OVERFLOW,
}: {
  conferences: Conference[];
  /** `name` of the highlighted conference, if any. */
  active: string | null;
  onActiveChange: (name: string | null) => void;
  /** How far the tooltip may rise above the map (px), over what is there. */
  tooltipTopOverflow?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  // conference under the mouse, so moving over the map reports changes only
  const hoveredRef = useRef<string | null>(null);

  // markers keep a fixed pixel size, so their layout follows the rendered width
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const compact = width < COMPACT_WIDTH;

  const markers = useMemo(() => {
    const scale = width / WORLD_MAP_WIDTH;
    const points = conferences.map((conference) => {
      const { x, y } = projectToMap(conference.lon, conference.lat);
      return { x: x * scale, y: y * scale };
    });
    return spreadPoints(
      points,
      compact ? MIN_MARKER_GAP_COMPACT : MIN_MARKER_GAP,
    );
  }, [conferences, width, compact]);

  const activeIndex = conferences.findIndex(
    (conference) => conference.name === active,
  );

  // The pointer picks the nearest marker, so two cities a few pixels apart
  // (Newcastle and Birmingham on a small map) can each be reached.
  const conferenceAt = (event: { clientX: number; clientY: number }) => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return null;

    const index = nearestMarker(markers, {
      x: event.clientX - box.left,
      y: event.clientY - box.top,
    });
    return index >= 0 ? conferences[index].name : null;
  };

  const setHovered = (name: string | null) => {
    if (name === hoveredRef.current) return;
    hoveredRef.current = name;
    onActiveChange(name);
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="World map of conferences"
      className={cn(
        "relative w-full",
        activeIndex >= 0 && "cursor-pointer",
      )}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") setHovered(conferenceAt(event));
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setHovered(null);
      }}
      // a tap or click on a marker selects it, anywhere else clears it
      onClick={(event) => onActiveChange(conferenceAt(event))}
    >
      <svg
        viewBox={`0 0 ${WORLD_MAP_WIDTH} ${WORLD_MAP_HEIGHT}`}
        className="block w-full h-auto"
        aria-hidden="true"
      >
        <path
          d={WORLD_LAND_PATH}
          fillRule="evenodd"
          className="fill-slate-200 dark:fill-slate-800"
        />
      </svg>

      {width > 0 &&
        conferences.map((conference, index) => {
          const isActive = index === activeIndex;
          const dates = formatDateRange(conference.start, conference.end);

          return (
            // Reached with the keyboard and assistive technology; the pointer
            // goes through to the map, which picks the nearest marker.
            <button
              key={conference.name}
              type="button"
              aria-label={`${conference.name}: ${conferencePlace(conference)}, ${dates}${
                conference.note ? ` (${conference.note})` : ""
              }`}
              className={cn(
                "absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full pointer-events-none outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                isActive && "z-10",
              )}
              style={{ left: markers[index].x, top: markers[index].y }}
              onFocus={() => onActiveChange(conference.name)}
              onBlur={() => onActiveChange(null)}
              onClick={(event) => {
                event.stopPropagation();
                onActiveChange(conference.name);
              }}
            >
              <span
                className={cn(
                  "block rounded-full ring-background transition-transform",
                  compact ? "size-2 ring-[1.5px]" : "size-2.5 ring-2",
                  CONFERENCE_DOT_CLASS,
                  isActive && "scale-150",
                )}
              />
            </button>
          );
        })}

      {width > 0 && activeIndex >= 0 && (
        <MapTooltip
          conference={conferences[activeIndex]}
          anchor={markers[activeIndex]}
          others={markers.filter((_, index) => index !== activeIndex)}
          mapWidth={width}
          topOverflow={tooltipTopOverflow}
        />
      )}
    </div>
  );
}

/** Details of the active conference, placed next to its marker. */
function MapTooltip({
  conference,
  anchor,
  others,
  mapWidth,
  topOverflow,
}: {
  conference: Conference;
  anchor: Point;
  others: Point[];
  mapWidth: number;
  topOverflow: number;
}) {
  const lines = [
    conference.name,
    conferencePlace(conference),
    formatDateRange(conference.start, conference.end) +
      (conference.note ? ` · ${conference.note}` : ""),
  ];

  // estimated from the longest line; only steers which side the tooltip takes
  const tooltipWidth = Math.min(
    TOOLTIP_MAX_WIDTH,
    Math.max(...lines.map((line) => line.length)) * TOOLTIP_CHAR_WIDTH +
      TOOLTIP_PADDING_X,
  );
  const mapHeight = (mapWidth * WORLD_MAP_HEIGHT) / WORLD_MAP_WIDTH;
  const { side, centerX } = placeTooltip(
    anchor,
    others,
    tooltipWidth,
    mapWidth,
    mapHeight,
    topOverflow,
  );

  const position = {
    top: {
      left: centerX,
      top: anchor.y - TOOLTIP_GAP,
      transform: "translate(-50%, -100%)",
    },
    bottom: {
      left: centerX,
      top: anchor.y + TOOLTIP_GAP,
      transform: "translate(-50%, 0)",
    },
    left: {
      left: anchor.x - TOOLTIP_GAP,
      top: anchor.y,
      transform: "translate(-100%, -50%)",
    },
    right: {
      left: anchor.x + TOOLTIP_GAP,
      top: anchor.y,
      transform: "translate(0, -50%)",
    },
  }[side];

  return (
    // the same details are in the marker's label and in the list under the map
    <div
      aria-hidden="true"
      className="absolute z-20 w-max pointer-events-none rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-sm"
      style={{ ...position, maxWidth: TOOLTIP_MAX_WIDTH }}
    >
      {lines.map((line, index) => (
        <div
          key={index}
          className={index === 0 ? "font-semibold" : "opacity-80"}
        >
          {line}
        </div>
      ))}
    </div>
  );
}
