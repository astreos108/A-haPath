# src/guidance — Runtime Guidance

This directory holds the runtime AI guidance layer. Currently it contains only this README because no live AI provider is integrated yet.

## What belongs here

An adapter implementing `GuidanceProvider` from `src/contracts/textbook-repository.ts`. That interface accepts a `GuidanceContext` (the current concept, the learner's question, and a compact graph summary) and returns a `GuidanceProposal`.

## Design constraints

- **Provider-independent.** The contract does not reference any specific AI vendor. Swap the adapter without touching domain, workflow, or UI code.
- **Proposals are always pending.** `GuidanceProposal.reviewStatus` is always `"pending"`. No adapter may return `"approved"`. An educator's explicit action in a workflow is the only path to approval.
- **No Kiro CLI at runtime.** The Kiro CLI binary is a development-time agent tool. It must not be spawned as a subprocess by any guidance adapter.
- **Guidance is advisory, not authoritative.** A proposal recommends; a workflow decides. The domain does not import this layer.

## Planned adapters

| Adapter | Status |
|---|---|
| `OpenAIGuidanceAdapter` | Pending — awaits API key configuration decision |
| `StubGuidanceAdapter` (always returns a fixed proposal) | Pending — useful for UI development before a real key is available |

## Example usage (future)

```typescript
// In a workflow or feature:
const provider: GuidanceProvider = new OpenAIGuidanceAdapter({ model: "gpt-4o" });
const proposal = await provider.propose({
  currentConceptId: "bio-concept-bohr-effect",
  learnerQuery: "Why does CO2 make hemoglobin release oxygen?",
  graphSummary: "...",
});
// proposal.reviewStatus === "pending"
// Route to educator review queue before acting on the suggestion.
```
