/**
 * Branded identifier types for all domain entities.
 *
 * The brand makes each ID type structurally distinct from plain strings,
 * catching accidental substitution (e.g. passing a FactId where a ConceptId
 * is expected) at compile time rather than at runtime.
 *
 * Constructor functions cast the raw string once at the boundary; callers
 * never need to know about the brand property.
 */

export type FactId = string & { readonly _brand: "FactId" };
export type ConceptId = string & { readonly _brand: "ConceptId" };
export type ConnectorId = string & { readonly _brand: "ConnectorId" };
export type ToolId = string & { readonly _brand: "ToolId" };
export type ObjectiveId = string & { readonly _brand: "ObjectiveId" };
export type ResourceId = string & { readonly _brand: "ResourceId" };
export type TopicId = string & { readonly _brand: "TopicId" };
export type TextbookId = string & { readonly _brand: "TextbookId" };
export type PrincipleId = string & { readonly _brand: "PrincipleId" };

export const factId = (s: string): FactId => s as FactId;
export const conceptId = (s: string): ConceptId => s as ConceptId;
export const connectorId = (s: string): ConnectorId => s as ConnectorId;
export const toolId = (s: string): ToolId => s as ToolId;
export const objectiveId = (s: string): ObjectiveId => s as ObjectiveId;
export const resourceId = (s: string): ResourceId => s as ResourceId;
export const topicId = (s: string): TopicId => s as TopicId;
export const textbookId = (s: string): TextbookId => s as TextbookId;
export const principleId = (s: string): PrincipleId => s as PrincipleId;
