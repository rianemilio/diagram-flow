import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { roughRect, seedOf } from "../../utils/rough";

// A hand-drawn outline over its parent, which must be positioned and
// draw no border of its own.
export function RoughBox({ id, color }: { id: string; color: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const observer = new ResizeObserver(([entry]) => {
      const [box] = entry.borderBoxSize;
      setSize({ width: box.inlineSize, height: box.blockSize });
    });
    observer.observe(parent, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  const paths = useMemo(
    () =>
      size.width > 0 ? roughRect(size.width, size.height, seedOf(id)) : [],
    [size, id],
  );

  return (
    <svg
      ref={ref}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      // Set as a color, not a stroke attribute: image export copies computed
      // styles, and only these resolve the theme's CSS variables.
      style={{ color }}
    >
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
