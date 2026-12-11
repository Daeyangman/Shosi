import type { Metadata } from "next";
import { LegalDoc } from "@/components/Legal";
import { PRIVACY } from "@/lib/legal";
export const metadata: Metadata = { title: "개인정보처리방침" };
export default function Privacy() { return <LegalDoc title="개인정보처리방침" secs={PRIVACY} />; }
