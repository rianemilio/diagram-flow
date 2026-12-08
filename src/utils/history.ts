export type History<T> = { past: T[]; future: T[] };

const MAX_STEPS = 100;

export const emptyHistory = <T>(): History<T> => ({ past: [], future: [] });

// Recording a new step discards anything that was undone.
export function record<T>(history: History<T>, current: T): History<T> {
  return { past: [...history.past, current].slice(-MAX_STEPS), future: [] };
}

export function undo<T>(history: History<T>, current: T) {
  const previous = history.past.at(-1);
  if (previous === undefined) return null;
  return {
    state: previous,
    history: {
      past: history.past.slice(0, -1),
      future: [current, ...history.future],
    },
  };
}

export function redo<T>(history: History<T>, current: T) {
  const [next, ...rest] = history.future;
  if (next === undefined) return null;
  return {
    state: next,
    history: { past: [...history.past, current], future: rest },
  };
}
