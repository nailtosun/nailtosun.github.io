import { useState } from "react";
import { LuFileText } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import { publications } from "@/data/publications";
import type { Publication } from "@/types/publications";

/** Number of publications shown before the "Show more" toggle. */
const INITIAL_COUNT = 3;

/**
 * Looks up a project's publication titles in the publications data, keeping
 * the Publications page order (newest first).
 */
function resolvePublications(titles: string[]): Publication[] {
  const wanted = new Set(titles);
  const found = publications.items.filter((pub) => wanted.has(pub.title));

  if (import.meta.env.DEV && found.length !== wanted.size) {
    const known = new Set(found.map((pub) => pub.title));
    console.warn(
      "Project publications not found in config/publications.yaml:",
      titles.filter((title) => !known.has(title)),
    );
  }

  return found;
}

/**
 * Compact venue, e.g. "IEEE Transactions on Plasma Science, 2025": drops
 * volume/page details, extra identifiers after " · ", and a conference
 * location after its abbreviation.
 */
function shortVenue(pub: Publication): string {
  let venue = pub.venue.split(" · ")[0].replace(/,\s*(vol|no|pp)\..*$/, "");
  const abbreviationEnd = venue.indexOf("),");
  if (abbreviationEnd !== -1) venue = venue.slice(0, abbreviationEnd + 1);
  venue = venue.trim();
  return venue.includes(String(pub.year)) ? venue : `${venue}, ${pub.year}`;
}

/** List of a project's publications, collapsed to the newest few. */
export function ProjectPublications({ titles }: { titles: string[] }) {
  const [showAll, setShowAll] = useState(false);

  const items = resolvePublications(titles);
  if (items.length === 0) return null;

  const visible = showAll ? items : items.slice(0, INITIAL_COUNT);
  const hiddenCount = items.length - INITIAL_COUNT;

  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <div className="text-sm font-medium">Publications ({items.length})</div>

      <ul className="flex flex-col gap-1.5">
        {visible.map((pub) => (
          <li key={pub.title} className="flex gap-2 text-sm">
            <LuFileText className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              {pub.link ? (
                <a
                  href={pub.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  {pub.title}
                </a>
              ) : (
                pub.title
              )}
              <span className="text-muted-foreground">
                {" "}
                · {shortVenue(pub)}
                {pub.note ? ` (${pub.note})` : ""}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {hiddenCount > 0 && (
        <Button
          variant="link"
          size="sm"
          onClick={() => setShowAll((value) => !value)}
          aria-expanded={showAll}
          className="self-start h-auto p-0 text-muted-foreground cursor-pointer"
        >
          {showAll ? "Show fewer" : `Show ${hiddenCount} more`}
        </Button>
      )}
    </div>
  );
}
