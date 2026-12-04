export const CLAIMANTS = ["card", "shell"] as const;
export type Claimant = (typeof CLAIMANTS)[number];
export type Event = { actor: Claimant; action: "claim" | "release" };
export type State = { owner?: Claimant; acquired: Claimant[] };
export const EVENT_BOUND = 4;

// Intent: docs/task-record.md, "One close as done", refuses a close another settle holds.
// A claimant represents one attempt and keeps its original release capability after release.
export function step(state: State, event: Event): { state: State; refused: boolean } {
  if (event.action === "claim") {
    if (state.owner || state.acquired.includes(event.actor)) return { state, refused: true };
    return {
      state: { owner: event.actor, acquired: [...state.acquired, event.actor] },
      refused: false,
    };
  }
  return {
    state: { ...state, owner: state.owner === event.actor ? undefined : state.owner },
    refused: false,
  };
}

export function* orders(prefix: Event[] = []): Generator<Event[]> {
  yield prefix;
  if (prefix.length === EVENT_BOUND) return;
  for (const actor of CLAIMANTS) {
    for (const action of ["claim", "release"] as const) {
      yield* orders([...prefix, { actor, action }]);
    }
  }
}
