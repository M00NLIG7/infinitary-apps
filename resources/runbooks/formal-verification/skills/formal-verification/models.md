# Models

A spec check uses a model: a small description of the actors, their steps and the rule, which a model checker explores in every order up to a bound.
It is for rules about orders of events: several actors, retries, messages arriving late, a restart in the middle.

- **Separate the rule from the mechanism**: derive the rule from the user's words and project documents. Derive the described actors, steps, writers and atomic boundaries from the real implementation, linking each to named code. For a proposed design with no implementation, label it design-only; it establishes no correspondence to shipped code.
- **The smallest bound that shows the rule**: two or three actors, one or two restarts. Name the bound on the card.
- **One check that the good outcome can happen at all**, so a model where nothing ever happens does not pass by doing nothing.
- **The break check**: remove the step that keeps the rule, see the checker report a failing order, and restore it.
- **Tie it to the code**: turn each failing order the checker finds, and the order that keeps the rule, into a test of the real code that replays those steps. A model with no such test proves nothing about the code.
- **Where it lives**: one-off specifications and output stay in task evidence. Reusable specification source, configuration and recipes stay in the project's existing verification locations only where project instructions or explicit captain approval authorize retention. Run output stays in task evidence. Follow the shared Tools policy in SKILL.md for checker installation and project-check admission; do not create a second tool policy here.
