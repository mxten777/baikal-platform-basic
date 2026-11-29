# 디자인 관련 소스 파일 지도 (읽기 전용 분석, 수정 없음)

## 공통 스타일·설정
| 파일 | 역할 | 비고 |
|---|---|---|
| `src/index.css` | Pretendard `@import`, CSS 변수(미사용), 컴포넌트 클래스(`.section-label`, `.gradient-text`, `.glass-card`, `.stat-card`, `.grid-bg`, `.prose-content`, `.reveal*`, `.skeleton`, 키프레임 다수), 햄버거 미디어쿼리 | `.admin-input`은 관리자용 |
| `tailwind.config.ts` | Pretendard/JetBrains 폰트, `hero-glow`, fade 애니메이션, typography `invert` | **색상·spacing·fontSize·radius 토큰 없음** |
| `postcss.config.js`, `vite.config.ts` | Tailwind 3.4 / Vite 5 빌드 | 변경 불필요 |
| `index.html` | viewport(`user-scalable=no`), `theme-color #1e3a8a`, `lang=ko class=dark` | 접근성·메타 개선 대상 |

## 레이아웃·컴포넌트
| 파일 | 역할 |
|---|---|
| `src/layouts/PublicLayout.tsx` | Header + `main.pt-[64px]` + Footer |
| `src/components/layout/Header.tsx` | 내비(데이터 배열 `nav`), LAB 드롭다운, 모바일 햄버거(인라인 스타일, Samsung 보정) |
| `src/components/layout/Footer.tsx` | 브랜드/SNS/링크 3열 |
| `src/components/project/ProjectCard.tsx` | 프로젝트 카드 (`#0d1b30`) |
| `src/components/content/ContentCard.tsx` | 콘텐츠 카드 (썸네일 영역) |
| `src/components/solution/FeaturedSolutionCard.tsx`, `src/lib/solutions.ts` | 솔루션 카드·데이터(SafeLyn, accent_hex, partner_note) |
| `src/components/seo/SEOHead.tsx`, `src/lib/constants.ts` | SEO·사이트 상수 |
| `src/utils/cn.ts` | clsx + tailwind-merge (공통 컴포넌트 추출 시 활용 가능) |

공통 UI 프리미티브(Button, Section, Container, PageHero, Card)는 **존재하지 않고** 각 페이지가 클래스 문자열을 직접 반복 → 리디자인 시 가장 큰 수정 비용 요인.

## 페이지 (공개)
`src/pages/home/HomePage.tsx`(485줄, 섹션 9개·`useScrollReveal`), `solutions/SolutionsPage.tsx`, `SolutionDetailPage.tsx`, `BaikalAIEnginePage.tsx`(345줄), `projects/ProjectListPage.tsx`, `ProjectDetailPage.tsx`, `lab/ArticleListPage.tsx`, `ArticleDetailPage.tsx`, `content/ContentHubPage.tsx`, `media/MediaPage.tsx`, `about/AboutPage.tsx`, `services/ServicesPage.tsx`, `contact/ContactPage.tsx`, `privacy/PrivacyPage.tsx`, `topics/*`, `archive/ArchiveYearPage.tsx`

## 변경 금지 영역 (이번 프로젝트 제한 사항)
`src/pages/admin/**`, `src/layouts/AdminLayout.tsx`(관리자·AI 마케팅 관리센터), `src/features/ai-content/**`, `src/lib/supabase.ts`, `supabase/**`, `package.json`(패키지 추가 금지).
문의 관련(`src/features/inquiries/**`, `ContactPage.tsx`)은 로컬에 미커밋 변경이 있어 STEP 2 이전에 범위 확인 필요.

## 리디자인 시 영향 예상 (참고)
1. 토큰: `tailwind.config.ts` + `index.css` → 영향 전 페이지
2. 공통: Header / Footer / PublicLayout → 전 페이지
3. 카드·버튼·히어로 공통화 → ProjectCard, ContentCard, 각 페이지 히어로
4. 홈 → 최우선 개별 설계 대상
