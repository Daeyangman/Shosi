/** 쇼시 로고: 노란 꼬리표 하나. 글자 '쇼시' 옆에 작게 붙어요. */
export function LogoMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2 2h11l5 5v11H2z" fill="#FFD400" stroke="#141414" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="13" cy="7" r="1.6" fill="#141414" />
    </svg>
  );
}
