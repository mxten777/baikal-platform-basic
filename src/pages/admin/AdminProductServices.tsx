import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEOHead from '@/components/seo/SEOHead'
import { getBrands, type Brand } from '@/features/customer-brands/customerBrandService'
import {
  getProductServices, saveProductService,
  type ProductImage, type ProductInput, type ProductKind, type ProductService,
} from '@/features/product-services/productService'

const kindLabels: Record<ProductKind, string> = {
  cosmetic: '화장품',
  solution: '기업 솔루션',
  public_service: '공공 서비스',
  other_product: '기타 제품',
  other_service: '기타 서비스',
}
type TextKey = Exclude<keyof ProductInput, 'brand_id' | 'kind' | 'images' | 'verified_on' | 'active'>
type Field = { key: TextKey; label: string; multiline?: boolean; url?: boolean; required?: boolean }
const commonFields: Field[] = [
  { key: 'name', label: '명칭', required: true },
  { key: 'category', label: '분류' },
  { key: 'summary', label: '요약', multiline: true },
  { key: 'description', label: '상세 설명', multiline: true },
  { key: 'features', label: '주요 특징 및 차별점', multiline: true },
  { key: 'target_customers', label: '대상 고객', multiline: true },
  { key: 'pricing_details', label: '가격 및 구성', multiline: true },
  { key: 'detail_url', label: '공식 상세 페이지 URL', url: true },
  { key: 'marketing_messages', label: '마케팅 핵심 메시지', multiline: true },
  { key: 'cautions', label: '금지 표현 및 주의사항', multiline: true },
  { key: 'sources', label: '공식 정보 출처', multiline: true },
]
const cosmeticFields: Field[] = [
  { key: 'ingredients', label: '공식 성분', multiline: true },
  { key: 'cosmetic_effects', label: '공식 효능·기능', multiline: true },
  { key: 'volume', label: '용량' },
  { key: 'usage', label: '사용 방법', multiline: true },
  { key: 'usage_cautions', label: '사용 시 주의사항', multiline: true },
  { key: 'regular_price', label: '정상가' },
  { key: 'sale_price', label: '판매가' },
  { key: 'options', label: '제품 옵션', multiline: true },
]
const serviceFields: Field[] = [
  { key: 'purpose', label: '사업·서비스 목적', multiline: true },
  { key: 'functions', label: '주요 기능', multiline: true },
  { key: 'applicable_to', label: '적용 대상', multiline: true },
  { key: 'how_to_use', label: '활용 방법', multiline: true },
  { key: 'expected_benefits', label: '기대효과', multiline: true },
  { key: 'participation_info', label: '이용·참여 안내', multiline: true },
]
const emptyProduct: ProductInput = {
  brand_id: '', kind: 'cosmetic', name: '', category: '', summary: '', description: '', features: '',
  target_customers: '', pricing_details: '', detail_url: '', images: [], marketing_messages: '',
  cautions: '', sources: '', verified_on: null, ingredients: '', cosmetic_effects: '', volume: '',
  usage: '', usage_cautions: '', regular_price: '', sale_price: '', options: '', purpose: '',
  functions: '', applicable_to: '', how_to_use: '', expected_benefits: '', participation_info: '', active: true,
}
const inputClass = 'w-full rounded-lg border border-white/20 bg-[#161616] px-3 py-2.5 text-base text-white placeholder:text-white/50 focus:border-blue-400 focus:outline-none disabled:text-white/80'
const buttonClass = 'rounded-lg border border-white/25 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 disabled:opacity-50'

function message(error: unknown): string {
  return error instanceof Error ? error.message : typeof error === 'object' && error !== null && 'message' in error
    ? String(error.message) : '알 수 없는 오류가 발생했습니다.'
}
function brandName(brand: Brand): string {
  return [brand.name_ko, brand.name_en].filter(Boolean).join(' / ')
}

function Fields({ fields, form, disabled, onChange }: {
  fields: Field[]
  form: ProductInput
  disabled: boolean
  onChange: (key: TextKey, value: string) => void
}) {
  return <div className="grid gap-4 sm:grid-cols-2">
    {fields.map(field => <label key={field.key} className={field.multiline ? 'block sm:col-span-2' : 'block'}>
      <span className="mb-1.5 block text-sm font-medium text-white/80">{field.label}{field.required && ' *'}</span>
      {field.multiline
        ? <textarea className={inputClass} rows={3} value={form[field.key]} disabled={disabled}
            onChange={e => onChange(field.key, e.target.value)} />
        : <input className={inputClass} type={field.url ? 'url' : 'text'} required={field.required}
            value={form[field.key]} disabled={disabled} onChange={e => onChange(field.key, e.target.value)}
            placeholder={field.url ? 'https://' : undefined} />}
    </label>)}
  </div>
}

function Editor({ record, brands, defaultBrand, onClose }: {
  record: ProductService | null
  brands: Brand[]
  defaultBrand: string
  onClose: () => void
}) {
  const [editing, setEditing] = useState(!record)
  const [form, setForm] = useState<ProductInput>(() => {
    if (!record) return { ...emptyProduct, brand_id: defaultBrand }
    return {
      brand_id: record.brand_id, kind: record.kind, name: record.name, category: record.category,
      summary: record.summary, description: record.description, features: record.features,
      target_customers: record.target_customers, pricing_details: record.pricing_details, detail_url: record.detail_url,
      images: record.images, marketing_messages: record.marketing_messages, cautions: record.cautions,
      sources: record.sources, verified_on: record.verified_on, ingredients: record.ingredients,
      cosmetic_effects: record.cosmetic_effects, volume: record.volume, usage: record.usage,
      usage_cautions: record.usage_cautions, regular_price: record.regular_price, sale_price: record.sale_price,
      options: record.options, purpose: record.purpose, functions: record.functions, applicable_to: record.applicable_to,
      how_to_use: record.how_to_use, expected_benefits: record.expected_benefits,
      participation_info: record.participation_info, active: record.active,
    }
  })
  const [validation, setValidation] = useState('')
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => saveProductService({ ...form, name: form.name.trim() }, record?.id),
    onSuccess: () => { onClose(); void client.invalidateQueries({ queryKey: ['product-services'] }) },
  })
  function setText(key: TextKey, value: string) {
    setForm(previous => ({ ...previous, [key]: value }))
  }
  function setImage(index: number, key: keyof ProductImage, value: string) {
    setForm(previous => ({ ...previous, images: previous.images.map((image, i) =>
      i === index ? { ...image, [key]: value } : image) }))
  }
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.brand_id) {
      setValidation('브랜드와 명칭을 입력하세요.')
      return
    }
    if (form.images.some(image => {
      try { return !['http:', 'https:'].includes(new URL(image.url).protocol) } catch { return true }
    })) {
      setValidation('이미지 URL은 http 또는 https 주소를 입력하세요.')
      return
    }
    setValidation('')
    mutation.mutate()
  }
  const specificFields = form.kind === 'cosmetic' ? cosmeticFields
    : form.kind === 'solution' || form.kind === 'public_service' ? serviceFields : []

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4">
    <div role="dialog" aria-modal="true" aria-labelledby="product-editor-title"
      className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 bg-[#101010] shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
        <h2 id="product-editor-title" className="text-lg font-bold">제품·서비스 {record ? editing ? '수정' : '상세' : '등록'}</h2>
        <button type="button" onClick={onClose} className={buttonClass} aria-label="닫기"><X size={18} /></button>
      </div>
      <form onSubmit={submit} className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-1.5 block text-sm font-medium text-white/80">소속 브랜드 *</span>
            <select className={inputClass} value={form.brand_id} disabled={!editing} required
              onChange={e => { const value = e.currentTarget.value; setForm(previous => ({ ...previous, brand_id: value })) }}>
              <option value="">브랜드 선택</option>
              {brands.map(brand => <option key={brand.id} value={brand.id}>{brandName(brand)}{brand.active ? '' : ' (비활성)'}</option>)}
            </select>
          </label>
          <label><span className="mb-1.5 block text-sm font-medium text-white/80">유형 *</span>
            <select className={inputClass} value={form.kind} disabled={!editing}
              onChange={e => { const value = e.currentTarget.value as ProductKind; setForm(previous => ({ ...previous, kind: value })) }}>
              {(Object.keys(kindLabels) as ProductKind[]).map(kind => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-white/75">공식 자료로 확인되지 않은 정보는 비워 두세요. 유형을 변경해도 다른 유형의 기존 입력은 삭제되지 않습니다.</p>
        <Fields fields={commonFields} form={form} disabled={!editing} onChange={setText} />
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-white/80">공식 정보 확인일</span>
          <input className={inputClass} type="date" value={form.verified_on ?? ''} disabled={!editing}
            onChange={e => { const value = e.currentTarget.value; setForm(previous => ({ ...previous, verified_on: value || null })) }} />
        </label>
        {specificFields.length > 0 && <section className="space-y-4">
          <h3 className="text-base font-semibold">{kindLabels[form.kind]} 상세 정보</h3>
          <Fields fields={specificFields} form={form} disabled={!editing} onChange={setText} />
        </section>}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold">이미지</h3>
            {editing && <button type="button" className={buttonClass} onClick={() =>
              setForm(previous => ({ ...previous, images: [...previous.images, { url: '', source: '', rights: '' }] }))}>이미지 추가</button>}
          </div>
          <p className="text-sm text-white/75">첫 번째 이미지가 대표 이미지입니다. <Link className="text-blue-300 underline" to="/admin/media" target="_blank" rel="noreferrer">미디어 관리</Link>에서 업로드한 URL 또는 외부 URL을 입력하고 출처·활용 권한을 확인하세요.</p>
          {form.images.map((image, index) => <div key={index} className="space-y-3 rounded-xl border border-white/15 p-4">
            <div className="flex justify-between gap-2"><h4 className="text-sm font-semibold">{index === 0 ? '대표 이미지' : `추가 이미지 ${index}`}</h4>
              {editing && <button type="button" className={buttonClass} onClick={() =>
                setForm(previous => ({ ...previous, images: previous.images.filter((_, i) => i !== index) }))}>삭제</button>}</div>
            <label className="block"><span className="mb-1 block text-sm text-white/80">이미지 URL *</span>
              <input className={inputClass} type="url" required disabled={!editing} value={image.url}
                onChange={e => setImage(index, 'url', e.target.value)} placeholder="https://" /></label>
            {image.url && <img src={image.url} alt={`${index === 0 ? '대표' : '추가'} 이미지 미리보기`} className="max-h-40 max-w-full rounded-lg bg-white/10 object-contain" />}
            <label className="block"><span className="mb-1 block text-sm text-white/80">이미지 출처</span>
              <input className={inputClass} disabled={!editing} value={image.source} onChange={e => setImage(index, 'source', e.target.value)} /></label>
            <label className="block"><span className="mb-1 block text-sm text-white/80">이미지 활용 권한</span>
              <input className={inputClass} disabled={!editing} value={image.rights} onChange={e => setImage(index, 'rights', e.target.value)} placeholder="확인 필요" /></label>
          </div>)}
        </section>
        <label className="flex items-center gap-2 text-sm text-white/90">
          <input type="checkbox" checked={form.active} disabled={!editing}
            onChange={e => { const checked = e.currentTarget.checked; setForm(previous => ({ ...previous, active: checked })) }} /> 활성
        </label>
        {(validation || mutation.error) && <p role="alert" className="text-sm text-red-300">{validation || `저장 실패: ${message(mutation.error)}`}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={onClose}>닫기</button>
          {!editing ? <button key="edit" type="button" className={buttonClass} onClick={() => setEditing(true)}>수정</button>
            : <button key="save" type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50" disabled={mutation.isPending}>
                {mutation.isPending ? '저장 중...' : '저장'}
              </button>}
        </div>
      </form>
    </div>
  </div>
}

export default function AdminProductServices() {
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('')
  const [kindFilter, setKindFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [editor, setEditor] = useState<{ record: ProductService | null } | null>(null)
  const brands = useQuery({ queryKey: ['customer-brands', 'brands'], queryFn: getBrands })
  const products = useQuery({ queryKey: ['product-services'], queryFn: getProductServices })
  const brandList = brands.data ?? []
  const names = new Map(brandList.map(brand => [brand.id, brandName(brand)]))
  const categories = [...new Set((products.data ?? []).map(item => item.category).filter(Boolean))].sort()
  const term = search.trim().toLocaleLowerCase()
  const visible = (products.data ?? []).filter(item =>
    (!brandFilter || item.brand_id === brandFilter) &&
    (!kindFilter || item.kind === kindFilter) &&
    (!categoryFilter || item.category === categoryFilter) &&
    (!statusFilter || String(item.active) === statusFilter) &&
    [item.name, item.category, item.summary, names.get(item.brand_id) ?? ''].some(value => value.toLocaleLowerCase().includes(term)))
  const error = brands.error || products.error

  return <div className="mx-auto max-w-6xl space-y-6">
    <SEOHead title="제품·서비스 관리" noIndex />
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-bold">제품·서비스</h1>
        <p className="mt-2 text-sm text-white/75">브랜드별 제품과 서비스의 확인된 정보를 관리합니다.</p></div>
      <button type="button" className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500"
        onClick={() => setEditor({ record: null })}><Plus size={17} />제품·서비스 등록</button>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label><span className="mb-1 block text-sm text-white/80">검색</span>
        <input className={inputClass} value={search} onChange={e => setSearch(e.target.value)} placeholder="명칭·브랜드·분류 검색" /></label>
      <label><span className="mb-1 block text-sm text-white/80">브랜드</span>
        <select className={inputClass} value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
          <option value="">전체 브랜드</option>{brandList.map(brand => <option key={brand.id} value={brand.id}>{brandName(brand)}</option>)}
        </select></label>
      <label><span className="mb-1 block text-sm text-white/80">유형</span>
        <select className={inputClass} value={kindFilter} onChange={e => setKindFilter(e.target.value)}>
          <option value="">전체 유형</option>{(Object.keys(kindLabels) as ProductKind[]).map(kind => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}
        </select></label>
      <label><span className="mb-1 block text-sm text-white/80">분류</span>
        <select className={inputClass} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="">전체 분류</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}
        </select></label>
      <label><span className="mb-1 block text-sm text-white/80">상태</span>
        <select className={inputClass} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">전체 상태</option><option value="true">활성</option><option value="false">비활성</option>
        </select></label>
    </div>
    {error ? <div role="alert" className="rounded-xl border border-red-400/40 p-4 text-red-300">
      조회 실패: {message(error)} <button type="button" className={`${buttonClass} ml-2`} onClick={() => { void brands.refetch(); void products.refetch() }}>다시 시도</button>
    </div> : brands.isLoading || products.isLoading ? <p className="text-white/75">불러오는 중...</p>
      : <div className="space-y-3">
        {visible.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.03] p-4">
          <div className="min-w-0"><h2 className="break-words text-base font-semibold">{item.name}</h2>
            <p className="mt-1 break-words text-sm text-white/75">{names.get(item.brand_id) ?? '브랜드 확인 필요'} · {kindLabels[item.kind]} · {item.category || '분류 미입력'}</p></div>
          <div className="flex items-center gap-3"><span className={`text-sm ${item.active ? 'text-green-300' : 'text-white/70'}`}>{item.active ? '활성' : '비활성'}</span>
            <button type="button" className={buttonClass} onClick={() => setEditor({ record: item })}>상세·수정</button></div>
        </div>)}
        {visible.length === 0 && <p className="py-6 text-center text-white/75">표시할 항목이 없습니다.</p>}
      </div>}
    {editor && <Editor record={editor.record} brands={brandList} defaultBrand={brandFilter} onClose={() => setEditor(null)} />}
  </div>
}
