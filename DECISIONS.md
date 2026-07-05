- I chose thunks over RTK Query because the exercise needs explicit control over pagination, cache hydration, and live websocket events while staying simple for a small app. The tradeoff is a little more manual wiring, but it keeps the data flow easy to reason about.
- The normalizer converts messy values into a stable domain model, with fallback values for unknown types or statuses so the UI stays consistent instead of crashing or dropping data silently.
- The real-time merge strategy updates existing entities in place and only materializes placeholders for new ids until the full task payload arrives, which keeps the feed responsive without breaking selection state.
- Streamed markdown is rendered with React Markdown and sanitized via rehype-sanitize before it reaches the DOM, so untrusted content is cleaned at the boundary where it is displayed.
- The app caches the latest task list in IndexedDB, shows the cached view immediately, and revalidates from the mock server so the UI stays fast while avoiding stale-data bugs from serving old results forever.
- I handled messy edge data by coercing timestamps, filling missing fields, and tolerating partial payloads; I deliberately did not try to invent perfect semantics for malformed data beyond safe fallbacks.
- I used AI for boilerplate and test ideas, but I verified every behavior by checking the relevant components, tests, and data flow rather than trusting the generated code blindly.

Bug notes for the appendix component:
- The timer bug came from updating state from a stale closure; the fix uses the functional form of setState so each tick advances from the latest value.
- The fetch bug came from requesting data even when nothing was selected; the fix returns early when selectedId is empty, so the component does not make useless requests.
- The list bug came from mutating state directly and appending fetched items into the existing array; the fix replaces an existing task when needed and otherwise adds a new one without mutating the previous array in place.
- The sort bug came from sorting the live array in place; the fix sorts a copied array so state updates stay predictable and do not mutate the original list unexpectedly.
- The rendering bug came from using the array index as the React key; the fix uses the task id, which makes list updates stable and avoids wrong item reuse during re-rendering.

Simple before/after example for the timer issue:
```tsx
// before
useEffect(() => {
  const id = setInterval(() => {
    setTick(tick + 1);
  }, 1000);
}, []);

// after
useEffect(() => {
  const id = window.setInterval(() => {
    setTick((value) => value + 1);
  }, 1000);

  return () => window.clearInterval(id);
}, []);
```
