import { describe, expect, it } from "vitest";
import { comboFromEvent } from "./useKeyboardShortcuts";

const key = (
  k: string,
  mods: Partial<Record<"ctrl" | "meta" | "shift", boolean>> = {},
) => ({
  key: k,
  ctrlKey: !!mods.ctrl,
  metaKey: !!mods.meta,
  shiftKey: !!mods.shift,
});

describe("comboFromEvent", () => {
  it("treats Ctrl and Cmd the same", () => {
    expect(comboFromEvent(key("z", { ctrl: true }))).toBe("mod+z");
    expect(comboFromEvent(key("z", { meta: true }))).toBe("mod+z");
  });

  it("lowercases the key when Shift is held", () => {
    expect(comboFromEvent(key("Z", { ctrl: true, shift: true }))).toBe(
      "mod+shift+z",
    );
  });

  it("returns the bare key without modifiers", () => {
    expect(comboFromEvent(key("Delete"))).toBe("delete");
  });
});
