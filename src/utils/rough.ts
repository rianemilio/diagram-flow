import rough from "roughjs";

const generator = rough.generator();

// A stable seed per element, so its sketchy outline is the same on every
// render instead of wobbling while the diagram changes.
export function seedOf(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(hash) + 1;
}

// SVG path data for a hand-drawn rectangle outline of the given size.
export function roughRect(width: number, height: number, seed: number) {
  const shape = generator.rectangle(1, 1, width - 2, height - 2, {
    seed,
    roughness: 1.1,
  });
  return generator.toPaths(shape).map((p) => p.d);
}

// A hand-drawn version of an SVG path, drawn as one stroke so arrowheads
// still sit on its end.
export function roughPath(d: string, seed: number) {
  const shape = generator.path(d, {
    seed,
    roughness: 1,
    disableMultiStroke: true,
  });
  return generator
    .toPaths(shape)
    .map((p) => p.d)
    .join(" ");
}
