# Framework Contract v2

Framework Contract v2 separates four responsibilities:

1. A contract defines one method's inputs, outputs, stable moves, controls, evidence rules, capability slots, and completion test.
2. An adapter binds one current command surface and exact sub-mode to one or more versioned contracts.
3. A sequencer recommends a next contract from the missing artifact and input-output fit.
4. A worksheet presents and saves contract state for a person. It does not redefine the method.

This catalog is grounded in PWS-Book commit `222aa196f8260d3e55121b867a3714360ef88ecc` and current Mindrian development command surfaces. It does not use the installed beta.66 plugin cache as methodology authority.

## Contract shape

Contracts live flat in `data/framework-contracts/*.json`. A reference is `id@version`, for example `pws/systems-map@0.1.0`.

```json
{
  "schema_version": "2.0",
  "id": "pws/example",
  "version": "0.1.0",
  "title": "Example",
  "framework": "Exact framework name",
  "profile": "profile-id",
  "status": "proposed",
  "authority": {
    "kind": "pws-book-chapter",
    "commit": "commit",
    "path": "chapters/example.md",
    "source_status": "draft-v1",
    "strength": "source-backed-draft"
  },
  "accepts": ["artifact.input"],
  "produces": ["artifact.output"],
  "steps": [
    {
      "id": "stable-step-id",
      "title": "Human title",
      "input": ["artifact.input"],
      "output": ["artifact.output"],
      "completion": "Observable done condition."
    }
  ],
  "controls": [
    {
      "id": "stable-control-id",
      "rule": "Deterministic or reviewable rule.",
      "failure_code": "STABLE_FAILURE_CODE"
    }
  ],
  "evidence_rules": {},
  "capability_slots": [],
  "completion": {}
}
```

`status` is `proposed`, `approved`, or `retired`. Every PWS contract in the first catalog is proposed and unvalidated because its source chapter is still a draft or owner-review draft. Production selection excludes proposed contracts. Development and labeled fixtures must opt in with `include_proposed`.

Contract files never contain command names. Commands can change independently. Adapter rows carry the mutable surface binding:

```json
{
  "surface": "/mos:example",
  "sub_mode": "exact-sub-mode",
  "profile_id": "profile-id",
  "profile_version": "0.1.0",
  "contract_refs": ["pws/example@0.1.0"],
  "filing": "fileEvidenceWithReadback"
}
```

## Catalog boundaries

- `pws/pyramid-principle` owns SCQA, answer-first structure, and vertical logic.
- `pws/mece-partition` independently owns sibling kind, exclusivity, coverage, and order. Pyramid consumes its output rather than hiding MECE inside another contract.
- `pws/bono-validation` is the PWS one-hypothesis BONO profile. It is not generic Six Hats.
- `pws/knowns-unknowns` uses four knowledge states. A Johari self-known and other-known payload is a variant mismatch.
- `pws/systems-map` can validly stop when a problem is technical. A full systems result requires recurring behavior, evidence, a boundary, a causal story, and closed loops.
- `pws/value-proposition-build` owns the five ordered construction moves.
- `pws/value-proposition-screen` independently owns Real, Win, Worth and the no-averaging verdict.
- `pws/combining-tools` is a proposed orchestration policy. It represents the domain, establishes a gap, hires a compatible second contract, and returns the output to a use case.

The source-backed combination sequence is:

```text
representation -> measured gap -> approved contract hire -> use-case return
```

The sequencer selects by missing artifact and input-output fit. It does not chain frameworks because names are adjacent or because one framework's output prose happens to resemble another framework's trigger.

## Research, search, and fieldwork

Research is not a universal stage. A contract first uses adequate supplied evidence. When a consequential requirement cannot be met, it returns `needs_capability` with the relevant capability slot.

- `research` can inspect sources or existing data for a named evidence gap.
- `search` can look for alternatives, blind spots, or evidence.
- `framework_search` can propose a framework when no approved local contract produces the missing artifact. A search result is not executable until it has a compatible, authorized contract.
- `fieldwork` covers interviews, observations, experiments, or inaccessible user data. The server cannot mark fieldwork complete without supplied results.
- `framework_contract` is an explicit handoff to another approved contract. The person approves the exact reference and inputs before execution.

Evidence, assumptions, unknowns, contradictions, source locators, and prior classifications cross every handoff. Research or search never starts merely because a slot exists.

## Worksheets in the suite

The PWS Book treats the learner's project as the spine and a worksheet as an application surface. Its workbook notes require useful saved artifacts, short resumable sessions, source and revision history, explicit AI labeling, and exportable work. The IRIS 2026 worksheet packet also warns against copying blank checklists into finished chapters: the worksheet and the authored exercise have different jobs.

Adopt worksheets as views over contract state:

```text
exercise or command
  -> worksheet view for one contract reference
  -> autosaved step artifacts and evidence labels
  -> contract audit
  -> complete, partial, or needs_capability
  -> filing, revision, and export
```

Each saved worksheet should carry:

- worksheet ID and version
- contract reference and profile pin
- project and authorized principal
- source exercise or command surface
- current step and completion state
- learner-authored, imported, and AI-suggested content labels
- evidence, assumption, unknown, and contradiction records
- language and translation status
- artifact revisions, timestamps, and source locators
- outstanding research, search, fieldwork, or framework handoffs

The first worksheet views can map directly to the catalog:

| Contract | Worksheet result |
|---|---|
| Pyramid Principle | SCQA and answer-first pyramid |
| MECE Partition | reviewed sibling partition and findings |
| BONO Validation | six readings, verdict, and world test |
| Knowns and Unknowns | four-state matrix and research questions |
| Systems Map | system story, boundary, and causal loop map |
| Value Proposition Build | segment, job map, alternatives, proposition, and buyer test |
| Value Proposition Screen | Real-Win-Worth reading and verdict |
| Combining Tools | representation, gap, approved handoff, and returned use case |

Skipping and revisiting are allowed. A worksheet can be useful while partial. It must not display complete when a contract control fails or a required external capability has not returned data.

## Adapter and route compatibility

`data/framework-contract-adapters.json` preserves current surface and sub-mode identity. It is not a second resolver. Existing command resolution remains authoritative, and adapter lookup only adds a profile and contract pin after a surface has resolved.

The Pyramid and MECE contracts have separate adapter rows and profile pins even though `/mos:structure-argument` can host both. The Pyramid row uses sub-mode `pyramid-argument`; the MECE row uses `mece-partition`. Value Proposition Build pins canonical route `/mos:build-thesis` and sub-mode `thesis-build`; Value Proposition Screen pins `/mos:validate-proposition` and sub-mode `value-prop`. BONO remains on the existing `hats` reach through sub-mode `bono`; this registry does not create a new reach.

The first release keeps one adapter row per contract reference. Systems Map uses canonical route `/mos:analyze-systems`; alternate Systems Thinking surfaces remain under the existing resolver and are not duplicate contract adapters. Combining Tools remains unbound, so attempted command materialization fails honestly while its proposed sequencing policy remains available internally.

The Combining Tools policy has no invented slash-command adapter. It remains available to the contract sequencer only when proposed contracts are explicitly enabled.

## Execution boundary and replay

The materialized v2 route is a governed handoff, not an in-process methodology provider:

1. `chain_run` verifies the exact contract, adapter, trusted identity, approval, audited input, and handoff hash.
2. The server claims the trusted identity, idempotency key, and handoff hash in its server-owned registry before dispatch.
3. The v2 route may return only a Tier-2 `host_dispatch` receipt with `executed: false` and `quality: null`.
4. The receipt states `provider_execution_status: not_started`, `provider_output_audited: false`, and `output_audit_status: not_run`. A host must not read the dispatch receipt as provider output or as an evidence verdict.
5. The first JSON receipt is stored with the idempotency record. A later identical call returns that receipt without composing or dispatching the workflow again. A concurrent duplicate fails closed while the first call is in progress.
6. If the selected command resolves to a local executable, or if the returned trace claims local execution or a quality verdict, the v2 route fails closed.

An already approved and materialized step dispatches through the dedicated
host-only v2 path. It does not re-enter the legacy posture gate. This matters
for material command surfaces such as `/mos:bono`: the verified v2 approval is
the governing gate, so the route produces exactly one Tier-2 host dispatch per
materialized step while the Tier-1 local-executable fence remains in force.
Legacy `chain_run` posture behavior is unchanged.

The host may subsequently invoke `framework-runner` with the dispatch payload. That is a separate provider action. The runner requires the complete non-null materialized binding: contract reference and profile, exact input and expected return, grants and capability-plan version, custody, approval reference, handoff hash, and idempotency key. `contract_ref` alone is an unverified direct invocation and must be refused without filing or v2 labeling. Runner output remains provider output with `provider_output_audited: false` and `output_audit_status: not_run`; its artifact and source support require their own contract controls and output review before they can support a conclusion.

Legacy `chain_run` calls that provide only `chain` remain byte-compatible for existing clients. They are an explicit compatibility path, not Framework Contract v2 execution, and must not be represented as contract-compliant.

## Existing artifact validation receipts

An existing artifact cannot satisfy a sequencer gap from caller-authored
`validation_status` and `contract_ref` fields. Completion requires a
server-owned validation receipt store. The artifact carries only a receipt
reference; the server record binds that reference to `pass`, the exact approved
producing contract and artifact type, and a canonical SHA-256 digest of the
entire artifact including the receipt reference. Any artifact change, copied
receipt reference, missing server record, or digest mismatch returns
`present_unreviewed`. The request cannot install its own receipt store.

## Ratification path

Before changing any contract to approved:

1. Review wording and controls with the PWS owner.
2. Run labeled valid, invalid, partial, variant-mismatch, and missing-capability fixtures.
3. Verify the same contract and artifact shape in GPT and Claude.
4. Check that no research or framework run starts without its trigger and approval.
5. Record the approved source version, reviewer, and compatibility decision in the release change.

The contract version changes when method meaning, required artifacts, or completion semantics change. Adapter-only route changes do not require rewriting immutable contracts.
