import { iconRegistry } from "../../utils/iconRegistry";
import { iconFromCode } from "../../utils/genericIcons";

const ICON_PROP = /\bicon:\s*"?([^,\]"]+)/g;

const isKnown = (slug: string) =>
  slug in iconRegistry || iconFromCode(slug) !== slug;

// A mistyped icon still parses, so point it out instead of silently
// drawing a plain box.
export function unknownIcons(source: string) {
  return source.split("\n").flatMap((text, index) =>
    [...text.matchAll(ICON_PROP)]
      .map((match) => match[1].trim())
      .filter((slug) => !isKnown(slug))
      .map((slug) => ({ line: index + 1, message: `Unknown icon "${slug}"` })),
  );
}
