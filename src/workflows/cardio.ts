import { book, type Evidence, type Attempt } from "../domain/cardio.ts";
export function initial(): Evidence {
  return { book, version: 1, reviewStatus: "pending", attempts: [] };
}
export function record(
  state: Evidence,
  a: Omit<Attempt, "version" | "time">,
): Evidence {
  return {
    ...state,
    attempts: [
      ...state.attempts,
      { ...a, version: state.version, time: new Date().toISOString() },
    ],
  };
}
export function revise(
  state: Evidence,
  titles: string[],
  body: string,
  question: string,
  required: boolean,
): Evidence {
  if ([...titles, body, question].some((t) => !t.trim()))
    throw Error("Complete all fields");
  const b = state.book;
  const next = {
    ...b,
    concepts: b.concepts.map((c, i) =>
      i
        ? {
            ...c,
            title: titles[i],
            prerequisiteConceptIds: required ? [b.concepts[0].id] : [],
          }
        : { ...c, title: titles[i], body },
    ),
    connectors: b.connectors.map((c, i) => (i ? c : { ...c, question })),
  };
  if (JSON.stringify(b) === JSON.stringify(next)) return state;
  return {
    attempts: state.attempts,
    version: state.version + 1,
    reviewStatus: "pending",
    book: { ...next, reviewStatus: "pending" },
  };
}
export function approveVersion(s: Evidence, confirmed: boolean): Evidence {
  if (!confirmed) return s;
  return {
    ...s,
    approvedAt: new Date().toISOString(),
    reviewStatus: "approved",
    book: { ...s.book, reviewStatus: "approved" },
  };
}
export function startCase(caseId = 0) {
  return { caseId, hint: false, revealed: false, route: "Valves" };
}
