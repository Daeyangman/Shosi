import type { ArtKey } from "@/components/Art";

/**
 * 상품 종류별 실사 사진. 모두 Unsplash 무료 라이선스(상업적 사용 가능, 출처 표기 의무 없음)이고,
 * 사진 페이지에서 "Free to use under the Unsplash License" 문구를 하나씩 확인했어요(2026-12-11).
 * 검사에서 걸린 그 상품의 사진이 아니라 같은 종류 상품의 예시 사진이에요. 화면에도 그렇게 적어요.
 * 바꿀 때는 docs/IMAGES.md 절차를 따르고, 브랜드 로고·사람 얼굴이 주인공인 사진은 쓰지 않아요.
 */
export type Photo = { base: string; page: string; by: string; alt: string };

export const PHOTOS: Partial<Record<ArtKey, Photo>> = {
  keyring: { base: "https://images.unsplash.com/photo-1762587596660-738308fe432e", page: "https://unsplash.com/photos/a-fluffy-bunny-keychain-with-a-pink-checkered-skirt-bqI5QKV9T70", by: "Hui Ling Chua", alt: "인형 키링" },
  goggles: { base: "https://images.unsplash.com/photo-1467044705596-744699fa8931", page: "https://unsplash.com/photos/blue-framed-swimming-goggles-near-pool-at-daytime-VAdFzJJDzgg", by: "Maarten van den Heuvel", alt: "수경" },
  sandal: { base: "https://images.unsplash.com/photo-1742390671765-c87aaed67ad8", page: "https://unsplash.com/photos/colorful-sandal-rests-amidst-greenery-D73BPVGZfQo", by: "STONES and BONES", alt: "샌들" },
  sneaker: { base: "https://images.unsplash.com/photo-1742390671609-9811019fe538", page: "https://unsplash.com/photos/a-pink-baby-shoe-rests-among-green-foliage-SGrF6lKYohU", by: "STONES and BONES", alt: "아기 신발" },
  nail: { base: "https://images.unsplash.com/photo-1696342003838-4a8f9f36588c", page: "https://unsplash.com/photos/six-different-colors-of-nail-polish-on-a-white-surface-i_HQ8CFcyfE", by: "Jenn Causing", alt: "매니큐어" },
  enamel: { base: "https://images.unsplash.com/photo-1792242468756-d4025f67f24f", page: "https://unsplash.com/photos/green-enamel-mug-and-floral-bowl-s3w_LPS5ay4", by: "Liana S", alt: "법랑 컵과 그릇" },
  backpack: { base: "https://images.unsplash.com/photo-1726726192148-af52008ff663", page: "https://unsplash.com/photos/a-yellow-backpack-sitting-on-top-of-a-table-C7eQtdkINpc", by: "The Design Lady", alt: "책가방" },
  recorder: { base: "https://images.unsplash.com/photo-1580719653258-26873fde0b4d", page: "https://unsplash.com/photos/brown-wooden-flute-on-white-table-Y6Hn79vRcXU", by: "Dorothee Kraemer", alt: "피리" },
  pencilcase: { base: "https://images.unsplash.com/photo-1574944558125-f8d12f23be89", page: "https://unsplash.com/photos/assorted-color-pencil-and-pens-inside-pencil-case-fWDZ2bhhuc8", by: "Markus Spiske", alt: "필통" },
  pencils: { base: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634", page: "https://unsplash.com/photos/colored-pencil-lined-up-on-top-of-white-surface-l3N9Q27zULw", by: "Jess Bailey", alt: "색연필" },
  sticker: { base: "https://images.unsplash.com/photo-1654363529505-028513de9c2d", page: "https://unsplash.com/photos/a-bunch-of-stickers-on-a-white-surface-Cld3FpncH6U", by: "Laura Cleffmann", alt: "스티커" },
  umbrella: { base: "https://images.unsplash.com/photo-1632973541997-971a2eb8331d", page: "https://unsplash.com/photos/a-colorful-umbrella-sitting-on-top-of-a-wet-ground-iDdR_XEq0Vs", by: "Jody Antonio", alt: "우산" },
  raincoat: { base: "https://images.unsplash.com/photo-1504616267454-5460d659c9be", page: "https://unsplash.com/photos/person-holding-its-pocket-yiJTuGp3L8o", by: "Alesia Kazantceva", alt: "우비" },
  float: { base: "https://images.unsplash.com/photo-1603896660146-d6b8e5d2ad40", page: "https://unsplash.com/photos/blue-inflatable-ring-on-orange-surface-r1w93j-mvZE", by: "Evan Chen", alt: "튜브" },
  swimsuit: { base: "https://images.unsplash.com/photo-1749220781965-b745d9efd3ce", page: "https://unsplash.com/photos/a-blue-bikini-sits-on-a-white-surface-lXKvhH1_tEk", by: "Markus Kammermann", alt: "수영복" },
  lipstick: { base: "https://images.unsplash.com/photo-1586495777744-4413f21062fa", page: "https://unsplash.com/photos/red-lipstick-on-white-background-E1rH__X9SA0", by: "Caroline Attwood", alt: "립스틱" },
  blush: { base: "https://images.unsplash.com/photo-1503236823255-94609f598e71", page: "https://unsplash.com/photos/brown-makeup-brush-in-front-pink-powder-on-glass-case-mVdzV_HTyH4", by: "Joanna Kosinska", alt: "블러셔" },
  underwear: { base: "https://images.unsplash.com/photo-1584563665126-afcc291afbe0", page: "https://unsplash.com/photos/pink-yellow-and-blue-socks-cloQSToqpTU", by: "lo lindo", alt: "양말" },
  hat: { base: "https://images.unsplash.com/photo-1560774358-d727658f457c", page: "https://unsplash.com/photos/orange-and-green-mountain-embroidered-cap-on-pavement-0wzyDMY8gCo", by: "Angel Monsanto III", alt: "모자" },
  blocks: { base: "https://images.unsplash.com/photo-1575364289437-fb1479d52732", page: "https://unsplash.com/photos/assorted-color-wooden-blocks-RcxR1aLw8X0", by: "Michał Bożek", alt: "원목 블록" },
  bubble: { base: "https://images.unsplash.com/photo-1585594780079-6bce059354f8", page: "https://unsplash.com/photos/person-holding-green-plastic-bottle-with-bubbles-EyTWCDtbeb8", by: "Sandra Grünewald", alt: "비눗방울" },
  charger: { base: "https://images.unsplash.com/photo-1586254116951-5263e2cdb44c", page: "https://unsplash.com/photos/white-adapter-on-yellow-wall-9QTFMkh-ezM", by: "Markus Winkler", alt: "충전기" },
  cable: { base: "https://images.unsplash.com/photo-1607125516845-fa8a14db083a", page: "https://unsplash.com/photos/red-usb-cable-on-white-surface-yiO4DpkyoDM", by: "Jess Bailey", alt: "USB 케이블" },
  box: { base: "https://images.unsplash.com/photo-1576729388723-8699e1a2bb23", page: "https://unsplash.com/photos/orange-blue-and-green-plastic-containers-F2JwUVuRz2I", by: "Syed Hussaini", alt: "플라스틱 수납함" },
};

export function photoUrl(p: Photo, w: number, h: number) {
  return `${p.base}?auto=format&fit=crop&crop=entropy&w=${w}&h=${h}&q=70`;
}
