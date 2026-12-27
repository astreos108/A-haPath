import { stripTypeScriptTypes } from "node:module";
import { readFile } from "node:fs/promises";
export const modules = [
  "core/identifiers",
  "projections/heart-cycle",
  "domain/cardio",
  "workflows/cardio",
  "workflows/answer-check",
  "projections/understanding",
];
export async function moduleSource(name: string) {
  return stripTypeScriptTypes(
    await readFile(new URL("../src/" + name + ".ts", import.meta.url), "utf8"),
  ).replaceAll(".ts", ".js");
}
