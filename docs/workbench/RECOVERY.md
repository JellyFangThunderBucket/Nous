# Recovered workbench checkpoint

The original environment and repository were recovered intact on codex/extraction-workbench. The engine foundation was already committed as f72122a above cf000ad; the integrated source, interface, distributions, examples, tests and documentation remained as modified/untracked files. No reset, clean, discard, reconstruction or build regeneration was performed during recovery.

Execution had stopped at delivery, after the final regression processes finished. All seven run manifests and their logs were present: 34 scripts, 52 invocations, 47 passes, five explicit skips and no failures. The recovered final counts were 21 core scenarios, 25 UI scenarios per distribution mode and 17 browser-safety scenarios. The earlier reported 20/23 checks and 121,028-byte ZIP described an intermediate state; the final pre-interruption package was 122,253 bytes.

The intended changes were immediately committed as 74df9108197a15a16695be2e1a782363582477e6 and pushed to the dedicated feature branch. git ls-remote returned that exact commit before completion work resumed. The current source hash and every artifact hash match the preserved two-build package proof, and the benchmark's current source hash matches too. Read-only package integrity/provenance and SHA-256 checks passed on recovery. Existing regression logs and measurements were preserved instead of rerun.

PR #14 merged upstream while the task was paused. Fetched main e2ff7f8 has the same file tree as the tested cf000ad base. The workbench PR therefore targets main directly; the feature branch retains all diagnostics fixes. This task did not merge the workbench or publish a release.

The remaining delivery work was to collect the existing evidence into TEST_RESULTS.txt/TEST_RUNS.json, update this base-branch note, push the final documentation and open the review PR. No additional functionality or dependency was introduced during recovery.
