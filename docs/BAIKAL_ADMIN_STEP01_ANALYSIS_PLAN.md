# BAIKAL Premium Admin — STEP 01 분석·구현계획

- 기준일: 2026-12-06
- 범위: 관리자 화면과 공통 관리자 UI/CSS 구조 분석, Before 캡처
- 결과: 코드·데이터·API·인증·권한·일반 홈페이지 변경 없음. 배포 없음.

## 재사용 기준

- [관리자 Framework 적용 기록](./ADMIN_FRAMEWORK_v1.0_APPLY.md), [관리자 매뉴얼](./ADMIN_MANUAL.md): 기존 메뉴·운영 흐름·권한 모델을 유지한다.
- [기존 웹사이트 디자인 시스템](./REDESIGN/STEP01/DESIGN_SYSTEM.md): 다크 네이비와 블루 액센트의 시각적 계층을 참고한다.
- [공통 스타일](../src/index.css), [공개 사이트 프리미엄 스타일](../src/styles/premium.css): 전역 스타일과 공개 페이지에 영향을 주지 않도록 관리자 전용 범위로 분리한다.
- [BAIKAL Signature Edition 디자인 규격](../../baikal_step08/BAIKAL_SIGNATURE_FINAL_PACKAGE/05_%EB%94%94%EC%9E%90%EC%9D%B8_%EC%83%81%EC%84%B8%EA%B7%9C%EA%B2%A9.md): Navy `#06172D`, Deep Navy `#041022`, Platinum `#E3E8EF`, Gold `#D5B47B`; 한글 SUIT, 영문 Manrope; 4px 간격 체계와 반응형 기준을 재사용한다.

## 현재 관리자 UI

- 관리자 셸은 좌측 256px 내비게이션과 스크롤형 본문으로 구성되며, 작은 화면은 기존 메뉴 드로어를 사용한다.
- 현재 배경은 `#080808`/`#0a0a0a`, 밝은 텍스트·블루 상태 강조·반투명 경계선이다. 전역 기본 서체는 Pretendard이며 공개 스타일에 Manrope가 선언돼 있다.
- [AdminLayout](../src/layouts/AdminLayout.tsx)은 메뉴·로그아웃·반응형 셸을, [AdminDashboard](../src/pages/admin/AdminDashboard.tsx)은 오늘 현황·주요 현황·빠른 작업·최근 활동을 담당한다. 카드와 메뉴는 페이지별 Tailwind 유틸리티를 사용하고, 입력창은 [공통 `.admin-input`](../src/index.css) 클래스를 공유한다.
- 대시보드의 작은 보조 라벨(10px), 낮은 텍스트 불투명도, 넓은 카드 여백과 여러 radius가 혼재되어 정보 위계·가독성·밀도 조정 여지가 있다.

## 확정 디자인 방향

| 항목 | STEP 02 관리자 전용 기준 |
|---|---|
| 색상 | 기본 배경 Deep Navy `#041022`, 사이드바 Navy `#06172D`, 카드 계층은 두 네이비의 명도 차이로 표현. 주요 텍스트 Platinum `#E3E8EF`, 보조 텍스트는 읽기 쉬운 명도로 상향, Gold `#D5B47B`는 선택·핵심 강조에 절제해 사용. 성공·경고·오류는 기존 의미색을 유지한다. |
| 서체 | 한글 SUIT 400/500/600/700, 영문·숫자 Manrope 500/600/700. 로드된 폰트와 한글 fallback을 브라우저에서 확인한다. |
| 크기·행간·자간 | Signature 위계(H1 44/34/28px, H2 36/30/26px, H3 24/22/20px, 본문 17/16/16px)를 기준으로 관리자 밀도에 맞춰 적용. 본문 행간 1.65, 제목 1.3, 제목 자간 -0.025em. UI 라벨은 14px 미만 사용을 피하고 보조 정보 대비를 높인다. |
| 여백·밀도 | 4px 기반 간격. 콘텐츠 최대폭 1280px, 화면 좌우 여백 PC 48px / Tablet 32px / Mobile 20px. 통계·테이블은 운영 업무에 맞게 간격을 압축하되 제목·그룹 간 위계는 유지한다. |
| 테이블·카드 | 얇은 경계선과 명확한 열/행 구분, 과한 그림자 금지. 카드 radius 12px 이하. Mobile에서 핵심 데이터는 숨기지 않고 줄바꿈 또는 가로 스크롤로 보존한다. |
| 버튼·입력창 | 주요 버튼 높이 48px 이상, radius 24px. 입력창은 터치 가능한 높이와 명시적인 포커스·오류 상태를 제공한다. 기존 동작·검증은 변경하지 않는다. |
| 메뉴 | 기존 메뉴 구조, 활성 경로, 드로어 동작을 유지하면서 대비·간격·선택 표시만 통일한다. |

## 구현 범위 및 제외

- 다음 단계의 변경 후보: `src/layouts/AdminLayout.tsx`, 관리자 전용 `src/styles/admin.css`, 시각 클래스 조정이 필요한 `src/pages/admin/**/*.tsx`.
- 관리자 루트에 스타일을 격리해 공개 페이지와 기존 전역 UI에 영향을 주지 않는다. 필요 시 공통 입력 스타일도 관리자 스코프 안에서만 보정한다.
- 메뉴·라우트, 데이터·API·쿼리, 인증·권한, 폼 제출 및 운영 기능은 변경하지 않는다. 일반 홈페이지, 배포, DB 변경도 제외한다.
- STEP 01은 분석 및 캡처만 완료했다. 실제 코드 수정과 기능 회귀 검증은 수행하지 않았다.

## Before 캡처

- 원본: `https://www.baikalsys.kr/admin` 대시보드, 2026-12-06
- 캡처: 각 기기 기준 뷰포트 PNG
  - PC: 1440 × 900
  - Tablet: 834 × 1112
  - Mobile: 390 × 844
- ZIP: `docs/BAIKAL_ADMIN_STEP01_BEFORE_CAPTURE.zip` (PC.png, Tablet.png, Mobile.png)
