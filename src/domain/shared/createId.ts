/** Creates a new unique id for something the user creates (built-in data uses readable ids). */
export function createId<Id extends string>(): Id {
  return crypto.randomUUID() as Id;
}
