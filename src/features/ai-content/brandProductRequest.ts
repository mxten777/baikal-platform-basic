import type { Brand } from '@/features/customer-brands/customerBrandService'
import type { ProductService } from '@/features/product-services/productService'
import type { AIChannel } from './useAIContent'

export type BrandProductPurpose =
  | 'brand_awareness'
  | 'product_introduction'
  | 'conversion'
  | 'engagement'
  | 'campaign_announcement'

export const BRAND_PRODUCT_PURPOSES: { value: BrandProductPurpose; label: string }[] = [
  { value: 'brand_awareness', label: '브랜드 인지도' },
  { value: 'product_introduction', label: '제품·서비스 소개' },
  { value: 'conversion', label: '구매·이용 유도' },
  { value: 'engagement', label: '고객 소통' },
  { value: 'campaign_announcement', label: '행사·사업 홍보' },
]

function confirmedText(value: string | null | undefined): string | undefined {
  const text = value?.trim()
  return text && !/(미확인|확인\s*필요|확인되지\s*않|unknown|unverified)/i.test(text) ? text : undefined
}

function fields<T>(record: T, keys: (keyof T)[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const key of keys) {
    const value = record[key]
    if (typeof value !== 'string') continue
    const confirmed = confirmedText(value)
    if (confirmed) result[String(key)] = confirmed
  }
  return result
}

function productIsVerified(product: ProductService): boolean {
  return Boolean(confirmedText(product.sources) && product.verified_on)
}

export function brandProductDefaults(brand: Brand, product: ProductService | null) {
  const verifiedProduct = product && productIsVerified(product) ? product : null
  const verifiedBrand = confirmedText(brand.sources) ? brand : null
  return {
    audience: confirmedText(verifiedProduct?.target_customers) ?? confirmedText(verifiedBrand?.target_audience) ?? '',
    keyMessage: confirmedText(verifiedProduct?.marketing_messages) ?? confirmedText(verifiedBrand?.marketing_messages) ?? '',
  }
}

export function buildBrandProductRequest(input: {
  brand: Brand
  product: ProductService | null
  channel: AIChannel
  purpose: BrandProductPurpose
  tone: string
  audience: string
  keyMessage: string
  additionalInstruction: string
}) {
  const { brand, product } = input
  if (!brand.active || (product && (!product.active || product.brand_id !== brand.id))) {
    throw new Error('활성 브랜드와 해당 브랜드의 활성 제품·서비스만 선택할 수 있습니다.')
  }
  const brandSources = confirmedText(brand.sources)
  const productSources = product && confirmedText(product.sources)
  const brandInfo = brandSources ? fields(brand, [
    'industry', 'website_url', 'description', 'philosophy', 'positioning',
    'target_audience', 'marketing_messages',
  ]) : {}
  const productFields: (keyof ProductService)[] = [
    'category', 'summary', 'description', 'features', 'target_customers', 'pricing_details',
    'detail_url', 'marketing_messages',
  ]
  if (product?.kind === 'cosmetic') {
    productFields.push('ingredients', 'cosmetic_effects', 'volume', 'usage', 'usage_cautions', 'regular_price', 'sale_price', 'options')
  } else if (product?.kind === 'solution' || product?.kind === 'public_service') {
    productFields.push('purpose', 'functions', 'applicable_to', 'how_to_use', 'expected_benefits', 'participation_info')
  }
  const productInfo = product && productIsVerified(product) ? fields(product, productFields) : {}
  const audience = confirmedText(input.audience)
  const keyMessage = confirmedText(input.keyMessage)
  const additionalInstruction = input.additionalInstruction.trim()
  return {
    source_type: 'brand_product' as const,
    brand: {
      id: brand.id,
      ...(brand.customer_id ? { customer_id: brand.customer_id } : {}),
      ...fields(brand, ['name_ko', 'name_en']),
      ...fields(brand, ['tone_guidelines']),
      ...(brand.cautions.trim() ? { cautions: brand.cautions.trim() } : {}),
      ...(brandSources ? { official_sources: brandSources } : {}),
      ...(Object.keys(brandInfo).length ? { official_information: brandInfo } : {}),
    },
    ...(product ? { product_service: {
      id: product.id,
      name: product.name,
      kind: product.kind,
      ...(product.cautions.trim() ? { cautions: product.cautions.trim() } : {}),
      ...(productSources ? { official_sources: productSources } : {}),
      ...(productSources && product.verified_on ? { verified_on: product.verified_on } : {}),
      ...(Object.keys(productInfo).length ? { official_information: productInfo } : {}),
    } } : {}),
    channel: input.channel,
    purpose: input.purpose,
    tone: input.tone,
    language: 'ko' as const,
    ...(audience ? { audience } : {}),
    ...(keyMessage ? { key_message: keyMessage } : {}),
    ...(additionalInstruction ? { additional_instruction: additionalInstruction } : {}),
  }
}
