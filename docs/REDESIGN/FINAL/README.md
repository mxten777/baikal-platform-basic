# 최종 보고 — STEP 5 보완 및 STEP 6 배포

- 기준일: 2026-11-29
- 디자인 커밋: `8289bae` (원격 `main`, Vercel Production 배포 커밋과 일치)
- 운영: https://www.baikalsys.kr

## STEP 5 보완 항목 결과

| # | 항목 | 결과 | 근거 |
|---|---|---|---|
| 1 | 히어로 이미지 오버레이 완화·선명도 | 완료 | 데스크톱에서 오른쪽 오버레이를 투명하게 풀고 왼쪽 그라디언트로 텍스트 대비 유지 (`HeroSection.tsx`). `comparison/01`, `02` |
| 2 | 사업 소개 영역 여백 축소 | 완료 | 섹션·카드 간격 축소. 홈 높이 PC 5,297→5,185px. `comparison/03`, `04` |
| 3 | 헤더 로고 10~15% 확대 | 완료 | 로고 가로폭 PC 88→100px(+14%), 모바일 80→88px(+10%) |
| 4 | 빈 네이비 썸네일 → 텍스트 중심 카드 | 완료 | 썸네일이 없는 `ContentCard`를 텍스트 카드로 변경. `comparison/05`, `06` |
| 5 | 상세 페이지 검은 좌우 배경 통일 | 완료 | 콘텐츠·LAB·프로젝트·토픽·아카이브 상세 모두 공통 밝은 배경. 좌측 가장자리 어두운 띠 검사에서 푸터·네이비 히어로 외 없음. `comparison/07` |
| 6 | 모바일 푸터 중복 여백·배치 | 완료 | SNS 3열 그리드, 링크 열 2단 배치. 모바일 페이지 높이 약 220px 감소. `comparison/08` |
| 7 | 375px 사업 카드 단어 줄바꿈 | 완료 | `break-keep`·균형 줄바꿈 적용, "AI 마케팅 솔루션" 한 줄 표시 |

## 검증

| 항목 | 결과 |
|---|---|
| `npx tsc --noEmit` | 통과 |
| `npm run lint` | 통과 (경고 0) |
| `npm run build` | 통과 |
| 배포 커밋만 격리 worktree에서 검증 (tsc·lint·build·테스트) | 통과 |
| `node --test scripts/*.test.mjs` | 배포 커밋 기준 151개 중 149개 통과 |
| 화면 검증 | 24개 공개 URL × PC 1440 / 모바일 390 / 375 = 72개. 가로 넘침·깨진 이미지 0건, H1 PC 44px·모바일 30px |
| 운영 화면 확인 | 홈·콘텐츠 허브·콘텐츠 상세·프로젝트 상세·문의·토픽 상세를 3개 화면 크기에서 확인. 넘침·깨진 이미지 없음. `production-check/` |
| 운영 URL 응답 | `/`, `/about`, `/solutions`, `/projects`, `/content`, `/lab/articles`, `/media`, `/contact`, `/privacy`, `/solutions/baikal-ai-engine`, `/admin/login` 모두 200 |

### 기존 개인정보 테스트 실패 2건

`scripts/inquiry-privacy.test.mjs`의 2건은 STEP 5 이전 커밋 `2b0e8aa`에서도 동일하게 실패합니다.

- 테스트가 아직 구현되지 않은 접수형 `PrivacyPage`(`fetchPrivacyPolicy()`)를 기대합니다.
- 운영 영향 없음:
  - `InquiryForm`은 어디에서도 import되지 않아 운영 화면에 연결되어 있지 않습니다.
  - 운영 개인정보 페이지는 이메일 문의 안내입니다. 책임자와 열람·정정·삭제 요청 이메일 문구는 그대로이고 이번 변경은 스타일뿐입니다.

## 보존·제외 범위

- 문의 접수 폼 및 개인정보 동의 변경분(`InquiryForm.tsx`, `inquiryService.ts`, `supabase/`, `scripts/inquiries.test.mjs`, `scripts/inquiry-readiness.test.mjs`, `docs/CONTACT_*`, `docs/STEP_8*`)은 커밋·배포하지 않고 작업트리에 그대로 보존했습니다.
- `ContactPage.tsx`는 아이콘·그리드 같은 표현 변경뿐이라 디자인 커밋에 포함했습니다.
- 관리자·AI 마케팅 관리센터·AI Engine·Supabase·Edge Function·DB는 변경하지 않았고, 패키지 추가와 OpenAI API 호출도 없습니다.
- `public/images/projects/the-lit-home.jpg`는 사용 권한이 확인되지 않아 코드에서 참조하지 않으며 커밋하지 않았습니다.

## 산출물

- `screenshots/{pc1440,m390,m375}/`: 최종 화면 (24개 URL, 홈 첫 화면, 모바일 메뉴)
- `comparison/`: STEP 4 대비 8개 비교 이미지
- `production-check/`: 운영 사이트 확인 화면
- `STEP_FINAL_screenshots.zip`: 위 전체. 용량(약 38MB) 때문에 로컬 보관이며 Git에는 올리지 않았습니다.
- 재현: `node docs/REDESIGN/STEP04/tools/capture-step04.mjs <baseUrl> <outDir> [route,...]`
