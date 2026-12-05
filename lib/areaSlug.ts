/** URL-safe id for a service discipline, e.g. "Cloud & DevOps" → "cloud-and-devops" (used by /services#<id>). */
export const areaSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
