# Explain checked event orders

Use this method only for a specification check that actually ran. Before running it, name the rule, the real-code correspondence, actors, value domains, retries, restarts, fairness assumptions and exploration limits. A diagram alone is not a check.

Use the project's supported checker and output format. Follow the shared Tools policy; do not execute an upstream installer or renderer merely because its instructions name one. Use existing card SVG and supported local rendering, not a new service or imported executable inside the runbook.

Retain the exact specification, configuration, tool versions, command, completed coverage, failures and unchecked rules. Record state or transition limits and completion status. An interrupted or capped exploration is partial, not a completed pass. Do not silently reduce bounds. Finite safety exploration does not establish unbounded liveness; name fairness and liveness omissions.

Check that a legitimate successful outcome is reachable. Replay each failing order and the order preserving the rule against real code, one action at a time. A failing order that cannot occur is a correspondence finding until explained. Record a real-code bug only with its reproduction. Break the relevant real code deliberately and show the check detects it; a specification-only mutation does not discharge that obligation.

Draw one readable path per explanation with the rule, event labels, bound and result. Claim shortest only where the checker establishes shortest within the stated exploration. Distinguish a state that always breaks the rule from an aggregate that sometimes breaks it. Do not merge states breaking different rules. Name hidden transitions, collapsed states, symmetry, constraints and unchecked paths that affect interpretation. If the graph is too large, show failure paths and a coverage summary instead of an unreadable whole graph.

Label a proposed or unexecuted diagram design-only. Label an executed written-spec check method spec, never bounded as if real code had been exhaustively run. Only a complete machine-checked proof of real code for all inputs says proved. Keep the existing story fields and put correspondence, commands and sync evidence in the report and recipe.
