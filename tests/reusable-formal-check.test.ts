import { describe, expect, it } from "vitest";
import type { SettleLease } from "../src/core/orchestrator/settleLocks";
import {
  type Claimant,
  EVENT_BOUND,
  orders,
  type State,
  step,
} from "./fixtures/formal-verification/settle-lease-spec";
import { settleWorld, TASK } from "./helpers/settleHarness";

// Intent: the approved reusable Formal verification proposal requires an executable recipe
// over real code, successful reachability and counterexample replay, not a detached spec.
// The guarded promise is docs/task-record.md's refusal when another settle holds the close.
describe("reusable settle-lease correspondence", () => {
  it("replays the written specification's event orders against the actual lease owner", () => {
    const world = settleWorld();
    let sawContention = false;
    let sawHandoff = false;
    let sawStaleRelease = false;
    try {
      for (const order of orders()) {
        const { locks } = world.restartSettles();
        const leases = new Map<Claimant, SettleLease>();
        let state: State = { acquired: [] };
        for (const event of order) {
          // One claimant is one attempt, not a new attempt reusing an old release capability.
          if (event.action === "claim" && leases.has(event.actor)) break;
          const expected = step(state, event);
          const context = JSON.stringify({ order, event, state });
          if (event.action === "claim") {
            if (expected.refused) {
              expect(() => locks.claim(TASK, event.actor), context).toThrow(
                "already being settled",
              );
              sawContention = true;
            } else {
              leases.set(event.actor, locks.claim(TASK, event.actor));
              if (state.acquired.length) sawHandoff = true;
            }
          } else {
            const lease = leases.get(event.actor);
            if (lease && state.owner && state.owner !== event.actor) sawStaleRelease = true;
            lease?.release();
          }
          expect(locks.holder(TASK), context).toBe(expected.state.owner);
          state = expected.state;
        }
        for (const lease of leases.values()) lease.release();
        expect(locks.holder(TASK)).toBeUndefined();
      }
      expect({ sawContention, sawHandoff, sawStaleRelease }).toEqual({
        sawContention: true,
        sawHandoff: true,
        sawStaleRelease: true,
      });
    } finally {
      world.db.close();
    }
  });

  it("explores a complete finite specification with a reachable successful handoff", () => {
    let reachedHandoff = false;
    for (const order of orders()) {
      expect(order.length).toBeLessThanOrEqual(EVENT_BOUND);
      let state: State = { acquired: [] };
      for (const event of order) {
        const previous = state;
        const next = step(state, event);
        if (event.action === "claim" && previous.owner) {
          expect(next.refused).toBe(true);
          expect(next.state.owner).toBe(previous.owner);
        }
        if (event.action === "release" && event.actor !== previous.owner)
          expect(next.state.owner).toBe(previous.owner);
        state = next.state;
        if (state.owner === "shell" && state.acquired.includes("card")) reachedHandoff = true;
      }
    }
    expect(reachedHandoff).toBe(true);
  });
});
