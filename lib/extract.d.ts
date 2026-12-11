export type Extracted = { v: 1; url: string; title: string; price: number | null; currency: string; rating: number | null; reviewCount: number | null; sellerPositive: number | null; reviews: string[] };
export function shoshiExtract(doc: Document, href: string): Extracted;
