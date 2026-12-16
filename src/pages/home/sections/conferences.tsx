import { useState } from "react";
import { FaEarthEurope } from "react-icons/fa6";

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

export default function ConferencesSection() {
  // `name` of the conference highlighted on the map and in the list
  const [active, setActive] = useState<string | null>(null);

  if (conferences.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-row justify-center items-center gap-2 text-plus font-semibold">
        <FaEarthEurope />
        Conferences
      </div>

      <ConferenceMap
        conferences={conferences}
        active={active}
        onActiveChange={setActive}
      />

      <ul className="grid grid-cols-2 md:grid-cols-4 gap-1">
        {conferences.map((conference) => (
          <li
            key={conference.name}
            className={cn(
              "flex flex-row gap-2 py-2 px-3 rounded-sm",
              active === conference.name && "bg-muted/80",
            )}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setActive(conference.name);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") setActive(null);
            }}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 mt-1.5 shrink-0 rounded-full",
                CONFERENCE_DOT_CLASS,
              )}
            />
            <div className="min-w-0 text-sm">
              <div className="font-semibold">{conference.name}</div>
              <div className="text-muted-foreground">
                {conferencePlace(conference)}
              </div>
              <div className="text-muted-foreground">
                {formatDateRange(conference.start, conference.end)}
                {conference.note && ` · ${conference.note}`}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
