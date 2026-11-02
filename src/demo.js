// Lets the 示範病例 tab load fictional values into the calculator tabs. Memory only; nothing is stored.
import { useEffect } from 'react';

const listeners = new Set();
const dirty = {};

export const sendDemo = (tool, values, label) => listeners.forEach(fn => fn(tool, values, label));

// True when a tool holds values someone typed, so a case must not overwrite them on the first click.
export const isDirty = tool => !!dirty[tool];

export function useDemo(tool, apply, hasOwnInput) {
  useEffect(() => {
    const fn = (t, values, label) => { if (t === tool) apply(values, label); };
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, [tool]);
  useEffect(() => { dirty[tool] = hasOwnInput; }, [tool, hasOwnInput]);
}
