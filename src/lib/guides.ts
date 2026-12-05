/** The four steps of the guides hub, in order. A guide's `step` is its 1-based place here. */
export const steps = [
  "Fundamentals",
  "Hunting and detection",
  "Containers and hosting",
  "Shipping safely",
] as const;

/** Reading order across all steps: the order the hub lists and previous/next follow. */
export const sortGuides = <T extends { data: { order: number } }>(guides: T[]): T[] =>
  [...guides].sort((a, b) => a.data.order - b.data.order);
