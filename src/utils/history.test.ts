import { describe, expect, it } from "vitest";
import { emptyHistory, record, redo, undo } from "./history";

describe("history", () => {
  it("cannot undo or redo when empty", () => {
    expect(undo(emptyHistory<string>(), "a")).toBeNull();
    expect(redo(emptyHistory<string>(), "a")).toBeNull();
  });

  it("undoes back to the recorded state and redoes forward", () => {
    const h = record(emptyHistory<string>(), "a");
    const undone = undo(h, "b")!;
    expect(undone.state).toBe("a");

    const redone = redo(undone.history, "a")!;
    expect(redone.state).toBe("b");
    expect(redone.history.past).toEqual(["a"]);
  });

  it("walks back through several steps in order", () => {
    let h = record(emptyHistory<string>(), "a");
    h = record(h, "b");
    const first = undo(h, "c")!;
    const second = undo(first.history, first.state)!;
    expect([first.state, second.state]).toEqual(["b", "a"]);
    expect(second.history.future).toEqual(["b", "c"]);
  });

  it("drops the redo stack when a new step is recorded", () => {
    const undone = undo(record(emptyHistory<string>(), "a"), "b")!;
    expect(record(undone.history, "a").future).toEqual([]);
  });

  it("keeps at most 100 steps", () => {
    let h = emptyHistory<number>();
    for (let i = 0; i < 150; i++) h = record(h, i);
    expect(h.past).toHaveLength(100);
    expect(h.past[0]).toBe(50);
  });
});
