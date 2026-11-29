# 기존 디자인 시스템 분석

> 측정 기준: 운영 사이트 computed style(1440 / 390px) + 소스 grep. 수치 원본은 `screenshots/_capture_result.json`.

## 1. 색상

| 구분 | 값 | 사용처 | 비고 |
|---|---|---|---|
| 베이스 블랙 | `#080808` | body, 헤더, 푸터, 서브페이지 배경 (32곳) | |
| 네이비 A | `#0a1628` | 홈 히어로·홀수 섹션 | 홈 전용 |
| 네이비 B | `#08111f` | 홈 짝수 섹션 | 홈 전용, A와 구분 거의 불가 |
| 카드 네이비 | `#0d1b30` | ProjectCard | 글래스카드(white/3%)와 별개 |
| 액센트 | blue-500 `#3b82f6` / blue-400 | CTA, 라벨, 링크 (100회 이상) | |
| 제품별 색 | emerald·amber·purple·pink 등 41회 | SafeLyn(#10b981), THE LIT 등 | 브랜드 팔레트로 정리 안 됨 |
| 텍스트 | white, white/85~/15 | 본문 white/40~60, 보조 /15~/35 | `text-white/15~40` **133회** |
| 경계 | `rgba(255,255,255,.04~.10)` | 카드·헤더·푸터 | |

- `index.css`에 `--color-bg/surface/accent` CSS 변수가 있으나 **어디에서도 사용되지 않음**, `tailwind.config.ts`에 색상 토큰 없음 → 하드코딩 `bg-[#…]` 45곳.
- 로고는 흰색 PNG(`/images/baikal_logo_white.png`), `theme-color`는 `#1e3a8a`(실제 배경과 불일치).

## 2. 서체·크기·굵기·행간·자간

- 폰트: **Pretendard** (jsdelivr CDN, `index.css` `@import` — 렌더 차단 가능), mono는 JetBrains Mono 선언만 있고 미로딩.
- 렌더링: `-webkit-font-smoothing: antialiased`.

| 요소 | PC(1440) | 모바일(390) | 굵기 | 행간 | 자간 |
|---|---|---|---|---|---|
| 홈 H1 | 64px (`clamp(2rem,4.6vw,4rem)`) | 32px | 700 | 1.2 | -0.02em |
| 서브페이지 H1 | `clamp(2.5rem,6vw,6rem)` 최대 96px | 40px 내외 | **900** | 1.1 | -0.02em |
| 솔루션 상세 H1 | `clamp(2.8rem,7vw,7rem)` 최대 112px | | 900 | 1.05~1.1 | -0.02em |
| 상세글 H1 | `clamp(1.8rem,3.5vw,3rem)` | | 900 | 1.2 | -0.02em |
| 홈 H2 | 30px | 24px | 700 | 36px(1.2) | -0.025em |
| 홈 H3(대표사례) | 36px | 30px | 700 | 1.1 | -0.01em |
| 본문(히어로 리드) | 18px | 16px | 400 | relaxed(1.625) | 0 |
| 카드 본문 | 14px (`text-sm`) | 14px | 400 | relaxed | 0 |
| 섹션 라벨 `.section-label` | 12px | 12px | 600 | 16px | **0.2em**, 영문 대문자 |
| 내비/버튼 라벨 | 11px | 11px | 600 | | 0.18em / widest |

- 문단 간격은 Tailwind `mt-*` 개별 지정(체계 없음). 한글 줄바꿈 `break-keep`은 16곳만 적용 → 홈 H1이 PC에서 4줄로 꺾이며 "설계 / 전문성으로," 처럼 어색하게 분리됨(col-span-7 폭 제한 영향).
- **스케일 문제**: 홈(64/700)과 서브(96/900)의 위계가 달라 페이지 이동 시 톤이 바뀜. `gradient-text`(애니메이션 그라디언트) 8곳이 H1에 반복돼 "프리미엄"보다 "스타트업 랜딩" 인상.
- **소형 텍스트**: `text-[10px]` 19곳, `text-[11px]` 21곳, `text-xs` 75곳. 측정상 12px 미만 말단 텍스트가 `/projects` 78개, `/solutions` 28개, 홈 21개.

## 3. 레이아웃·여백

- 컨테이너: `max-w-7xl`(1280px) 33곳 + 좌우 패딩 `px-4/5/6/8` 혼재. 좁은 페이지는 768(contact·privacy), 896(archive), 1024(project detail), 672(solution detail 본문)로 제각각.
- 섹션 세로 여백: 홈 `py-20 sm:py-28`(모바일 80 / PC 112px) 반복, 서브 `py-16/20/24/28` 혼재. 히어로 상단 `pt-32~44`.
- 홈 길이: PC 6,447px / 모바일 9,210px (9개 섹션). 섹션이 모두 비슷한 비중이라 강약이 없음.
- 홈 히어로: `-mt-[100px]`로 헤더 아래까지 확장, 우측 컬럼이 하단 정렬(`lg:items-end`)이라 PC 첫 화면 우측 상단이 비고, 히어로 하단에 큰 빈 영역이 남음.
- 그리드: 프로젝트 4열(PC) / 1열(모바일), 콘텐츠 3열, 제품 2열(마지막 홀수 카드가 외톨이).

## 4. 헤더 · 푸터

**헤더** (`Header.tsx`)
- 고정 64px, `#080808`, 스크롤 시 blur. 메뉴: PRODUCTS / PORTFOLIO / LAB(드롭다운 4) / CONTENTS / MEDIA / ABOUT, 우측 `문의하기` 아웃라인 pill.
- 문제: 영문 대문자 11px·자간 0.18em·비활성 `white/40`으로 가독성/클릭성 낮음, CTA가 아웃라인이라 주 전환 동선이 약함, 드롭다운 hover 전용(키보드·터치 접근성 취약), 모바일 햄버거가 인라인 스타일 + Samsung Internet 보정 JS(scroll/touchmove RAF)로 구현되어 유지보수 부담, 모바일 메뉴 항목 11px, 메뉴 열림 시 배경 딤/외부 클릭 닫기 없음.
- 한글 사이트인데 메뉴만 영문 → 서비스 정체성 전달력 약함. `/services`, `/topics`, `/archive`는 메뉴·푸터 어디에도 연결 없음(고아 라우트).

**푸터** (`Footer.tsx`)
- 브랜드 문구 + SNS 6개(`X YT IG TH NB FB` 2글자 원형) + 링크 3열(Products/Company/Contact) + 저작권.
- 문제: 텍스트 `white/35`·`/20`로 대비 낮음, 상호·대표자·사업자등록번호·주소·전화 등 **기업 신뢰 정보 없음**(개인 네이버 메일 노출), 라벨 10px, 아이콘 대신 글자, Products 링크가 `/contact?solution=…`로 섞임(혼동 가능).

## 5. 카드 · 버튼

| 컴포넌트 | 스타일 | 문제 |
|---|---|---|
| ProjectCard | `rounded-xl`, 배경 `#0d1b30`, 카테고리 11px, 제목 white/85, 기술태그, → 화살표 | 태그·보조텍스트 white/20~40 |
| ContentCard | 상단 썸네일 영역 + 본문 | 썸네일 없는 항목은 **빈 네이비 블록**이 카드 절반 차지(콘텐츠·랩 목록) |
| glass-card | white/3% + blur, hover `translateY(-4px)` + 큰 그림자 | `rounded-2xl`, 위 카드들과 반경·색 불일치 |
| FeaturedSolutionCard | 제품 색 글로우 | SafeLyn 상세 히어로 글로우가 과도하게 강함 |
| 버튼 | ① 홈: blue-500 `rounded-md` ② 서브: 흰 배경 `rounded-full` ③ 아웃라인 `rounded-full`/`rounded-md` | **주 CTA 3종 혼재**, 라벨 "구축 상담 문의 / 문의하기 / 도입 문의 / 무료 상담 신청 / 이메일로 문의하기" 5종 |
| 아이콘 | 이모지(🛡️ 🖼️ ⚡ 🔍 …) | 플랫폼별 렌더 상이, 프리미엄 톤 저해 (lucide-react는 설치돼 있으나 공개 페이지에서는 AboutPage 1곳만 사용) |

- radius 사용: `rounded-full` 79 / `2xl` 48 / `xl` 13 / `md` 16 → 규칙 없음.

## 6. 모바일 반응형

- 측정 결과 전 페이지 **가로 넘침 없음**, 깨진 이미지 없음. 브레이크포인트는 Tailwind 기본(sm/md/lg), 모바일 감지는 `matchMedia(767px)` JS + CSS 혼용.
- 뷰포트 메타 `maximum-scale=1, user-scalable=no` → **확대 불가(접근성 문제)**.
- 모바일 길이: 홈 9,210px, `/content` 8,318px(빈 썸네일·영상 카드 단일 열), 프로젝트 상세 6,128px.
- 터치 타깃: 내비/푸터 링크 높이 24~28px 요소 다수(측정 휴리스틱, 인라인 링크 포함).
- 홈 모바일 첫 화면은 H1 → CTA 2개 → Selected Projects까지 노출되어 구성은 양호.

## 7. 장점 · 문제점 · 유지 · 개선

| 구분 | 내용 |
|---|---|
| **장점** | 다크 네이비 톤으로 기술 기업 이미지 확보 / 홈 히어로 카피 구조(리드→CTA→사례 목록)가 명확 / THE LIT·SafeLyn 사례 블록으로 실적 제시 / SafeLyn 파트너 고지로 법적 리스크 관리 / 모바일 가로 넘침·깨진 이미지 0 / lazy loading·SEOHead·구조화 데이터 / 관리자 레이아웃 분리 |
| **문제점** | 메시지·IA 불일치 / 토큰 부재(색·radius·버튼) / H1 위계 불일치·그라디언트 남용 / 저대비 텍스트·10~11px 과다 / 푸터 신뢰 정보 부재 / 이모지 아이콘 / 빈 썸네일·준비 중 페이지 / 확대 금지 뷰포트 / 고아 라우트 / 폰트 CDN `@import` |
| **유지 대상** | 다크 네이비 톤, Pretendard, 블루 액센트, 히어로 카피 구조, Selected Projects 리스트, THE LIT 대표 사례, 파트너 고지문, 1280 컨테이너, 라우팅·SEO·lazy loading, 기능 전체(프로젝트/콘텐츠/랩/미디어/문의) |
| **개선 대상** | 디자인 토큰 도입 / 타이포 스케일 단일화 / CTA·버튼·카드 규격 통일 / 대비·최소 폰트 상향 / 헤더 CTA 강화 + 국문 메뉴 재구성 / 푸터 기업정보 / 아이콘 체계 / 빈 상태 처리 / 섹션 리듬·여백 / 모바일 메뉴·확대 허용 |
