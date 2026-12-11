const A = "abcdefghjkmnpqrstuvwxyz23456789";
export function newSlug(len = 10): string {
  const b = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(b, (x) => A[x % A.length]).join("");
}
