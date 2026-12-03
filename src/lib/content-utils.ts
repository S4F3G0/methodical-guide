export function sourcesToText(sources: unknown): string {
  if (!Array.isArray(sources)) return "";
  return sources
    .map(
      (s) =>
        `${(s as { title?: string }).title ?? ""} | ${(s as { url?: string }).url ?? ""}`
    )
    .join("\n");
}

export function stepsToText(steps: unknown): string {
  return Array.isArray(steps) ? steps.map(String).join("\n") : "";
}

export function sourcesFromText(raw?: string) {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), url: rest.join("|").trim() };
    })
    .filter((s) => s.title && s.url);
}

export function stepsFromText(raw: string) {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}
