# Reusable settle-lease check

This is the repository's acceptance fixture for the reusable Formal verification
procedure, not another verification policy or a service. The shared policy remains
`resources/runbooks/formal-verification/skills/formal-verification/SKILL.md`.
The recipe records its checked correspondence below. Changes to its covered code,
tool pins or commands require maintenance before relying on the earlier result.
Execution receipts belong outside the repository.

## Rule and method

A second close cannot take a task while another settle holds it.
Authority: `docs/task-record.md`, “One close as done”, says another settle holding
the task is an outright refusal. Releasing an older attempt must not end a newer
attempt's ownership, since that would let a second close enter while it still holds.
The approved reusable-check extension requires creation and later-agent rerun,
stale correspondence, replay, real-code sensitivity and honest checked paths.

Method: spec. No maintained all-input prover for this TypeScript implementation is
part of the project. The difficult cases are event orders between callers, so the
spec method applies before bounded real-code checking or sampled property tests.
Vitest executes the finite specification and replays it against the actual owner;
there is no additional checker dependency. This is not a proof of all inputs.

`settle-lease-spec.ts` is the written specification. Two callers, card and shell,
act on one task. Each caller represents one attempt, retaining its release
capability after release. Four events at most are explored, including repeated
release and contention. The generator visits every prefix up to that length.
Real replay stops a path before the same caller starts a second successful attempt;
that would need a new capability identity outside this domain. No fairness, restart,
multi-process behavior, waiting for a turn, merge transmission, retry scheduling,
or unbounded liveness is checked. No symmetry or state aggregation is used.

## Correspondence and ownership

The real implementation is `src/core/orchestrator/settleLocks.ts`:

- `SettleLocks.claim` checks `leases.has` and publishes `leases.set` synchronously,
  with no await between them. A spec claim is that whole atomic action.
- The returned lease's release closure compares identity before `leases.delete`.
  A spec release is that synchronous identity-checked removal; an older lease is
  powerless over its replacement. Card redraw happens afterward, outside the rule.
- `SettleLocks.holder` observes the current owner label. The replay compares this
  real observation after each event with the independently written specification.
- The private `leases` map is written only by claim and its release closure.
  `SettleLease.phase`, waiting and retry flags are outside this ownership rule.
- `settleOwners.ts` constructs the owner. The fixture reuses `settleHarness.ts`
  and its in-memory task/card services, never invokes merge or close, and makes no
  forge request. The harness's external-service answers prove nothing here.

`tests/reusable-formal-check.test.ts` owns this correspondence assertion and checks
contention, a legitimate handoff and stale release are reachable. The second test
runs the written specification alone; its pass is deliberately not correspondence.
The rule's existing subsystem owner remains the settle owners. Project test rules
in `docs/testing.md` and `docs/test-cohorts.md` decide placement and frequency: the
specific deterministic test runs with ordinary unit tests, not a universal checker
CI requirement. No production code is changed by this fixture.

Last fully checked matching commit: `0a10a35e56627c77901adeadda8692bf242ab033`.
Synchronization status: in sync. Clean execution, real-code sensitivity and an
independent clean handoff cover that commit; the working patch at the check was empty.
This metadata-only update names its checked parent, not an unexecuted later version.
Before advancing that record, complete replay and real-code sensitivity at the
actual commit and record any working patch identity. A metadata-only update may
name its checked parent; the next maintenance compares that metadata delta too.

## Pins and clean rerun

Run from a disposable checkout of the reviewed commit, not the app's installed
source or a copy containing user data. A later agent obtains this committed recipe,
specification and test through its own checkout, never through an evidence path.

Required existing runtime: Node `25.9.0`, with curl, tar and network access to the public
package registry and the project's existing install asset sources. If that runtime
or an acquisition is unavailable, report blocked; do not silently substitute a
version or install globally. Package manager: `pnpm@11.1.2`, the exact
`packageManager` in `package.json`, acquired from
`https://registry.npmjs.org/pnpm/-/pnpm-11.1.2.tgz` with SHA-512 integrity
`QVocwll0cx51RVwUaDcb50xapft2IbUNQFbSIkUWCfEUEvI/1gLmFp8eBgRmZB95hZfhvpYaEGiINqZ7FlaUmQ==`.
Test runner: `vitest@4.1.12`, as locked in
`pnpm-lock.yaml`. The lockfile SHA-256 at this recipe's creation is
`22538d4238538c3519444c499635c0e85c43f50ce71a229996a097e0b1b6be6e`.
The lockfile's integrity entries verify registry packages; a changed lockfile needs
maintenance, not bypassing frozen installation. Node, pnpm and Vitest use MIT
licenses; the repository's `LICENSE` and `NOTICE` and installed dependencies' own
notices apply. This fixture imports no upstream plugin source or executable.

Reserve two processors and 4096 MiB for the install and runner through the project's
load command. Network downloads and local disk use are the only external effects.
There is no provider use, account, signing, merge, shared record or host setting.
The standard install prepares dependencies and bundled assets; it does not run
`pnpm dev`, `codesign:local` or a packaging command. A recipe grants no consent for
an installation or resource that the host's rules require separately.

From the retained checkout, create both directories for this execution and unpack
only committed source. No git history is needed by this replay test; maintenance
still reads history in the retained checkout before updating correspondence.

```sh
SOURCE_COMMIT=$(git rev-parse HEAD)
CHECK_TOOLS=$(mktemp -d)
CHECK_PROJECT=$(mktemp -d)
git archive "$SOURCE_COMMIT" | tar -x -C "$CHECK_PROJECT"
cd "$CHECK_PROJECT"
node --version
sha256sum pnpm-lock.yaml
curl --fail --location --output "$CHECK_TOOLS/pnpm.tgz" https://registry.npmjs.org/pnpm/-/pnpm-11.1.2.tgz
node --input-type=module -e 'import {readFileSync} from "node:fs"; import {createHash} from "node:crypto"; import {strict as assert} from "node:assert"; assert.equal(createHash("sha512").update(readFileSync(process.argv[1])).digest("base64"), "QVocwll0cx51RVwUaDcb50xapft2IbUNQFbSIkUWCfEUEvI/1gLmFp8eBgRmZB95hZfhvpYaEGiINqZ7FlaUmQ==")' "$CHECK_TOOLS/pnpm.tgz"
tar -xzf "$CHECK_TOOLS/pnpm.tgz" -C "$CHECK_TOOLS"
rm -- "$CHECK_TOOLS/pnpm.tgz"
node "$CHECK_TOOLS/package/bin/pnpm.mjs" --version
node "$CHECK_TOOLS/package/bin/pnpm.mjs" install --frozen-lockfile --store-dir "$CHECK_TOOLS/store"
node "$CHECK_TOOLS/package/bin/pnpm.mjs" exec vitest run tests/reusable-formal-check.test.ts --maxWorkers=2
```

Use the load wrapper for the install and test commands. Keep stdout/stderr in the
execution's evidence, not this directory. Expected result: both tests pass, including
real-owner replay and reachable contention, handoff and stale release. A partial or
interrupted run is not a pass. Stop at any failed prerequisite. No database snapshot,
secret or earlier evidence is an input.

After retaining receipts, remove only the disposable checkout and `CHECK_TOOLS`
created for this execution, not another checkout or a shared package cache. After
leaving the disposable checkout, use `rm -rf -- "$CHECK_PROJECT" "$CHECK_TOOLS"`
only for those two recorded owned directories and confirm neither exists. Record
the cleanup receipt, then have a different agent follow this recipe from its own
retained commit. Do not call the handoff working before that agent actually runs it.

## Break and replay procedure

Only in the disposable checkout, remove `claim`'s `leases.has` rejection and run the
same test. The real replay must reject the second claim; a passing spec-only test
cannot excuse that failure. Restore the code and rerun. Separately remove the
release closure's lease-identity guard: card claim, card release, shell claim, card
release must fail because the old release erased the newer owner. Restore and rerun.
Keep the exact mutations, failing orders, observed holder and restored results in
evidence. The claim and release guards are independent sensitivity targets.

To distinguish a modeling error, change only the written release transition to
clear an unrelated owner's lease. Replay the same stale-release order against the
unchanged real code. The real holder remains shell: this is an impossible described
transition, hence correspondence drift, not a product bug. Restore the specification.

For stale-pass maintenance, in a disposable mutation move publication into a new
writer and split claim's vacancy check from publication with an asynchronous yield.
Run the spec-only test unchanged: its old pass says nothing about that split.
Compare the actual delta, identify the new writer and lost atomicity, and revise the
correspondence to include the pending claims before judging the old pass. Replay two
concurrent claims across the yield: if both succeed it is a real bug, not permission
to weaken exclusive ownership. Never keep that mutation in the product branch.
A fixed mutation must restore exclusive publication and retain the successful order
and both guard-removal sensitivities. Missing replay stays blocked.

## Maintenance and explanation

Use `maintain.md`: unchanged baseline run, comparison since the last matching commit
including working changes, writer/atomic-boundary audit, classification, replay and
break checks before advancing synchronization. A commit message cannot authorize
weakening the rule. Missing tools, unavailable history without rebuilt correspondence
or incomplete replay retain the previous matching commit with blocked status. A
faithfully matched failure may record bug with a matching commit, never pass.

Use `statecharts.md` for the executed result. Show one readable successful handoff
and each failing replay path, the four-event/two-caller bound, completion and the
excluded cases above. A stopped exploration is partial. A collapsed “held” state
mixes owners and cannot be labeled always failing; disclose that distinction or keep
owners separate. The spec runner does not establish shortest counterexamples, and
no diagram or spec-only mutation establishes real-code sensitivity.
