import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getBrands, getCustomers, type Brand } from '@/features/customer-brands/customerBrandService'
import { getProductServices, type ProductService } from '@/features/product-services/productService'
import type { AIChannel } from './useAIContent'
import { BRAND_PRODUCT_PURPOSES, brandProductDefaults, buildBrandProductRequest, type BrandProductPurpose } from './brandProductRequest'
import type { BrandSelection } from './useAIContent'

const fieldClass = 'admin-input w-full'
const labelClass = 'mb-1.5 block text-sm font-medium text-white/75'
const brandName = (brand: Brand) => [brand.name_ko, brand.name_en].filter(Boolean).join(' / ')

export default function BrandProductSource({ channel, tone, additionalInstruction, onChange, disabled }: {
  channel: AIChannel
  tone: string
  additionalInstruction: string
  onChange: (selection: BrandSelection | null) => void
  disabled: boolean
}) {
  const [customerId, setCustomerId] = useState('')
  const [brandId, setBrandId] = useState('')
  const [productId, setProductId] = useState('')
  const [purpose, setPurpose] = useState<BrandProductPurpose>('brand_awareness')
  const [audience, setAudience] = useState('')
  const [keyMessage, setKeyMessage] = useState('')
  const customers = useQuery({ queryKey: ['customer-brands', 'customers'], queryFn: getCustomers })
  const brands = useQuery({ queryKey: ['customer-brands', 'brands'], queryFn: getBrands })
  const products = useQuery({ queryKey: ['product-services'], queryFn: getProductServices })
  const activeBrands = (brands.data ?? []).filter(brand => brand.active &&
    (!customerId || (customerId === 'unassigned' ? !brand.customer_id : brand.customer_id === customerId)))
  const selectedBrand = activeBrands.find(brand => brand.id === brandId)
  const availableProducts = (products.data ?? []).filter(product => product.active && product.brand_id === brandId)
  const selectedProduct = availableProducts.find(product => product.id === productId)
  const error = customers.error || brands.error || products.error
  const valid = Boolean(selectedBrand && (!productId || selectedProduct) && !error)

  useEffect(() => {
    onChange(valid ? { brandId, productId: productId || undefined, purpose, audience, keyMessage } : null)
  }, [onChange, valid, brandId, productId, purpose, audience, keyMessage])
  useEffect(() => () => onChange(null), [onChange])

  function applyDefaults(brand: Brand | undefined, product: ProductService | null) {
    const defaults = brand ? brandProductDefaults(brand, product) : { audience: '', keyMessage: '' }
    setAudience(defaults.audience)
    setKeyMessage(defaults.keyMessage)
  }
  function changeCustomer(value: string) {
    setCustomerId(value)
    setBrandId('')
    setProductId('')
    applyDefaults(undefined, null)
  }
  function changeBrand(value: string) {
    setBrandId(value)
    setProductId('')
    applyDefaults(activeBrands.find(brand => brand.id === value), null)
  }
  function changeProduct(value: string) {
    setProductId(value)
    applyDefaults(selectedBrand, availableProducts.find(product => product.id === value) ?? null)
  }
  const preview = selectedBrand && (!productId || selectedProduct) ? buildBrandProductRequest({
    brand: selectedBrand, product: selectedProduct ?? null, channel, purpose, tone,
    audience, keyMessage, additionalInstruction,
  }) : null
  const missingCosmeticFields = selectedProduct?.kind === 'cosmetic'
    ? ([['ingredients', '성분'], ['cosmetic_effects', '효능·기능'], ['volume', '용량'], ['usage', '사용 방법']] as const)
      .filter(([key]) => !preview?.product_service?.official_information?.[key]).map(([, label]) => label)
    : []

  if (error) return <p role="alert" className="text-sm text-red-300">브랜드·제품 조회 실패: {error.message}</p>
  if (customers.isLoading || brands.isLoading || products.isLoading) return <p className="text-sm text-white/75">브랜드·제품 목록을 불러오는 중입니다...</p>

  return <section className="space-y-4 rounded-xl border border-blue-400/30 bg-blue-500/[0.05] p-4">
    <p role="status" className="text-sm font-medium text-blue-200">생성 시 최신 공식 정보를 다시 확인합니다. 결과는 게시 전 검수해 주세요.</p>
    <fieldset disabled={disabled} className="space-y-4">
    <label className="block"><span className={labelClass}>고객사</span>
      <select className={fieldClass} value={customerId} onChange={e => changeCustomer(e.target.value)}>
        <option value="">전체 고객사</option>
        <option value="unassigned">소속 확인 필요</option>
        {(customers.data ?? []).map(customer => <option key={customer.id} value={customer.id}>{customer.name}{customer.active ? '' : ' (비활성)'}</option>)}
      </select>
    </label>
    <label className="block"><span className={labelClass}>브랜드 *</span>
      <select className={fieldClass} value={brandId} onChange={e => changeBrand(e.target.value)}>
        <option value="">브랜드 선택</option>
        {activeBrands.map(brand => <option key={brand.id} value={brand.id}>{brandName(brand)}</option>)}
      </select>
    </label>
    <label className="block"><span className={labelClass}>제품·서비스 (선택)</span>
      <select className={fieldClass} value={productId} disabled={!selectedBrand} onChange={e => changeProduct(e.target.value)}>
        <option value="">브랜드 단독</option>
        {availableProducts.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
      </select>
    </label>
    {brandId && !selectedBrand && <p role="alert" className="text-sm text-amber-300">브랜드가 비활성화되었거나 목록에서 제외되었습니다. 다시 선택하세요.</p>}
    {productId && !selectedProduct && <p role="alert" className="text-sm text-amber-300">제품·서비스가 비활성화되었거나 목록에서 제외되었습니다. 다시 선택하세요.</p>}
    <label className="block"><span className={labelClass}>마케팅 목적</span>
      <select className={fieldClass} value={purpose} onChange={e => setPurpose(e.target.value as BrandProductPurpose)}>
        {BRAND_PRODUCT_PURPOSES.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    <label className="block"><span className={labelClass}>타깃 고객</span>
      <textarea className={`${fieldClass} min-h-20 resize-y`} maxLength={200} value={audience} onChange={e => setAudience(e.target.value)} />
    </label>
    <label className="block"><span className={labelClass}>핵심 메시지</span>
      <textarea className={`${fieldClass} min-h-20 resize-y`} maxLength={2000} value={keyMessage} onChange={e => setKeyMessage(e.target.value)} />
    </label>
    <p className="text-xs leading-relaxed text-white/70">제품 정보는 공식 출처와 확인일이 모두 있어야, 브랜드 정보는 공식 출처가 있어야 자동으로 포함됩니다. 확인 필요 표시와 빈 값은 제외합니다. 직접 입력한 내용도 사용 전 검토하세요.</p>
    {preview && selectedBrand && <div className="space-y-3 rounded-lg border border-white/15 p-3">
      <h3 className="text-sm font-semibold text-white">선택 정보 미리보기</h3>
      <p className="break-words text-sm text-white/80">브랜드: {brandName(selectedBrand)} · 제품·서비스: {selectedProduct?.name ?? '브랜드 단독'}</p>
      {!preview.brand.official_sources && <p className="text-xs text-amber-300">브랜드 공식 출처 미등록: 공식 상세 정보는 제외됩니다.</p>}
      {selectedProduct && (!selectedProduct.sources.trim() || !selectedProduct.verified_on) &&
        <p className="text-xs text-amber-300">제품 공식 출처 또는 확인일 미등록: 공식 상세 정보는 제외됩니다.</p>}
      {missingCosmeticFields.length > 0 && <p className="text-xs text-amber-300">확인된 제품 정보 부족: {missingCosmeticFields.join(', ')}. 생성 시 임의 보완하지 않습니다.</p>}
      <details>
        <summary className="cursor-pointer text-sm text-blue-200">선택 정보 미리보기</summary>
        <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-black/30 p-3 text-xs leading-relaxed text-white/80">{JSON.stringify(preview, null, 2)}</pre>
      </details>
    </div>}
    </fieldset>
  </section>
}
