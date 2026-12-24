import type { DocumentContent } from "./types";
import { productGuideAr } from "./product-guide-ar";
import { qualityGuide } from "./quality-guide";
import { buildCatalogue } from "./refine-catalogue";

export const documentContents: Record<string, DocumentContent> = {
  "quality-guide": qualityGuide,
  "product-guide": productGuideAr,
  catalogue: buildCatalogue(),
};

export function contentForSlug(slug: string) {
  return documentContents[slug];
}