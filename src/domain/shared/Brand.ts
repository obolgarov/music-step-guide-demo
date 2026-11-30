/**
 * A "branded" type: a plain value (like a string or number) that TypeScript treats as its own type.
 * It stops mix-ups such as passing a TrackId where a DanceStepId is expected, at no runtime cost.
 */
export type Brand<Value, Name extends string> = Value & { readonly __brand: Name };
