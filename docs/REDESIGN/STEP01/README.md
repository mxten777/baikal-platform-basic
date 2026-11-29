# STEP 1 — 기존 홈페이지 UI·UX 정밀 진단

- 진단일: 2026-11-28 / 대상: https://www.baikalsys.kr (운영, 정적 SPA) / 소스: `baikal_platform_basic` (main)
- 이번 단계는 **분석 전용**. `src/`·설정·패키지·DB·관리자·AI 엔진 변경 없음, Commit/Push/배포 없음, OpenAI 호출 없음.
- 캡처 도구: 시스템 Chrome 헤드리스 + CDP 직접 호출 (`tools/capture.mjs`, 패키지 설치 없음)

## 문서 구성

| 파일 | 내용 |
|---|---|
| [README.md](./README.md) | 요약 보고 (본 문서) |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | 색상·서체·간격·컴포넌트·반응형 분석 + 장점/문제점/유지/개선 |
| [SCREENS.md](./SCREENS.md) | 라우트 맵, 화면별 캡처·개선 필요 사항 |
| [SOURCE_MAP.md](./SOURCE_MAP.md) | 디자인 관련 소스 파일 지도 |
| `screenshots/` | PC 1440px / 모바일 390px 전체 캡처 (PNG 43장 + `_capture_result.json` 측정값) |
| `STEP01_screenshots.zip` | 캡처 ZIP (ChatGPT 검토용) |
| `tools/capture.mjs` | 동일 조건 재캡처용 스크립트 (STEP 이후 Before/After 비교용) |

## 핵심 요약

**현황** — 다크 테마(#080808 / 네이비 #0a1628) + Pretendard + 블루 액센트의 "개발자 포트폴리오형" 사이트. 기능·구조는 안정적(모바일 가로 넘침 0건, 이미지 깨짐 0건, 페이지당 H1 1개)이나, 홈은 **"AI 업무시스템 구축 SI"**, 서브페이지는 **"AI 개발 블로그/플랫폼"**, 푸터는 **"AI Platform Company"** 로 메시지·톤이 갈라져 **프리미엄 기업 사이트로서의 신뢰감·일관성이 부족**.

**Top 개선 과제**
1. 브랜드 메시지·IA 통일 — 메뉴 `PRODUCTS/PORTFOLIO/LAB/CONTENTS/MEDIA/ABOUT` 중 콘텐츠성 메뉴 3~4개가 중복, `서비스(/services)`·`문의` 동선 부재.
2. 디자인 토큰 부재 — 배경색 하드코딩(`bg-[#…]` 45곳), 홈(네이비) vs 서브(블랙+grid) 이중 팔레트, 버튼·카드 radius 혼재(full/2xl/xl/md).
3. 타이포 스케일 불일치 — 홈 H1 64px/700 vs 서브 H1 최대 96px/900 + 애니메이션 그라디언트 텍스트.
4. 가독성 — `text-white/15~40` 133곳, 10~11px 텍스트 40여 곳(명도 대비 미달 가능), 푸터·내비 비활성 텍스트가 특히 흐림.
5. 신뢰 요소 부족 — 푸터에 상호·대표·사업자정보·전화·주소 없음(개인 이메일 노출), 고객사/수치/인증 없음, 아이콘이 이모지, SNS가 2글자 원형.
6. 빈 상태·미완성 노출 — 콘텐츠/랩 카드의 빈 네이비 썸네일, `/archive`(준비 중), 미디어 "(예정)", 명함 이미지 자산 노출.

**유지 대상** — 다크+네이비 톤, Pretendard, 블루 액센트, 홈 히어로의 좌측 정렬 카피+우측 Selected Projects 구조, THE LIT 대표 사례 블록, SafeLyn 파트너 고지문, 1280px 컨테이너, 라우트 구조·lazy loading·SEO/구조화 데이터, 관리자 분리 구조.

**주의(소스/운영 불일치)** — 운영 `/contact`는 이메일 안내형(구 버전)이며, 로컬 작업 트리에는 미커밋 변경(`InquiryForm.tsx`, `inquiryService.ts` 등 문의 폼)이 있음. 문의 페이지 디자인 개선(STEP 2 이후) 시 이 작업과 충돌하지 않도록 범위 확인 필요. 이번 단계에서 해당 파일은 건드리지 않음.

## 산출물 위치

- 문서: `C:\baikal_platform\baikal_platform_basic\docs\REDESIGN\STEP01\`
- 캡처 ZIP: `C:\baikal_platform\baikal_platform_basic\docs\REDESIGN\STEP01\STEP01_screenshots.zip`
