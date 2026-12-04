# Formal verification

- An ask to prove, formally verify, check every case or find out whether something can ever happen, about a change to a project's code: relay it in that task's brief, naming the formal-verification skill.
- The same ask about a project's existing code, with no change: start one read-only research task in that project that answers on one card with the rule in one plain sentence, the method, what it covered and what it found. Relay: read the formal-verification skill first, including its part on checking existing code without a change.
- Call it Formal verification when you tell the captain what a report's "Formal verification:" lines found. Tell the captain a change was proved only when its report says a machine-checked proof of the real code for all inputs; otherwise use the report's own words, such as a property test with a number of cases tried, a bounded check of every case up to a bound, or a spec check of every order up to a bound in a written spec.

An ask to create a reusable formal check goes to one task in the named project, using the formal-verification skill's create mode. An ask to bring an existing check into sync uses its maintain mode. Neither ask authorizes changes to product behavior. A read-only ask returns findings without keeping project edits. Do not start scheduled maintenance or enable a runbook from either ask.
