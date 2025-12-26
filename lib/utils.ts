export function slugify(text: string | undefined | null): string {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export function generateFingerprint(): string {
  return new Date().getTime().toString();
}
