---
name: formal-verification
description: Check a rule against real project code, create a reusable project check, maintain its correspondence after code changes, or explain checked event orders. Read before such work; then open only the relevant method and mode files.
---

# Formal verification

A check only shows that the code matches the rule you wrote.
The rule is the part nobody else checks, so it comes from the user's words and the project's documents, and the merge card shows it for the user to read.

## Choose the work

Use an existing project check for affected rules before creating another. Read create.md when asked to create a reusable check, or when retaining one is justified by expected reuse. Read maintain.md when covered code, a guarded state's writers, the tool or the recipe changes, or when asked to inspect synchronization. Read statecharts.md to explain checked orders of events. Ordinary changes maintain affected checks only; a full inventory needs an explicit ask. One-off checks keep the existing evidence-only default.

## Is there a rule

A rule here is one sentence that must be true for every input or every order of events, where a few examples cannot show it.
Six kinds, each with an example and a change that has none:

| Kind | A rule | No rule |
| --- | --- | --- |
| Who may do what | Only the owner of a document can delete it, whatever path the request takes. | A new delete button on the owner's own page. |
| Order of events | An order is never shipped before it is paid, across retries and restarts. | Renaming the order status labels. |
| What two sides may assume | Every message the server sends has a version the client can read. | A new log line on the server. |
| Reading back what was written | Loading a saved file gives back exactly what was saved. | A new color in the file's preview. |
| Amounts that add up | The parts of a split bill always sum to the total, to the cent. | Showing the total in bold. |
| One consistent order or merge | Sorting is the same whatever order the items arrive in, and merging two edits in either order gives one result. | A new column in a sorted table. |

Screens, wording, layout, glue between services, timing of real windows and devices, and speed usually have no such rule, but judge the sentence, not where the code sits: a retry in glue between services that must never charge twice is a rule.
A change with no such rule reports no rule in one line.

## Write it plainly first

Write each rule as one sentence a user of the project would agree with, before you look at how the code does it.
Name its inputs or actors and the cases it covers, such as every amount from zero up, or any order of two clicks and a restart.
Where the user's words and the documents do not settle the rule, ask the user; never settle it by reading the code.
A rule the code already breaks is a defect to fix in this change or a question for the user, never a rule to weaken.

## Pick the method

Use the first method in this order that applies to the rule and reaches the project's real code in its own language:

1. **A proof**, where a maintained prover reads the project's own language and its real code. Read `proofs.md`. Never prove a copy of the code written in another language: it proves nothing about what ships.
2. **A spec check**, where the rule is about orders of events across several actors, retries or a restart, and the hard cases are orders rather than values. Read `models.md`. A spec check never stands alone: each failing order it finds becomes a test of the real code.
3. **A bounded check**, where the rule's cases are few enough to run every one on the real code, such as every list up to 6 items or every pair of states. Write it in the project's own test runner as a loop over every case, with the expected answer worked out as `property-tests.md` says, and name the bound.
4. **A property test** in the project's own test runner, the fallback when no method above applies. Read `property-tests.md`.

A proof that does not finish within the task falls back to the next method that applies, and the report says so.
The report names the method each rule got and, for a property test, why no earlier method applied.

A fixed number, such as a limit or a threshold, is pinned by an example test; a property can still check the rule on both sides of it.

## The break check

Before you report, break the rule in the real code on purpose - flip a comparison, drop a check, reorder two steps - run your check, see it fail, and restore the code.
A read-only task breaks it only in a throwaway copy, as "Checking existing code without a change" says.
A check that does not fail is too weak: widen its inputs or bound until it fails, or cut its claim to what it shows.
Record each break and the failure it caused in your report.

## Checking existing code without a change

A read-only task, such as a question about whether something can ever happen in existing code, changes nothing in the project.
Write and run its checks from your task's temporary folder against the project's code as it is, and break the rule only in a throwaway copy there, or say the break check is untested.
Answer with the rule, the method, what it covered, what it found and what it leaves unchecked, in the same words as a merge card.

## Tools

By default, install model checkers and provers only into the task's temporary folder. A reusable project check retains source, configuration and a pinned setup recipe, not that installation. Add a checker or prover to the project's development checks only when the project's own instructions or the captain's explicit approval authorize that retained dependency and its check placement. Never add it to production dependencies or install it globally. Name acquisition, runtime version, integrity verification, license, resource needs and cleanup. If installation or execution needs consent, ask through the existing host rules; a recipe grants none.

A change may also add a property-test library as a test-only package, and the merge card names it. Reuse an existing project library first. Where the project's own instructions refuse new packages, add none; use a seeded loop over generated inputs for a property test instead. A refusal of checker or prover dependencies leaves disposable execution only where permitted, or a reported blocker; it does not authorize silently changing methods. An explicit approval changes a project refusal only when it specifically covers that exception.

## The words for the card

On the merge card and in the report, for each rule: the rule in one plain sentence, the method, what it covered, what it found and each point it leaves unchecked.
Name the method by its label and say what it covered in the words that match it, and no stronger:

- Property test (method property): N cases tried, with the seed and what each case varied;
- Bounded check (method bounded): every case up to a named bound, such as 6 items, run on the real code;
- Spec check (method spec): every order of events up to a named bound, such as three actors and two restarts, in a written spec of the design, as `models.md` builds one; never call it a model in words a person reads, since the app's people read model as an AI model;
- Proof (method proof): proved for every input, only for a complete machine-checked proof of the real code; a proof run with a bound is a bounded check.

Never write proved, verified or guaranteed for a sampled, bounded or spec check, and give no score, share or confidence level.
On a change's merge card, give the change story's section formal-verification each rule as its data: the method with its cases, seed and eachCase or its bound; breaks, each bug you added on purpose that made the check fail, as a short phrase; unknown, each point the check did not reach, one line each; and where they apply, conditions when the rule says all of several hold, fixed for each bug the check found in your change and you fixed, and test for the committed check's path.
The runbook's own templates draw each rule as a row under the label Formal verification, led by its method's label and what it covered, and write the found and covered words from the method.
A section saved in the earlier shape, with breakCheck and unchecked sentences, still draws; give the shape above.
A change with no rule gives the section formal-verification-none instead, its reason one line on why.
In the report, open each line about it with "Formal verification:".
