import type { PublicationKind } from "@/types/publications";

export const PUBLICATION_KIND_LABELS: Record<PublicationKind, string> = {
  journal: "Journal",
  conference: "Conference",
  preprint: "Preprint",
  thesis: "Thesis",
};
