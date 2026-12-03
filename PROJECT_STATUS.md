# PROJECT STATUS — 바이칼 홈페이지 리디자인

기준일: 2026-11-29 · 운영: https://www.baikalsys.kr

## STEP 11 배포 전 검증 (2026-12-03)

- STEP 8~10 변경은 `step08-premium-design` 작업트리에서 검증했습니다.
- TypeScript, lint, build 통과. 전체 회귀 151건 중 149건 통과: 문의 개인정보 테스트 2건은 기존 운영 기준의 미연결 접수형 화면을 요구하는 기존 실패입니다.
- HOME 테스트 2건은 THE LIT와 사업 영역의 이동에 맞게 수정했고, HOME 테스트 3건 모두 통과했습니다.
- 로컬에서 9개 주요 공개 페이지를 1440·768·390px로 확인했습니다. 가로 넘침과 깨진 이미지가 없고 폰트 로딩을 확인했습니다. 모바일 메뉴, 프로젝트 검색 및 이메일 문의 링크도 확인했습니다.
- 운영 관리자 로그인 후 대시보드 및 주요 관리 화면과 AI 콘텐츠 화면의 읽기 접근을 확인했습니다. 데이터 변경이나 유료 AI 호출은 수행하지 않았습니다.
- 공개 실험 상세는 공개 데이터 부재로 미검증입니다. 운영 배포 후 별도 검증이 필요합니다.
- 원래 작업트리의 문의 기능 변경은 포함하지 않습니다.

## 진행 현황

| STEP | 내용 | 상태 | 산출물 |
|---|---|---|---|
| 1 | 현황·화면·디자인 시스템 분석 | 완료 | `docs/REDESIGN/STEP01/` |
| 2 | UI/UX 디자인 보드 | 완료 | `docs/REDESIGN/STEP02/` |
| 3 | 공개 디자인 토큰(`tailwind.config.ts`, `src/styles/public.css`) | 완료 | `docs/REDESIGN/STEP03/` |
| 4 | 공개 페이지 통합·비주얼 개선 | 완료 | `docs/REDESIGN/STEP04/` |
| 5 | 최종 디자인 보완 7개 항목 | 완료 | `docs/REDESIGN/FINAL/README.md` |
| 6 | 검증·Commit·Push·운영 배포 | 완료 | 아래 배포 상태 |

## STEP 6 배포 기록

- 디자인 커밋 `8289bae` (`feat: refine public homepage design (STEP 3-5)`).
- 당시 로컬과 원격 `main` SHA가 일치했습니다.
- 당시 Vercel Production 배포의 Git 커밋은 `8289bae`였습니다. 별칭은 `www.baikalsys.kr`·`baikalsys.kr`입니다.
- 운영 CSS 번들이 로컬 빌드와 같고 신규 이미지(`/images/brand/*.webp`)도 서빙됩니다. 주요 공개 URL과 `/admin/login`은 모두 200입니다.

## 검증

- `tsc --noEmit`, `npm run lint`, `npm run build` 통과 (작업트리와 배포 커밋 격리 worktree 모두).
- 테스트는 배포 커밋 기준 151개 중 149개 통과입니다. 실패 2건은 아래 잔여 사항 1번입니다.
- PC 1440px, 모바일 390px·375px 화면에서 24개 URL을 검증했습니다. 가로 넘침과 깨진 이미지는 없습니다.

## 잔여 사항

1. `scripts/inquiry-privacy.test.mjs` 2건 실패는 커밋 `2b0e8aa`부터 이어진 기존 실패입니다. 아직 연결되지 않은 접수형 개인정보 화면 기준 테스트이며 운영 영향은 없습니다.
2. 문의 접수 폼(`InquiryForm`)과 선택정보 동의, Supabase 문의 처리 변경은 커밋하지 않고 작업트리에 보존 중입니다. 개인정보 법무 승인(`docs/STEP_8*`) 이후 별도 단계에서 처리합니다.
3. THE LIT 화면 이미지는 사용 권한이 확인될 때까지 보류합니다 (`public/images/projects/`는 미추적).
4. Samsung Internet 등 실제 기기 검증은 별도로 필요합니다. 자동 검증은 헤드리스 Chrome 에뮬레이션 기준입니다.
