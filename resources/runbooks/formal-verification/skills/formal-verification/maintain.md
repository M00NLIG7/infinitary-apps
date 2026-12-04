# Maintain a reusable check

Read the affected recipe, its rule and intent source, coverage, assumptions, bounds, tool pin and last matching commit. Run the unchanged check once and retain its result. Do not treat that pass as current correspondence.

Compare all covered code from the recorded commit to the actual version being checked, including the working diff. Follow renames, splits, moves and newly introduced writers of guarded state. Inspect actual changes; commit messages are leads, not proof of intent or completeness. If the recorded commit is absent or history is unavailable, rebuild correspondence from the complete current covered code before recording a new baseline, or report blocked. Never silently substitute the last recipe edit as a trusted sync commit.

Classify each relevant change: no semantic effect; description drift; an authorized change of promise; or a possible real-code defect. Change a rule only when the user's words or authoritative project documents establish the new intent. Record old wording, new wording and that authority. A changed implementation, test expectation or commit message alone does not authorize weakening the rule.

Update the description and harness from the code's actual steps, before using a passing result to judge them. Keep the authorized rule. Keep the bounds unless the actual domain changed; report every changed bound and newly excluded case. A smaller bound cannot resolve a failure outside it.

Rerun. For every failing specification order, replay the actions against real code. If the sequence cannot happen, repair the correspondence and explain the mismatch. If it happens and violates the intended rule, report a real bug; repair product code only within an authorized implementation task. Preserve a legitimate successful order and show the updated check still fails on a deliberate real-code break. Restore the break and rerun.

Report in sync, updated, bug or blocked for each check; updated and bug may both apply. Keep synchronization separate from correctness. Advance the matching commit only after correspondence, replay and sensitivity checks complete at that version. A faithfully matched failing check may record bug with its matching commit; it never records a pass. A blocked check retains its previous sync commit and names the gap. Record the checked commit and patch identity without pretending a later commit has already run. A metadata-only commit may point to the checked parent; subsequent maintenance must verify the difference is metadata-only.

Update coverage, commands, assumptions and bounds together, then follow the recipe as a later reader would. Keep the result and break evidence in the task report. Do not silently repair unrelated product code, hide a bug as drift, or advance a blocked record.
