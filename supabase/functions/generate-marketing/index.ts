// =============================================================================
// Supabase Edge Function: generate-marketing
// supabase/functions/generate-marketing/index.ts
//
// 역할: 로그인 사용자 JWT를 검증한 뒤 Railway BAIKAL AI Engine을 호출하여
//       마케팅 콘텐츠를 생성하고 결과를 반환한다.
// 트리거: 관리자 UI (Admin Marketing Page) 수동 호출
//
// 필요한 Supabase Secrets:
//   BAIKAL_AI_URL     — Railway 배포 URL (예: https://xxx.railway.app)
//   BAIKAL_AI_API_KEY — BAIKAL AI Engine X-API-Key 값
// =============================================================================

import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const BAIKAL_AI_URL = Deno.env.get('BAIKAL_AI_URL') ?? ''
const BAIKAL_AI_API_KEY = Deno.env.get('BAIKAL_AI_API_KEY') ?? ''

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, baggage, sentry-trace',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const ALLOWED_CHANNELS = [
  'instagram', 'threads', 'naver_blog', 'website', 'press_release', 'reels',
]

const PURPOSES = ['brand_awareness', 'product_introduction', 'conversion', 'engagement', 'campaign_announcement']
const UNCONFIRMED = /미확인|확인\s*필요|확인되지\s*않|unknown|unverified/i
const BRAND_FIELDS = ['industry', 'website_url', 'description', 'philosophy', 'positioning', 'target_audience', 'marketing_messages']
const PRODUCT_FIELDS = ['category', 'summary', 'description', 'features', 'target_customers', 'pricing_details', 'detail_url', 'marketing_messages']
const COSMETIC_FIELDS = ['ingredients', 'cosmetic_effects', 'volume', 'usage', 'usage_cautions', 'regular_price', 'sale_price', 'options']
const SERVICE_FIELDS = ['purpose', 'functions', 'applicable_to', 'how_to_use', 'expected_benefits', 'participation_info']

function confirmed(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  return text && !UNCONFIRMED.test(text) ? text : undefined
}

function selectedFields(row: Record<string, unknown>, keys: string[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const key of keys) {
    const text = confirmed(row[key])
    if (text) result[key] = text
  }
  return result
}

async function generateBrandProduct(
  body: Record<string, unknown>,
  supabase: SupabaseClient,
  userId: string,
): Promise<Response> {
  const { brand_id, product_service_id, channel, purpose } = body
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (typeof brand_id !== 'string' || !uuid.test(brand_id)
    || (product_service_id != null && (typeof product_service_id !== 'string' || !uuid.test(product_service_id)))
    || typeof channel !== 'string' || !ALLOWED_CHANNELS.includes(channel)
    || typeof purpose !== 'string' || !PURPOSES.includes(purpose)) {
    return jsonResponse({ success: false, error: 'VALIDATION_ERROR', message: '브랜드·제품 또는 생성 설정이 올바르지 않습니다.' }, 422)
  }
  for (const [field, max] of [['tone', 200], ['audience', 200], ['key_message', 2000], ['additional_instruction', 1000]] as const) {
    const value = body[field]
    if (value !== undefined && (typeof value !== 'string' || Array.from(value).length > max)) {
      return jsonResponse({ success: false, error: 'VALIDATION_ERROR', message: `${field} 입력이 올바르지 않습니다.` }, 422)
    }
  }
  const { data: brand, error: brandError } = await supabase.from('brands').select('*').eq('id', brand_id).maybeSingle()
  if (brandError) {
    console.error('generate-marketing: 브랜드 조회 실패', brandError.message)
    return jsonResponse({ success: false, error: 'DB_ERROR', message: '브랜드 조회에 실패했습니다.' }, 500)
  }
  if (!brand || !brand.active) return jsonResponse({ success: false, error: 'INVALID_BRAND', message: '활성 브랜드를 다시 선택해 주세요.' }, 422)
  let product: Record<string, unknown> | null = null
  if (product_service_id) {
    const result = await supabase.from('product_services').select('*').eq('id', product_service_id).maybeSingle()
    if (result.error) {
      console.error('generate-marketing: 제품 조회 실패', result.error.message)
      return jsonResponse({ success: false, error: 'DB_ERROR', message: '제품 조회에 실패했습니다.' }, 500)
    }
    product = result.data
    if (!product || !product.active || product.brand_id !== brand_id) {
      return jsonResponse({ success: false, error: 'INVALID_PRODUCT', message: '선택 브랜드에 속한 활성 제품을 다시 선택해 주세요.' }, 422)
    }
  }
  const brandSources = confirmed(brand.sources)
  const productSources = product && confirmed(product.sources)
  const brandInfo = brandSources ? selectedFields(brand, BRAND_FIELDS) : {}
  const fields = [...PRODUCT_FIELDS]
  if (product?.kind === 'cosmetic') fields.push(...COSMETIC_FIELDS)
  if (product?.kind === 'solution' || product?.kind === 'public_service') fields.push(...SERVICE_FIELDS)
  const productInfo = product && productSources && product.verified_on ? selectedFields(product, fields) : {}
  const brandContext = {
    id: brand.id, ...(brand.customer_id ? { customer_id: brand.customer_id } : {}),
    ...selectedFields(brand, ['name_ko', 'name_en', 'tone_guidelines']),
    ...(typeof brand.cautions === 'string' && brand.cautions.trim() ? { cautions: brand.cautions.trim() } : {}),
    ...(brandSources ? { official_sources: brandSources } : {}),
    ...(Object.keys(brandInfo).length ? { official_information: brandInfo } : {}),
  }
  const productContext = product ? {
    id: product.id, name: product.name, kind: product.kind,
    ...(typeof product.cautions === 'string' && product.cautions.trim() ? { cautions: product.cautions.trim() } : {}),
    ...(productSources ? { official_sources: productSources } : {}),
    ...(productSources && product.verified_on ? { verified_on: product.verified_on } : {}),
    ...(Object.keys(productInfo).length ? { official_information: productInfo } : {}),
  } : null
  const payload = {
    source_type: 'brand_product', brand: brandContext,
    ...(productContext ? { product_service: productContext } : {}),
    channel, purpose, tone: body.tone ?? 'professional', language: 'ko',
    ...(confirmed(body.audience) ? { audience: confirmed(body.audience) } : {}),
    ...(confirmed(body.key_message) ? { key_message: confirmed(body.key_message) } : {}),
    additional_instruction: typeof body.additional_instruction === 'string' ? body.additional_instruction.trim() : '',
  }
  const bounded = (value: unknown, maximum: number) => typeof value !== 'string' || Array.from(value).length <= maximum
  const sourceValues = [...Object.values(brandInfo), ...Object.values(productInfo), brandSources, productSources,
    brand.tone_guidelines, brandContext.cautions, productContext?.cautions]
  if (!Object.values(selectedFields(brand, ['name_ko', 'name_en'])).length
    || ![brand.name_ko, brand.name_en, product?.name].every(value => bounded(value, 200))
    || !sourceValues.every(value => bounded(value, 2000))
    || Array.from(JSON.stringify(payload)).length > 18000) {
    return jsonResponse({ success: false, error: 'VALIDATION_ERROR', message: '등록 정보가 엔진 입력 한도를 초과했거나 브랜드명이 확인되지 않습니다. 등록 정보를 확인해 주세요.' }, 422)
  }
  let response: Response
  try {
    response = await fetch(`${BAIKAL_AI_URL.replace(/\/$/, '')}/marketing/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': BAIKAL_AI_API_KEY },
      body: JSON.stringify(payload),
    })
  } catch (error) {
    console.error('generate-marketing: AI Engine 연결 실패', String(error))
    return jsonResponse({ success: false, error: 'AI_ENGINE_UNREACHABLE', message: 'AI 엔진 연결에 실패했습니다. 생성 여부를 확인한 후 다시 시도하세요.' }, 502)
  }
  let result: Record<string, unknown>
  try { result = await response.json() } catch {
    return jsonResponse({ success: false, error: 'AI_ENGINE_ERROR', message: 'AI 엔진 응답을 처리할 수 없습니다.' }, 502)
  }
  if (!response.ok) {
    const detail = result.error as { message?: string } | undefined
    return jsonResponse({ success: false, error: 'AI_ENGINE_ERROR', message: detail?.message ?? 'AI 엔진 요청에 실패했습니다.' }, response.status >= 500 ? 502 : response.status)
  }
  const usage = result.usage as Record<string, unknown> | undefined
  if (result.success !== true || typeof result.content !== 'string' || !result.content.trim()
    || result.channel !== channel || !usage || !['prompt_tokens', 'completion_tokens', 'total_tokens']
      .every(key => typeof usage[key] === 'number' && Number.isSafeInteger(usage[key]) && (usage[key] as number) >= 0)) {
    return jsonResponse({ success: false, error: 'AI_ENGINE_ERROR', message: 'AI 엔진 결과 또는 사용량이 올바르지 않습니다.' }, 502)
  }
  const { data: outputId, error: saveError } = await supabase.rpc('save_brand_marketing_generation', {
    p_user_id: userId, p_snapshot: payload, p_content: result.content, p_usage: usage, p_configured_model: 'gpt-4.1',
  })
  if (saveError || !outputId) {
    console.error('generate-marketing: 이력 저장 실패', saveError?.message)
    return jsonResponse({ success: false, error: 'SAVE_FAILED', message: '생성은 완료됐지만 이력 저장에 실패했습니다. 내용을 복사하고 관리자에게 문의하세요.', content: result.content }, 500)
  }
  return jsonResponse({ success: true, content: result.content, output_id: outputId, channel, usage, configured_model: 'gpt-4.1' })
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req: Request) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { success: false, error: 'METHOD_NOT_ALLOWED', message: 'POST 요청만 허용됩니다.' },
      405,
    )
  }

  // ── 사용자 JWT 검증 ──────────────────────────────────────────────────────
  const authHeader = req.headers.get('Authorization') ?? ''
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse(
      { success: false, error: 'UNAUTHORIZED', message: '로그인이 필요합니다.' },
      401,
    )
  }

  const token = authHeader.slice(7)
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  const { data: { user }, error: authError } = await supabase.auth.getUser(token)
  if (authError || !user) {
    console.error('generate-marketing: JWT 검증 실패', authError?.message ?? 'user null')
    return jsonResponse(
      { success: false, error: 'UNAUTHORIZED', message: '유효하지 않은 인증 토큰입니다.' },
      401,
    )
  }

  // ── 관리자 권한 확인 ─────────────────────────────────────────────────────
  // AuthProvider.tsx 와 동일한 기준: app_metadata.role 우선, 없으면 user_metadata.role
  const userRole = user.app_metadata?.['role'] ?? user.user_metadata?.['role']
  if (userRole !== 'admin') {
    console.warn(`generate-marketing: 관리자 권한 없음 user=${user.id} role=${userRole ?? 'none'}`)
    return jsonResponse(
      { success: false, error: 'FORBIDDEN', message: '관리자 권한이 필요합니다.' },
      403,
    )
  }

  // ── Secret 설정 확인 ─────────────────────────────────────────────────────
  if (!BAIKAL_AI_URL || !BAIKAL_AI_API_KEY) {
    console.error('generate-marketing: BAIKAL_AI_URL 또는 BAIKAL_AI_API_KEY 미설정')
    return jsonResponse(
      { success: false, error: 'NOT_CONFIGURED', message: 'AI 엔진이 설정되지 않았습니다.' },
      503,
    )
  }

  // ── Body 파싱 ────────────────────────────────────────────────────────────
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return jsonResponse(
      { success: false, error: 'INVALID_JSON', message: '요청 본문이 올바른 JSON이 아닙니다.' },
      400,
    )
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ success: false, error: 'VALIDATION_ERROR', message: '요청 본문이 올바르지 않습니다.' }, 422)
  }
  if (body.source_type === 'brand_product') {
    if (user.app_metadata?.['role'] !== 'admin') {
      return jsonResponse({ success: false, error: 'FORBIDDEN', message: '관리자 권한이 필요합니다.' }, 403)
    }
    return await generateBrandProduct(body, supabase, user.id)
  }

  // ── 필수 필드 검증 ───────────────────────────────────────────────────────
  const { source_content, channel } = body

  if (!source_content || typeof source_content !== 'string' || source_content.trim() === '') {
    return jsonResponse(
      { success: false, error: 'VALIDATION_ERROR', message: 'source_content는 필수입니다.' },
      422,
    )
  }
  if (!channel || typeof channel !== 'string') {
    return jsonResponse(
      { success: false, error: 'VALIDATION_ERROR', message: 'channel은 필수입니다.' },
      422,
    )
  }
  if (!ALLOWED_CHANNELS.includes(channel)) {
    return jsonResponse(
      {
        success: false,
        error: 'INVALID_CHANNEL',
        message: `지원하지 않는 채널입니다. 허용: ${ALLOWED_CHANNELS.join(', ')}`,
      },
      400,
    )
  }

  // ── Railway BAIKAL AI Engine 호출 ────────────────────────────────────────
  const aiUrl = `${BAIKAL_AI_URL.replace(/\/$/, '')}/marketing/generate`
  const additionalInstruction = body.additional_instruction ?? ''
  if (typeof additionalInstruction !== 'string') {
    return jsonResponse(
      { success: false, error: 'VALIDATION_ERROR', message: 'additional_instruction은 문자열이어야 합니다.' },
      422,
    )
  }
  const contentContext: { product_name?: string | null; content_kind?: string | null } = {}
  for (const field of ['product_name', 'content_kind'] as const) {
    const value = body[field]
    if (value === undefined) continue
    if (value === null) {
      contentContext[field] = null
      continue
    }
    if (typeof value !== 'string' || value.trim() === '' || Array.from(value).length > 200) {
      return jsonResponse(
        { success: false, error: 'VALIDATION_ERROR', message: `${field}는 공백이 아닌 200자 이하 문자열이어야 합니다.` },
        422,
      )
    }
    contentContext[field] = value.trim()
  }
  const audience = body.audience
  if (audience !== undefined && audience !== null
    && (typeof audience !== 'string' || Array.from(audience).length > 200)) {
    return jsonResponse(
      { success: false, error: 'VALIDATION_ERROR', message: 'audience는 200자 이하 문자열이어야 합니다.' },
      422,
    )
  }
  const payload: {
    source_content: string
    channel: string
    purpose: unknown
    tone: unknown
    language: unknown
    brand: unknown
    audience?: string | null
    additional_instruction: string
    product_name?: string | null
    content_kind?: string | null
    output_format?: 'reels_script'
  } = {
    source_content:         source_content.trim(),
    channel,
    purpose:                body.purpose               ?? 'promotion',
    tone:                   body.tone                  ?? 'professional',
    language:               body.language              ?? 'ko',
    brand:                  body.brand                 ?? 'BAIKAL',
    ...(audience !== undefined
      ? { audience: typeof audience === 'string' ? audience.trim() : audience }
      : {}),
    additional_instruction: additionalInstruction,
    ...contentContext,
  }

  // Reels 대본 형식은 Railway가 담당한다.
  if (channel === 'reels') {
    payload.channel = 'instagram'
    payload.output_format = 'reels_script'
  }
  if (Array.from(payload.additional_instruction).length > 1000) {
    return jsonResponse(
      { success: false, error: 'VALIDATION_ERROR', message: 'additional_instruction은 1,000자를 초과할 수 없습니다.' },
      422,
    )
  }

  console.log(`generate-marketing: 요청 시작 channel=${channel} user=${user.id}`)

  let aiResponse!: Response
  let aiBody: unknown

  try {
    aiResponse = await fetch(aiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': BAIKAL_AI_API_KEY,
      },
      body: JSON.stringify(payload),
    })
  } catch (err) {
    console.error('generate-marketing: AI Engine 연결 실패', String(err))
    return jsonResponse(
      { success: false, error: 'AI_ENGINE_UNREACHABLE', message: 'AI 엔진에 연결할 수 없습니다.' },
      502,
    )
  }

  // ── AI Engine 응답 전달 ──────────────────────────────────────────────────
  try {
    aiBody = await aiResponse.json()
  } catch {
    console.error(`generate-marketing: AI Engine 응답 파싱 실패 status=${aiResponse.status}`)
    return jsonResponse(
      { success: false, error: 'AI_ENGINE_ERROR', message: 'AI 엔진 응답을 처리할 수 없습니다.' },
      502,
    )
  }

  if (!aiResponse.ok) {
    const errBody = aiBody as Record<string, unknown>
    const errCode = (errBody?.error as Record<string, string> | undefined)?.code ?? 'AI_ENGINE_ERROR'
    const errMsg  = aiResponse.status === 429
      ? 'LLM API 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.'
      : ((errBody?.error as Record<string, string> | undefined)?.message ?? 'AI 엔진 오류가 발생했습니다.')
    console.error(`generate-marketing: AI Engine 오류 status=${aiResponse.status} code=${errCode}`)
    return jsonResponse(
      { success: false, error: errCode, message: errMsg },
      aiResponse.status >= 500 ? 502 : aiResponse.status,
    )
  }

  console.log(`generate-marketing: 완료 channel=${channel}`)
  return jsonResponse(aiBody)
})
