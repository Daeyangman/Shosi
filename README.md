# 쇼시 웹 (shoshi-web)

직구 상품 링크를 넣으면 서울시·소비자원이 공개한 안전검사 결과와 실제 구매 후기로 100점 만점 검사표를 매겨 주는 웹 서비스예요.

- Next.js 16 (App Router) + TypeScript, Supabase(Postgres·이메일 로그인), Cloudflare Workers(OpenNext)
- 점수: 평판 35 + 후기 결함 35 + 카테고리 안전 20 + 판매자 10. 통과는 80점 이상이면서 후기 결함 20, 안전 10 이상. 리콜 일치는 0점 제외.
- 저장하지 않는 것: 붙여 넣은 후기 원문, IP 원본(소금 친 해시만 저장)

## 폴더

| 경로 | 내용 |
| --- | --- |
| `app/` | 화면과 API. `/check` 검사, `/c/[slug]` 검사표(공유용 OG 이미지 포함), `/list`, `/radar`, `/me`, `/admin`, `/terms`, `/privacy`, `/report`, `/extension`, `/share` |
| `lib/` | 점수 계산(`score.ts`), 후기 분석(`reviews.ts`, `analyze.ts`), 저장소(`repo.ts`), 요청 제한, 입력 검증, 약관 문구(`legal.ts`) |
| `supabase/migrations/` | DB 스키마·RLS·신고 자동 가림·보유 기간 정리 함수 |
| `extension/`, `scripts/build-extension.mjs` | 크롬 확장과 북마클릿 빌드 |
| `data/public_tests.json` | 서울시 해외직구 안전성 검사·소비자원 차단 자료(출처 링크 포함) |
| `docs/` | 약관·개인정보처리방침 초안, 확장 법률 검토 메모(`LEGAL.md`), 화면 캡처(`docs/screenshots/`) |
| `pipeline/` | 공공 시험 데이터·제휴 API 수집→후기 분석→점수→게시용 JSON을 만드는 파이썬 파이프라인(`pipeline/README.md`) |

## 로컬에서 돌리기

```bash
npm ci
cp .env.example .env.local   # 비워 두면 메모리 저장소로 동작(재시작하면 사라짐)
npm run dev                  # http://localhost:3000
npm test                     # 23개 테스트(점수, 추출기, DB 마이그레이션을 PGlite로 실제 실행)
npm run typecheck
npm run preview              # Cloudflare Workers 런타임(workerd)으로 로컬 실행. .dev.vars 필요
```

`.dev.vars.example`을 `.dev.vars`로 복사하면 `npm run preview`에서 쓰여요.

## 환경 변수

| 이름 | 필수 | 어디에 넣나 | 설명 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 예 | 빌드 변수 | 공개 주소. 예: `https://shosi.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | 예 | 빌드 변수 | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 예 | 빌드 변수 | Supabase anon(public) 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | 예 | 비밀(Secret) | 서버에서만 씀. 모든 저장은 서버를 거쳐요 |
| `SHOSHI_IP_SALT` | 권장 | 비밀(Secret) | `openssl rand -hex 32`. 없으면 서비스 키 일부를 씀 |
| `ANTHROPIC_API_KEY` | 선택 | 비밀(Secret) | 'AI로 후기 다시 읽기'. 없으면 키워드 규칙만 사용 |
| `SHOSHI_MODEL` | 선택 | 변수 | 기본 `claude-haiku-5-5` (wrangler.jsonc) |

`NEXT_PUBLIC_` 값은 빌드할 때 코드에 박히므로 Cloudflare **빌드 변수**에도 넣어야 해요. 런타임 비밀은 Worker의 **Variables and Secrets**에 넣어요.

## 공개하기 (약 30분)

순서대로 하면 돼요. 계정 만들기·결제·도메인 구입은 직접 하셔야 해요.

### 1. GitHub (완료)
코드는 이 저장소에 올라가 있어요. Cloudflare가 배포할 브랜치는 `claude/project-thread-6pk23w`예요. `main`으로 옮기고 싶으면 GitHub에서 기본 브랜치를 바꾸거나 이 브랜치를 `main`으로 합친 뒤, Cloudflare의 Production branch도 같이 바꿔요.

### 지금 공개된 주소
- https://shosi.app (Cloudflare Workers, 무료 플랜. `www.shosi.app`은 shosi.app으로 넘어가요)
- 예비 주소: https://shoshi.ha862531.workers.dev
- Cloudflare 빌드 변수: `NEXT_PUBLIC_SITE_URL=https://shosi.app`
- Supabase 프로젝트 `shoshi`(서울 리전)를 만들고 `supabase/migrations` 세 파일을 적용했어요. 빌드 변수에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`(publishable 키)를 넣었어요.
- 남은 일: Cloudflare 런타임 비밀값 `SUPABASE_SERVICE_ROLE_KEY`, Supabase Auth의 Site URL·Redirect URL, 로그인 메일용 SMTP 설정.

### 2. Supabase (10분)
1. supabase.com에서 새 프로젝트를 만들어요. 지역은 **Northeast Asia (Seoul)** 권장.
2. **SQL Editor**에서 `supabase/migrations/0001_init.sql`, `0002_retention.sql`을 순서대로 붙여 넣고 실행해요.
3. **Project Settings > API**에서 Project URL, `anon`(또는 `sb_publishable_…`) 키, `service_role`(또는 `sb_secret_…`) 키를 복사해 둬요.
4. **Authentication > URL Configuration**
   - Site URL: 공개 주소(처음엔 `https://shoshi.<계정>.workers.dev`)
   - Redirect URLs: `https://<공개 주소>/auth/callback`, `http://localhost:3000/auth/callback`
5. **Authentication > Emails**: 기본 메일 발송은 시간당 몇 통으로 제한돼요. 공개 전에 SMTP(Resend, SES 등)를 연결하고 제목을 "쇼시 로그인 링크"로 바꾸세요.
6. (선택) **Database > Extensions**에서 `pg_cron`을 켜고 `0002_retention.sql` 맨 아래 주석의 한 줄을 실행하면 보유 기간 정리가 매일 돌아요.

### 3. Cloudflare Workers (10분, Git 연동)
1. Cloudflare 대시보드 **Workers & Pages > Create > Import a repository**에서 1번 저장소를 골라요.
2. 빌드 설정
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Worker 이름: `shoshi` (wrangler.jsonc의 `name`과 같아야 해요)
   - Production branch: `claude/project-thread-6pk23w`, Root directory: 비워 둠(저장소 맨 위)
3. **Build variables**에 `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 넣어요.
4. 배포가 끝나면 Worker **Settings > Variables and Secrets**에 `SUPABASE_SERVICE_ROLE_KEY`, `SHOSHI_IP_SALT`(그리고 쓰면 `ANTHROPIC_API_KEY`)를 **Secret**으로 넣고 다시 배포해요.
5. `https://shoshi.<계정>.workers.dev`에 들어가 검사 하나를 저장해 보세요. `/list`에 보이면 DB 연결 완료예요.

이후 Production branch에 push할 때마다 자동 배포돼요. 다른 브랜치의 미리보기 빌드는 Workers Builds 설정에서 켤 수 있어요.

### 4. 관리자 지정 (2분)
1. 사이트에서 본인 이메일로 로그인해요.
2. Supabase SQL Editor에서:
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = '본인@이메일');
   ```
3. `/admin`에서 신고 처리와 파이프라인 결과(JSON) 올리기를 할 수 있어요.

### 5. 도메인 (5분, 선택)
1. 도메인을 Cloudflare에 연결해요(Cloudflare Registrar에서 사거나 네임서버를 옮겨요).
2. Worker **Settings > Domains & Routes > Add > Custom domain**에서 `shosi.app`, `www.shosi.app`처럼 주소를 추가해요.
3. `NEXT_PUBLIC_SITE_URL` 빌드 변수와 Supabase Site URL·Redirect URL을 새 주소로 바꾸고 다시 배포해요.

### 6. 확장 프로그램 (선택)
```bash
SITE_URL=https://<공개 주소> npm run build:ext
```
`extension/dist`가 만들어져요. 크롬 `chrome://extensions` > 개발자 모드 > 압축해제된 확장 프로그램 로드로 먼저 써 보고, 웹스토어 등록은 `docs/LEGAL.md`의 점검표를 확인한 뒤 하세요. 북마클릿 주소도 이 명령으로 다시 만들어지니 배포 전에 한 번 실행하고 커밋하세요.

### 7. 공개 전 점검
- [ ] `lib/legal.ts`의 대괄호 칸(운영자, 문의 메일, 보호책임자, 시행일) 채우고 법률 검토 받기
- [ ] Supabase SMTP 연결
- [ ] 제휴 프로그램을 쓸 거면 가입 후 `products.affiliate_url`에 넣기(검사표 점수에는 영향 없음, 약관 7조에 고지됨)
- [ ] `/c/<slug>/og` 이미지가 카카오톡·X 공유 미리보기에 뜨는지 확인

## 보안 메모
- 모든 쓰기는 서버 API → 서비스 키. RLS는 읽기만 허용해요. 숨김 검사표는 작성자·관리자만 보여요.
- POST는 같은 사이트에서 온 요청만 받아요(Origin·Sec-Fetch-Site 확인). 검사 저장은 IP당 시간당 30회.
- CSP·HSTS·frame-ancestors none 등 보안 헤더는 `next.config.ts`.
- 쇼핑몰 페이지를 서버가 긁지 않아요. 확장은 사용자가 누를 때 지금 보는 탭만 읽고, 저장 전까지 아무 데도 보내지 않아요.
