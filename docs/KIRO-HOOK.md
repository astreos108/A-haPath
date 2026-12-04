# Kiro validation hook

Kiro authored the initial validation script and proposed a hook from the installed IDE 0.x schema. Codex found that this was the older IDE format, not the installed CLI V3 format, and corrected the configuration using current official documentation.

`.kiro/hooks/validate-project.json` is a standalone V3 Hook (`version: v1`, trigger `Stop`, command action). It runs `scripts/kiro-validation-hook.sh` after a Kiro turn. The wrapper executes the Kiro-authored `scripts/validate-project.sh`, saves the type-check/test log in ignored `.data/kiro-validation.log`, and writes an exit-status timestamp to `docs/build-evidence/kiro-hook-last-run.json`. It never calls Kiro recursively and makes no AI API requests.

Sources actually read:
- https://kiro.dev/docs/hooks.md — current standalone schema, Stop command action, workspace hook discovery.
- https://kiro.dev/docs/hooks/types/ — CLI V3 Stop support.
- https://kiro.dev/docs/custom-agents/configuration-reference/ — current profile format and distinction from CLI 2.x.

Use `kiro-cli chat --v3 --trust-workspace --agent aha-validator` in this folder. The profile has read and shell tools only; the workspace Stop hook runs independently of the profile. Trust applies to running the project's validation commands. Direct equivalent: `bash scripts/kiro-validation-hook.sh`.

See `docs/build-evidence/kiro-hook-last-run.json` and the local validation log for observed execution. A valid configuration alone is not evidence that an agent hook fired.
