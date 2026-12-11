import type { Metadata } from "next";
import { LegalDoc } from "@/components/Legal";
import { TERMS } from "@/lib/legal";
export const metadata: Metadata = { title: "이용약관" };
export default function Terms() { return <LegalDoc title="이용약관" secs={TERMS} />; }
