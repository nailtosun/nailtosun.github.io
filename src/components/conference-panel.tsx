import { useState } from "react";

import { ConferenceMap } from "@/components/conference-map";
import { cn } from "@/lib/utils";
import {
  CONFERENCE_DOT_CLASS,
  conferencePlace,
  formatDateRange,
  type Conference,
} from "@/lib/conferences";

import { conferences as conferenceData } from "@/data/conferences";

const conferences: Conference[] = conferenceData;

/** The map's tooltip may cover the label over the map, and no further (px). */
const TOOLTIP_TOP_OVERFLOW = 48;

/** Compact world map of the conferences with the list of them under it. */
export function ConferencePanel({ className }: { className?: string }) {
  // `name` of the conference highlighted on the map and in the list
  const [active, setActive] = useState<string | null>(null);

  if (conferences.length === 0) return null;

  return (
    <div className={cn("@container", className)}>
      <div className="text-sm font-medium text-muted-foreground mb-2">
        Conferences
      </div>

      <ConferenceMap
        conferences={conferences}
        active={active}
        onActiveChange={setActive}
        tooltipTopOverflow={TOOLTIP_TOP_OVERFLOW}
      />

      {/* one line per conference; in a narrow panel the place gets its own line */}
      <ul className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 mt-2 text-xs @[22rem]:grid-cols-[auto_minmax(0,1fr)_auto]">
        {conferences.map((conference) => {
          // the year is left out of the dates when the name already has it
          const year = conference.start.slice(0, 4);

          return (
            <li
              key={conference.name}
              className={cn(
                "col-span-full grid grid-cols-subgrid items-baseline py-1 px-1.5 rounded-sm @[22rem]:py-0.5",
                active === conference.name && "bg-muted/80",
              )}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setActive(conference.name);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") setActive(null);
              }}
            >
              <span className="col-start-1 row-start-1 flex flex-row items-center gap-1.5 font-medium whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    CONFERENCE_DOT_CLASS,
                  )}
                />
                {conference.name}
              </span>
              {/* pl-3: in line with the name, past its dot */}
              <span className="col-start-1 col-end-3 row-start-2 pl-3 truncate text-muted-foreground @[22rem]:col-start-2 @[22rem]:row-start-1 @[22rem]:pl-0">
                {conferencePlace(conference)}
                {conference.note && ` · ${conference.note}`}
              </span>
              <span className="col-start-2 row-start-1 text-right whitespace-nowrap text-muted-foreground @[22rem]:col-start-3">
                {formatDateRange(
                  conference.start,
                  conference.end,
                  !conference.name.includes(year),
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
