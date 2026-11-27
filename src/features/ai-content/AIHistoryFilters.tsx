import { useQuery } from '@tanstack/react-query'
import { getBrands } from '@/features/customer-brands/customerBrandService'
import { getProductServices } from '@/features/product-services/productService'
import { BRAND_PRODUCT_PURPOSES } from './brandProductRequest'
import type { AIHistoryFilters } from './aiContentService'

const channels = [
  ['instagram', 'Instagram'], ['threads', 'Threads'], ['naver_blog', '네이버 블로그'],
  ['reels', 'Reels'], ['website', '웹사이트'], ['press_release', '보도자료'],
]
const legacyPurposes = [
  { value: 'promotion', label: '프로모션' },
  { value: 'education', label: '정보 제공' },
  { value: 'announcement', label: '공지' },
]

export default function AIHistoryFilters({ filters, onChange }: {
  filters: AIHistoryFilters
  onChange: (filters: AIHistoryFilters) => void
}) {
  const brands = useQuery({ queryKey: ['customer-brands', 'brands'], queryFn: getBrands })
  const products = useQuery({ queryKey: ['product-services'], queryFn: getProductServices })
  const error = brands.error || products.error
  return <div className="grid gap-3 px-5 pt-4 sm:grid-cols-2 lg:grid-cols-4">
    {error && <p role="alert" className="text-sm text-red-300 sm:col-span-2 lg:col-span-4">이력 필터 조회 실패: {error.message}</p>}
    <label className="text-sm text-white/75">브랜드
      <select aria-label="이력 브랜드" className="admin-input mt-1 w-full" value={filters.brandId ?? ''} disabled={brands.isLoading || Boolean(brands.error)}
        onChange={e => onChange({ ...filters, brandId: e.target.value || undefined, productServiceId: undefined })}>
        <option value="">전체 브랜드</option>
        {(brands.data ?? []).map(brand => <option key={brand.id} value={brand.id}>
          {[brand.name_ko, brand.name_en].filter(Boolean).join(' / ')}{brand.active ? '' : ' (비활성)'}
        </option>)}
      </select>
    </label>
    <label className="text-sm text-white/75">제품·서비스
      <select aria-label="이력 제품·서비스" className="admin-input mt-1 w-full" value={filters.productServiceId ?? ''}
        disabled={!filters.brandId || products.isLoading || Boolean(products.error)}
        onChange={e => onChange({ ...filters, productServiceId: e.target.value || undefined })}>
        <option value="">전체 제품·서비스</option>
        {(products.data ?? []).filter(product => product.brand_id === filters.brandId).map(product =>
          <option key={product.id} value={product.id}>{product.name}{product.active ? '' : ' (비활성)'}</option>)}
      </select>
    </label>
    <label className="text-sm text-white/75">채널
      <select aria-label="이력 채널" className="admin-input mt-1 w-full" value={filters.channel ?? ''} onChange={e => onChange({ ...filters, channel: e.target.value || undefined })}>
        <option value="">전체 채널</option>{channels.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label className="text-sm text-white/75">목적
      <select aria-label="이력 목적" className="admin-input mt-1 w-full" value={filters.purpose ?? ''} onChange={e => onChange({ ...filters, purpose: e.target.value || undefined })}>
        <option value="">전체 목적</option>{[...legacyPurposes, ...BRAND_PRODUCT_PURPOSES].map(option =>
          <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  </div>
}
