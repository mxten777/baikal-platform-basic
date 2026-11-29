# STEP 3 — 프리미엄 메인 및 공통 UI 구현 결과

- 일자: 2026-11-28 / 범위: 로컬 구현·검증 (Commit·Push·배포 **미실시**)
- 기준: `docs/REDESIGN/STEP02/` (상세 설계서 PDF + 시안 PNG 2종)
- 캡처: `screenshots/before/`(운영, 개선 전), `screenshots/after/`(로컬 구현) — PC 1440 / 모바일 390 / 375, 주요 9개 페이지 전체 + 홈 첫 화면 + 모바일 메뉴 + LAB 드롭다운
- ZIP: `STEP03_screenshots.zip` / 재현 스크립트: `tools/capture-step03.mjs`

## 1. 변경 파일

| 구분 | 파일 | 내용 |
|---|---|---|
| 토큰 | `tailwind.config.ts` | `brand.*` 색상(Navy #0B1628, Blue #2563EB, Gray #F4F6F9, Ink #334155 등), `max-w-content`(1280px) **추가만** (기존 설정 불변) |
| 공통 스타일 | `src/styles/public.css` (신규) | `.public-site` 범위 한정 타이포(52/32, 17/16, 1.7)·버튼(8px)·카드(12px)·섹션 여백·포커스·skip link·reduced-motion |
| 레이아웃 | `src/layouts/PublicLayout.tsx` | `public-site` 범위 지정, 본문 바로가기, 헤더 높이(64/72) 반영 |
| 헤더 | `src/components/layout/Header.tsx` | 국문 메뉴, 사업 문의 CTA, LAB 드롭다운(hover+키보드), 모바일 메뉴(44px 이상 터치, 딤·Esc·외부 클릭·스크롤 잠금) |
| 푸터 | `src/components/layout/Footer.tsx` | 네이비 푸터, 실제 상호·대표·주소·이메일, 기존 링크 전부 유지, SNS 글자 아이콘→명칭 링크 |
| 홈 | `src/pages/home/HomePage.tsx` + `src/components/home/*` (Hero/Business/Featured/Projects/Content/Inquiry) | 시안 구성 반영 |
| 홈(재사용) | `src/components/solution/FeaturedSolutionCard.tsx` | 라이트 톤 SafeLyn 파트너 섹션(고지문·CTA 유지) |
| 자산 | `public/images/projects/the-lit-home.jpg` | THE LIT 실제 공개 화면(운영 Storage의 공개 캡처에서 상단 출처 배너 제거·리사이즈, 59KB) |
| 메타 | `index.html` | `maximum-scale=1, user-scalable=no` 제거(확대 허용), theme-color `#0B1628` |
| 테스트 | `scripts/home-copy.test.mjs` | 새 홈 구조에 맞게 재작성(기존 문구 가드 유지) |

변경하지 않음: 관리자·AdminLayout·AI 마케팅 센터·Supabase·Edge Function·DB·package.json·문의 폼(`InquiryForm`, `inquiryService` 등 기존 미커밋 변경 그대로).

## 2. 시안 대비 구현

| 시안 요소 | 구현 | 비고 |
|---|---|---|
| 네이비 히어로 + 핵심 문구 + CTA 2개 | ✅ | H1 52/700(모바일 32/700), 강조색 라이트블루 |
| 우측 3D 비주얼 | ◑ 평면 SVG(점선 파동 + 실제 로고 패널 + 4개 사업 칩) | 시안 그래픽은 참고용이므로 복제하지 않음, 발광 배제 |
| 히어로 하단 4개 가치 띠 | ✕ 생략 | "반복 카드 배제" 지침, 사업 영역과 중복 |
| 사업 영역 4개 | ✅ | 링크: `/solutions`, `/projects`, `/services`(기존 고아 라우트 연결), `/solutions/baikal-ai-engine` |
| THE LIT 대표 프로젝트 | ✅ 실제 화면 이미지 | 기존 검증 문구(운영 배포 범위·예약/CMS 별도 검증) 유지 |
| BAIKAL AI Engine | ✅ 평면 다이어그램 | 노드는 엔진 페이지에 있는 기능만(콘텐츠 생성·문서 처리·업무 자동화·API 연동). 시안의 "데이터 분석" 제외 |
| 콘텐츠·문의 | ✅ | 빈 썸네일 대신 텍스트형 카드, 문의 CTA 밴드 |
| 헤더 메뉴 | ✅ 라벨만 시안 방식(회사소개/사업 및 솔루션/BAIKAL AI/프로젝트/콘텐츠/LAB/미디어) | **URL 전부 기존 그대로**, 검색 아이콘은 검색 기능이 없어 제외 |
| 로고 | 실제 로고 PNG 사용 | 시안의 로고는 사용하지 않음 |

## 3. 검증 결과

| 항목 | 결과 |
|---|---|
| `tsc --noEmit`, `npm run lint`(max-warnings 0), `npm run build` | 통과 |
| `scripts/*.test.mjs` | 9개 중 8개 통과 (`home-copy` 재작성 후 통과) |
| 가로 넘침(1440/390/375, 9개 페이지) | 0건 (개선 전과 동일) |
| 확대 제한 | 개선 전 전 페이지 차단 → 해제 |
| 홈 12px 이하 텍스트 | 105(PC)/119(모바일) → **0** |
| 본문 크기·행간 | PC 17px / 모바일 16px, 행간 1.7 |
| 섹션 여백 | PC 112px / 모바일 64px |
| 대비 | 본문 `#334155`/white ≈ 10:1, 버튼 white/#2563EB ≈ 5.2:1, 푸터 보조 텍스트 slate-400/#0B1628 ≈ 6:1 |
| 링크 | 홈 내 모든 내부 링크가 `App.tsx` 라우트에 존재, 기존 `/contact?solution=…`·`?type=demo` 쿼리 보존 |
| 소스 보존 | `src/features/inquiries/*` 등 기존 미커밋 변경 미수정 |

`inquiry-privacy.test.mjs` 2건 실패는 **기존부터 있던 문제**: 테스트가 `PrivacyPage.tsx`의 `fetchPrivacyPolicy`를 기대하나 현재 구현에 없음(문의/개인정보 작업 미완). 이번 변경과 무관하며 건드리지 않음.

## 4. 기존 기능 영향

- 라우트·URL·메뉴 대상 변경 없음. 문의 폼·관리자·인증·AI 엔진 영향 없음.
- 공개 스타일은 `.public-site` 범위로 한정 → 관리자·로그인 화면 비영향 (신규 CSS 규칙 전부 `.public-site` 접두).
- 공개 하위 페이지는 기존 다크 본문을 유지한 채 새 헤더/푸터만 적용됨(STEP 4 대상). 헤더 높이가 64→72px(PC)로 늘어 하위 페이지 상단 여백이 8px 증가.
- 푸터 변경: 개인 네이버 메일 제거(회사 메일만), 전화번호는 개인 휴대전화라 미게재, 사업자등록번호는 확인된 정보가 없어 미게재.

## 5. 미완료·추가 개선 사항

1. 하위 페이지(사업·제품, 프로젝트, 회사 소개, 콘텐츠, LAB, 미디어, 문의 등) 라이트/신규 토큰 적용 — STEP 4. 현재 하위 페이지 12px 미만 텍스트가 남아 있음(프로젝트 92건 등).
2. 사업자등록번호·대표 전화(공식 번호) 등 확인된 기업 정보가 제공되면 푸터에 추가 필요.
3. 히어로 비주얼은 장식용 SVG — 공식 비주얼 자산이 있으면 교체 권장. THE LIT 이미지는 3자 사이트 캡처이므로 사용 권한 확인 필요.
4. 홈에서 제거된 섹션: 제품 라인업 목록, "3단계 AI 전환", AI 프로젝트 카드 3개(→ 구축 프로젝트 목록으로 통합). 필요 시 복원 가능.
5. `/archive`("준비 중")·`/topics`는 여전히 메뉴 미연결(별도 판단).
6. 실제 기기(Samsung Internet 등) 검증은 미수행 — 기존 보정 로직은 헤더에 유지.
7. 사용자 디자인 확인 전까지 Commit·Push·배포하지 않음.
