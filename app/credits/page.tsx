import type { Metadata } from "next";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = { title: "사진 출처" };

export default function Credits() {
  const rows = Object.values(PHOTOS).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section className="band">
      <div className="wrap prose">
        <h1 className="h2">사진 출처</h1>
        <p>쇼시의 상품 사진은 같은 종류 상품을 보여 주는 예시 사진이에요. 공공 검사에서 걸린 그 상품의 사진은 아니에요.</p>
        <p>모든 사진은 Unsplash에서 받았고, Unsplash 라이선스에 따라 상업적으로 쓸 수 있어요. 사진을 찍은 분들께 감사드려요.</p>
        <ul>
          {rows.map((p) => (
            <li key={p.base}><a href={p.page} rel="noopener" target="_blank">{p.alt}</a>, {p.by}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
