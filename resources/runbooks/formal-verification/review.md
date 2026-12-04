# Formal verification

Read each rule the change states against the user's words and the project's documents, never against the code.
Each of these is a finding:
- a rule that restates what the code does instead of what the user asked;
- a check whose expected answer comes from the code under test;
- a check with no recorded failure against code that breaks its rule;
- a spec check with no test tying it to the real code;
- a check of a written spec declared as method bounded, which says the real code ran;
- a later method in the skill's order used where an earlier one applied, with no reason in the report, such as a property test for an order of events with no spec check;
- a claim word stronger than its method, such as proved for a sampled, bounded or spec check;
- a change that makes or changes a rule that must hold in every case and states none;
- a reusable recipe without named code, intent source, assumptions, bounds, a pinned tool and a rerun command;
- a passing check relied on after covered code or guarded-state writers changed without a correspondence review;
- a sync record advanced while blocked, or a matched failing check described as passing;
- a rule weakened from implementation changes or a commit message without authorized intent;
- a persistent recipe pointing into task-temporary or expiring evidence storage;
- a retained checker dependency or project check added without the project's permission;
- a checked statechart without executed coverage, a real-code replay, or explicit partial and unchecked limits.

A rule the user's words leave unsettled is a question for the user, not a finding to fix by choosing.
The project's own rule on tests wins over this section.
