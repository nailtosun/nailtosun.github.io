/** One entry of `conferences` in config/profile.yaml. */
export interface Conference {
  name: string;
  city: string;
  country: string;
  /** "YYYY-MM-DD" */
  start: string;
  /** "YYYY-MM-DD" */
  end: string;
  lat: number;
  lon: number;
  note: string | null;
}

/** Fill of a conference marker, shared by the map and the list under it. */
export const CONFERENCE_DOT_CLASS = "bg-[#257de0] dark:bg-[#338ced]";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month: MONTHS[month - 1], day };
}

/**
 * "2024-09-01" and "2024-09-04" → "1–4 Sep 2024", or "1–4 Sep" without the
 * year (a range that crosses New Year always keeps both years).
 */
export function formatDateRange(
  start: string,
  end: string,
  withYear = true,
): string {
  const from = parseDate(start);
  const to = parseDate(end);

  if (from.year !== to.year) {
    return `${from.day} ${from.month} ${from.year} – ${to.day} ${to.month} ${to.year}`;
  }

  const last = `${to.day} ${to.month}${withYear ? ` ${to.year}` : ""}`;
  if (start === end) return last;
  if (from.month !== to.month) return `${from.day} ${from.month} – ${last}`;
  return `${from.day}–${last}`;
}

/** "Torino, Italy" */
export function conferencePlace(conference: Conference): string {
  return `${conference.city}, ${conference.country}`;
}
