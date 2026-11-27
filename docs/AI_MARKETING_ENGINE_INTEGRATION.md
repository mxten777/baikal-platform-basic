# AI Marketing Engine Integration

## 1. 전체 호출 흐름

```
관리자 브라우저
  │  Authorization: Bearer <사용자 access_token>
  │  POST /functions/v1/generate-marketing
  ▼
Supabase Edge Function (generate-marketing)
  │  1. CORS / OPTIONS 처리
  │  2. supabase.auth.getUser(token) 로 사용자 JWT 검증 → 없으면 401
  │  3. app_metadata.role (또는 user_metadata.role) === 'admin' 확인 → 아니면 403
  │  4. 요청 Body 검증 (source_content, channel 필수, audience/product_name/content_kind 선택)
  │  X-API-Key: BAIKAL_AI_API_KEY
  │  POST /marketing/generate
  ▼
BAIKAL AI Engine (Railway)
  │  FastAPI + OpenAI Provider
  │  마케팅 프롬프트 → LLM 호출
  ▼
Edge Function → 관리자 브라우저 (JSON 응답 전달)
```

---

## 2. BAIKAL AI Engine Endpoint

| 항목 | 값 |
|---|---|
| Method | `POST` |
| Path | `/marketing/generate` |
| 인증 | `X-API-Key: <BAIKAL_AI_API_KEY>` |

---

## 3. 필요한 Supabase Secrets

| Secret 이름 | 설명 |
|---|---|
| `BAIKAL_AI_URL` | Railway 배포 URL (예: `https://xxx.railway.app`) |
| `BAIKAL_AI_API_KEY` | BAIKAL AI Engine X-API-Key 값 |

---

## 4. Request / Response 규격

### Request Body

```json
{
  "source_content": "원본 콘텐츠 (필수, 1~10000자)",
  "channel": "instagram",
  "purpose": "promotion",
  "tone": "professional",
  "language": "ko",
  "brand": "BAIKAL",
  "audience": "B2B 구매 담당자",
  "additional_instruction": "",
  "product_name": "제품명 (제품소개 유형의 기존 제목)",
  "content_kind": "product"
}
```

| 필드 | 필수 | 기본값 | 허용값 |
|---|---|---|---|
| `source_content` | ✅ | — | 문자열 |
| `channel` | ✅ | — | `instagram` \| `threads` \| `naver_blog` \| `website` \| `press_release` \| `reels` |
| `purpose` | ❌ | `promotion` | 문자열 |
| `tone` | ❌ | `professional` | 문자열 |
| `language` | ❌ | `ko` | 문자열 |
| `brand` | ❌ | `BAIKAL` | 문자열 |
| `audience` | ❌ | 생략 | 대상 고객 문자열, 최대 200 Unicode 코드 포인트 |
| `additional_instruction` | ❌ | `""` | 문자열, 최대 1,000 Unicode 코드 포인트 |
| `product_name` | ❌ | 생략 | `null` 또는 공백이 아닌 문자열, 입력값 최대 200 Unicode 코드 포인트, 앞뒤 공백 제거 |
| `content_kind` | ❌ | 생략 | `null` 또는 공백이 아닌 자유 문자열, 입력값 최대 200 Unicode 코드 포인트, 앞뒤 공백 제거 |

### STEP 6 — 플랫폼/엔진 책임 분리

- 관리자 요청은 모든 유형에 `content_kind`를 전달하고, `product` 유형에만 기존 제목을
  앞뒤 공백 제거 후 `product_name`으로 전달한다. 별도 제품명 입력이나 DB 필드는 추가하지 않는다.
- 유형을 `additional_instruction` 텍스트로 중복 전달하지 않는다. 외부 호출자의 추가 지시는
  원문 그대로 전달하며 기존 문자열 검증과 1,000자 제한은 유지한다. 관리자 UI의 선택 입력도
  같은 필드로 엔진 프롬프트까지 전달한다.
- 관리자에서 기존 Blog 콘텐츠를 선택하면 제목·요약과 사용 가능한 본문을 원본으로 전달한다.
  목록 조회에 DB의 `body`를 포함하며, 본문이 없거나 공백뿐인 RSS 콘텐츠는 화면과
  `source_content`에 요약 기반(전체 원문 없음)임을 표시한다. RSS 원문 추가 수집은 하지 않는다.
  Blog·프로젝트 목록 조회 오류는 실제 빈 목록과 구분하여 화면에 표시한다.
- 새 선택 필드가 생략되거나 `null`인 기존 요청도 허용한다. 엔진 STEP 5의 기존 프롬프트
  분기를 그대로 사용하며 Edge에서 유형을 추정하거나 기본 상품명을 주입하지 않는다.
- `reels`는 기존대로 엔진 요청에서 `channel: "instagram"`과
  `output_format: "reels_script"`로 변환한다. 엔진 모델이 선택 컨텍스트와 대본 형식을 수용하고
  Reels 대본 규칙을 적용한다. 응답은 수정 없이 전달하고 저장 채널은 `reels`로 유지한다.
- JWT, 관리자 역할 판정, CORS, 기존 기본값과 오류/성공 응답 구조는 유지한다.
  429는 자동 재시도하지 않고 오류를 반환한다.
- 기존 Instagram·Threads·네이버 블로그 요청과 Reels 변환은 유지한다. `website`와
  `press_release`는 채널명을 그대로 엔진에 전달하며, `audience`가 입력된 경우에만
  공백을 정리해 선택 필드로 전달한다. 브랜드 입력 기본값은 `BAIKAL`이며 다른 브랜드도 허용한다.
- 저장은 기존 `ai_contents`의 제목·유형과 `ai_content_outputs`의 `draft` 상태를 사용한다.
  생성 성공은 사실성 검증·승인 성공을 의미하지 않으며 관리자 검수와 승인/게시 절차를 유지한다.

엔진 STEP 5의 `MarketingRequest`, `generate_marketing_content`, Mock 테스트와 대조한 중복 제거 범위:

| 제거한 Edge 지침 | 엔진에서 담당하는 대응 |
|---|---|
| 원문 근거, 효능·성분·가격·혜택·URL 생성 금지, 수치/조건 확대 금지 | `_MARKETING_FACTUALITY_RULES` 및 공통 작성 원칙 |
| 비상품 구매 강요 금지, 부족한 구매 정보의 플랫폼 내 CTA, 추가 지시 우선순위 | 사실성 기준 및 상품/비상품·목적 분기 |
| Instagram 단일 Hook/CTA, 확인된 특징·구매 이유 | `_MARKETING_CONTENT_CHANNEL_RULES["instagram"]` |
| Threads 대화·질문 1회, 허구 후기/강한 판매 CTA 금지 | `_MARKETING_CONTENT_CHANNEL_RULES["threads"]` |
| Blog 검색 의도·제목·소제목, 비교/통계/FAQ 추정 금지 | `_MARKETING_CONTENT_CHANNEL_RULES["naver_blog"]` |
| 한 편의 결과만 출력, 목적·톤·언어·브랜드 존중 | 엔진 공통 출력/브랜드/목적 규칙, 단일 `content` 응답 |

플랫폼에서 마케팅·채널 지침을 재조합하지 않는다. 새 컨텍스트가 있는 요청은 엔진 STEP 5가
사실성·유형 지침을 적용하며, 컨텍스트가 없는 기존 API 요청은 엔진의 하위 호환 분기를 유지한다.
엔진 STEP 5 반영 여부가 확인되지 않은 배포 대상에서는 지침 제거 버전을 배포하지 않는다.

오프라인 회귀 검증 (네트워크·AI·DB 호출은 모두 Mock으로 대체):

```powershell
node --test scripts\marketing-integration.test.mjs
npm run type-check
npx eslint src\features\ai-content\useAIContent.ts src\features\ai-content\aiContentService.ts src\pages\admin\AdminAIContent.tsx --max-warnings 0
```

### 관리자 수정본 저장

- 생성 성공 시 기존대로 원본과 생성문을 저장하고, 반환된 Output ID로 수정본을 저장한다.
- 생성 결과 입력창에서 편집 후 `수정본 저장`을 누르면 기존 `ai_content_outputs.edited_text`만
  업데이트한다. 원문 `output_text`와 승인·숨김 상태는 변경하지 않는다.
- 생성 이력의 `보기·수정`으로 다시 열면 `edited_text`가 우선 표시되고, 없으면 `output_text`를
  표시한다. 복사는 현재 입력창의 수정 내용을 사용한다.
- 수정본 저장은 기존 로그인 세션과 관리자 RLS를 사용한다. 빈 내용, 세션 만료, 권한 오류,
  삭제되었거나 접근할 수 없는 Output은 저장 성공으로 표시하지 않는다.
- 저장 중에는 편집·이력 전환을 막고, 저장하지 않은 수정본이 있는 해당 이력의 승인·공개·숨김
  동작은 저장 후 사용할 수 있다. 저장 후 이력을 무효화하여 다시 조회한다.
- 저장하지 않은 내용을 버리려면 `수정 취소`로 마지막 저장본으로 되돌린다.
- 수정본 저장은 AI 생성 이력에만 반영한다. 이미 공개된 Content Hub 본문이나 Instagram 게시물을
  자동 변경하지 않는다. 새 테이블·마이그레이션·엔진 변경은 없다.
- Threads 결과는 복사 대상인 전체 편집 문자열(제목·본문·해시태그·공백·줄바꿈 포함)을
  500자 제한과 비교한다. 이모지는 UTF-8 바이트 수로 계산하며, 초과하면 편집을 안내한다.
  결과를 자르거나 재생성하지 않으며, 브라우저에서 계산할 수 없으면 직접 확인하도록 안내한다.
  이력에서 열거나 입력 폼의 채널을 바꿔도 결과 자체의 채널을 기준으로 검사한다.

### STEP 7-A 준비 구조와 STEP 7-B 연동 조건

> STEP 7-C에서는 아래의 미리보기 구조를 서버가 DB에서 재구성하여 사용한다.
> 브라우저는 브랜드·제품 ID와 채널·목적·톤·대상·메시지·추가 지시만 전달한다.
> 브랜드·제품 생성은 서버에서 활성 상태·소속을 재검증하고, 공식 출처와 확인일을
> 기준으로 미확인 정보를 제외한다. 관리자의 `app_metadata.role`이 `admin`이어야 한다.
> 기존 원본에 대한 API 계약은 유지한다.
>
> 엔진의 성공 결과와 토큰 사용량은 기존 이력 테이블에 원자적으로 저장하며,
> `ai_contents.source_snapshot`에 실제 엔진 요청을 보존한다. 이력은 이후 브랜드
> 수정과 독립적이다. `configured_model`은 승인된 운영 설정값 `gpt-4.1`이며
> 엔진 응답에 실제 모델명이 없으므로 **실사용 검증값이 아니다**. 모델 설정 변경 시
> Edge 설정값도 변경해야 한다. 생성 결과는 게시 전 사람이 확인한다.
> 입력당 429 자동 재호출은 하지 않는다. 엔진 요청 후 이력 저장이 실패하면 결과를
> 화면에 표시하되 저장 실패를 알린다. 네트워크 오류 시 생성 여부를 확인해야 한다.
> 개별 정보는 엔진과 동일하게 2,000자 제한을 적용하고 전체 요청은 기본값 등을
> 고려하여 전송 JSON 18,000 Unicode 코드 포인트 이하로 보수적으로 제한한다.

아래는 STEP 7-A에서 준비한 구조로, 현재 화면 미리보기는 생성 직전 DB 재조회 결과와
다를 수 있다. 저장되는 스냅샷이 실제 엔진 요청이다.

```json
{
  "source_type": "brand_product",
  "brand": {
    "id": "brand-uuid",
    "customer_id": "optional-customer-uuid",
    "name_ko": "브랜드명",
    "name_en": "optional",
    "tone_guidelines": "optional",
    "cautions": "optional",
    "official_sources": "optional",
    "official_information": { "description": "출처가 등록된 정보" }
  },
  "product_service": {
    "id": "product-uuid",
    "name": "제품명",
    "kind": "cosmetic",
    "cautions": "optional",
    "official_sources": "optional",
    "verified_on": "2026-01-01",
    "official_information": { "ingredients": "확인된 성분" }
  },
  "channel": "instagram",
  "purpose": "product_introduction",
  "tone": "professional",
  "language": "ko",
  "audience": "optional",
  "key_message": "optional",
  "additional_instruction": "optional"
}
```

- 제품 없이 브랜드 단독으로 구성 가능하며, 고객사 미지정 브랜드도 선택할 수 있다.
  목적 코드는 `brand_awareness`, `product_introduction`, `conversion`, `engagement`,
  `campaign_announcement`; 채널은 기존 6개 코드를 유지한다.
- 브랜드 공식 상세는 출처가 있을 때만, 제품 공식 상세는 출처와 확인일이 모두 있을 때만
  포함한다. 빈 값과 미확인 표시 값은 제외하고 제품 유형과 무관한 상세 필드는 제외한다.
  관리자 작성 문체 지침과 금지·주의사항은 사실 주장과 별도로 포함한다.
  출처 등록 자체가 각 필드의 사실성을 보증하지 않으므로 관리자가 원문과 권리를 확인해야 한다.
  추가 요청사항과 직접 수정한 타깃·메시지도 관리자 검토 대상이다.
- 기존 `ai_contents`에 nullable `brand_id`, `product_service_id`를 추가하고 복합 FK로
  소속 관계를 보장한다. 기존 이력은 ID가 없어 전체 조회에서만 보이고, 새 연결 ID가 저장된
  이력은 브랜드·제품·채널·목적으로 서버에서 필터링한다. 삭제 제한은 참조 이력을 보호한다.
- STEP 7-B에서 Edge 인증·입력 검증과 브랜드/제품의 활성 및 소속 상태 재검증,
  출처별 사실·관리 지침의 신뢰 경계, 길이 제한 및 엔진 필드 전달 계약을 구현해야 한다.
  엔진은 구조화된 정보·금지 표현·목적·채널을 수용하고 미확인 사실을 생성하지 않아야 한다.
  `ai_contents.source_type` CHECK에 새 값을 추가하고 원본 제약 및 선택 ID와 생성 당시
  검증된 정보의 스냅샷 저장 방법을 설계해야 한다. 기존 원본·이력·응답과 호환해야 한다.
- STEP 7-C에서는 Mock 검증 후 전송을 활성화한다. 실제 AI 호출은 사용자가 직접 수행한다.

### STEP 3 — 홈페이지 로컬 연동 범위

- 관리자 UI와 Edge Function 변경은 로컬 Mock 회귀 테스트 및 화면 검증만 수행한다.
- Railway AI Engine이 STEP 2 기능으로 선배포되기 전까지 Edge Function 또는 홈페이지를 운영에
  배포하지 않는다. 운영 연동 배포는 STEP 4에서 함께 진행한다.

### 성공 Response (200)

```json
{
  "success": true,
  "content": "생성된 마케팅 콘텐츠 본문",
  "channel": "instagram",
  "metadata": {
    "brand": "BAIKAL",
    "language": "ko"
  }
}
```

### 오류 Response

| 상황 | HTTP | `error` 코드 |
|---|---|---|
| 인증 실패 (X-API-Key) | 401 | `UNAUTHORIZED` |
| 필수 필드 누락 | 422 | `VALIDATION_ERROR` |
| 지원하지 않는 채널 | 422 | `VALIDATION_ERROR` (Pydantic) |
| LLM 미설정 | 503 | `LLM_NOT_CONFIGURED` |
| LLM 타임아웃 | 504 | `LLM_TIMEOUT` |
| LLM 제공자 오류 | 502 | `LLM_PROVIDER_ERROR` |

---

## 4. 인증 흐름

```
관리자 브라우저
  → supabase.auth.getSession() → session.access_token
  → fetch('/functions/v1/generate-marketing', {
      headers: { Authorization: `Bearer ${access_token}` }
    })
  → Edge Function: supabase.auth.getUser(token) → 유효하지 않으면 401
  → Edge Function: app_metadata.role ?? user_metadata.role === 'admin' → 아니면 403
  → BAIKAL AI Engine: X-API-Key 헤더만 사용 (사용자 정보 미전달)
```

**admin role 판단 기준** (`AuthProvider.tsx` 와 동일):
```ts
user.app_metadata?.role ?? user.user_metadata?.role === 'admin'
```

**오류 응답:**

| 상황 | HTTP | `error` 코드 |
|---|---|---|
| Authorization 헤더 없음 | 401 | `UNAUTHORIZED` |
| JWT 유효하지 않음 | 401 | `UNAUTHORIZED` |
| 로그인 사용자이나 admin 아님 | 403 | `FORBIDDEN` |
| Secret 미설정 | 503 | `NOT_CONFIGURED` |
| AI Engine 연결 실패 | 502 | `AI_ENGINE_UNREACHABLE` |

**주의:**
- `VITE_SUPABASE_ANON_KEY` 를 사용자 JWT 대신 사용하지 않는다.
- Railway URL 과 `BAIKAL_AI_API_KEY` 는 Edge Function 내부에서만 사용하며 브라우저에 노출되지 않는다.

---

## 5. Supabase Secrets

`BAIKAL_AI_URL` 과 `BAIKAL_AI_API_KEY` 는 Supabase 프로젝트(`slpmknspczdbaowkuftx`)에 **등록 완료**.

재등록 불필요. 배포 전 현재 Railway 서비스 값과 일치 여부만 Supabase Dashboard → Edge Functions → Secrets 에서 확인한다.

Secret 값은 이 문서에 기록하지 않는다.

자동 주입 변수 (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) 는 별도 설정 불필요.

---

## 6. 로컬 테스트

### BAIKAL AI Engine

```bash
# health 확인
curl http://localhost:8000/health

# marketing/generate 테스트
curl -X POST http://localhost:8000/marketing/generate \
  -H "Content-Type: application/json" \
  -H "X-API-Key: <API_KEY>" \
  -d '{
    "source_content": "바이칼시스템즈는 AI 소프트웨어 개발 전문 기업입니다.",
    "channel": "instagram"
  }'
```

### pytest

```bash
cd C:\baikal777\baikal-ai
.venv\Scripts\python -m pytest tests/ -v
```

### Edge Function (Supabase CLI)

```bash
cd C:\baikal_platform\baikal_platform_basic
supabase functions serve generate-marketing --env-file supabase/.env.local

# OPTIONS preflight
curl -X OPTIONS http://localhost:54321/functions/v1/generate-marketing

# Authorization 없음 → 401
curl -X POST http://localhost:54321/functions/v1/generate-marketing \
  -H "Content-Type: application/json" \
  -d '{"source_content":"테스트","channel":"instagram"}'

# 정상 요청 (로그인 후 access_token 필요)
curl -X POST http://localhost:54321/functions/v1/generate-marketing \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{
    "source_content": "바이칼시스템즈 AI 소프트웨어 개발 전문 기업",
    "channel": "instagram",
    "brand": "BAIKAL"
  }'
```

---

## 7. 배포 방법

### BAIKAL AI Engine (Railway)

다음 파일이 변경되었으며 아직 commit/push 하지 않았다. Railway 재배포가 필요하다.

| 파일 | 변경 내용 |
|---|---|
| `app/models.py` | `MarketingRequest`, `MarketingMetadata` 모델 추가 |
| `app/services.py` | `generate_marketing_content()` 함수 추가 |
| `app/main.py` | `POST /marketing/generate` 엔드포인트 추가 |

Git branch: `master`. Railway 자동 배포 branch 설정과 일치 여부를 Railway Dashboard에서 확인한다.

배포 명령 (Railway CLI 미설치 — Dashboard 또는 GitHub 연동 확인 필요):
```bash
cd C:\baikal777\baikal-ai
git add app/models.py app/services.py app/main.py tests/test_marketing.py
git commit -m "feat: add POST /marketing/generate endpoint"
git push origin master
# → Railway 자동 재배포 (자동 배포 설정 시)
```

배포 완료 후 Railway 도메인 `/health` 로 정상 응답을 확인한다.

### Supabase Edge Function

`config.toml` 에 `generate-marketing` 함수가 별도 설정되지 않았으므로 `verify_jwt = true` (기본값) 적용.
`--no-verify-jwt` 옵션 사용하지 않는다.

```bash
supabase functions deploy generate-marketing `
  --project-ref slpmknspczdbaowkuftx
```

---

## 8. 관리자 UI에서 호출하는 방법

```typescript
// src/pages/admin/AdminMarketing.tsx 등에서 사용
import { supabase } from '@/lib/supabase'

async function generateMarketingContent(payload: {
  source_content: string
  channel: 'instagram' | 'threads' | 'naver_blog'
  brand?: string
  tone?: string
  language?: string
  purpose?: string
  additional_instruction?: string
}) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('로그인이 필요합니다.')

  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-marketing`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    },
  )

  const body = await res.json()
  if (!res.ok || !body.success) {
    throw new Error(body.message ?? 'AI 콘텐츠 생성 실패')
  }
  return body as { success: true; content: string; channel: string; metadata: { brand: string; language: string } }
}
```

---

## 9. 알려진 제한사항

| 항목 | 내용 |
|---|---|
| 지원 채널 | MVP: `instagram`, `threads`, `naver_blog` 만 지원 |
| LLM Provider | OpenAI 단일 Provider (`.env` `LLM_PROVIDER=openai`) |
| 타임아웃 | 기본 60초 (`LLM_TIMEOUT`). 긴 원본 콘텐츠는 타임아웃 가능 |
| 관리자 권한 | Edge Function 에서 `app_metadata.role === 'admin'` 검증 적용 완료 (비관리자 → 403) |
| 생성 이력 저장 | 현재 DB 저장 미구현. 관리자 UI 구현 시 함께 추가 권장 |
| 관리자 UI | `/admin/marketing` 페이지 미구현. Edge Function 배포 후 별도 구현 |
| Railway URL 변경 | 변경 시 Supabase Secret `BAIKAL_AI_URL` 재설정 후 Edge Function 재배포 필요 |

---

## 10. 배포 기록

### BAIKAL AI Engine (Railway)

| 항목 | 값 |
|---|---|
| 배포 날짜 | 2026-08-05 |
| commit hash | `73d87f9` |
| branch | `master` |
| 변경 파일 | `app/models.py`, `app/services.py`, `app/main.py`, `tests/test_marketing.py` |
| Railway 도메인 | `baikalai-production.up.railway.app` |
| `/health` 응답 | 200 OK (`status: ok, service: BAIKAL AI, version: 0.1.0`) |
| `/marketing/generate` 인증 없음 | 401 확인 ✅ |
| `/marketing/generate` 실호출 | Railway `API_KEY` 확인 후 검증 필요 — 아래 주의사항 참고 |

> ⚠️ **Railway API_KEY 확인 필요**: Railway Dashboard → baikal-ai → Variables의 `API_KEY` 값과
> Supabase Secret `BAIKAL_AI_API_KEY` 값이 일치하는지 반드시 확인한다.
> 로컬 `.env` `API_KEY`는 개발 전용이며 Railway 프로덕션 키와 다를 수 있다.

### Supabase Edge Function (generate-marketing)

| 항목 | 값 |
|---|---|
| 배포 날짜 | 2026-08-05 |
| 함수명 | `generate-marketing` |
| 상태 | ACTIVE |
| 버전 | 1 |
| `verify_jwt` | `true` (기본값, `--no-verify-jwt` 미사용) |
| JWT 없음 요청 | Supabase Gateway에서 401 차단 (`UNAUTHORIZED_NO_AUTH_HEADER`) ✅ |
| 유효하지 않은 JWT | Gateway에서 401 차단 (`UNAUTHORIZED_INVALID_JWT_FORMAT`) ✅ |
| admin 아닌 사용자 | Edge Function 내부에서 403 반환 ✅ (코드 검증 완료) |
| admin 실호출 E2E | admin access_token으로 수동 확인 필요 |
