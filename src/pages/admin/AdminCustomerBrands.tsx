import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import SEOHead from '@/components/seo/SEOHead'
import {
  getBrands, getCustomers, saveBrand, saveCustomer,
  type Brand, type BrandInput, type Customer, type CustomerInput,
} from '@/features/customer-brands/customerBrandService'

type Tab = 'customers' | 'brands'
type CustomerTextKey = Exclude<keyof CustomerInput, 'active'>
type BrandTextKey = Exclude<keyof BrandInput, 'active' | 'customer_id'>
type Field<K extends string> = { key: K; label: string; multiline?: boolean; url?: boolean; required?: boolean }

const customerFields: Field<CustomerTextKey>[] = [
  { key: 'name', label: '고객사명', required: true },
  { key: 'customer_type', label: '고객사 유형' },
  { key: 'contact_person', label: '담당자' },
  { key: 'contact_info', label: '연락처' },
  { key: 'website_url', label: '공식 홈페이지', url: true },
  { key: 'notes', label: '비고', multiline: true },
]
const brandFields: Field<BrandTextKey>[] = [
  { key: 'name_ko', label: '한글 명칭' },
  { key: 'name_en', label: '영문 명칭' },
  { key: 'industry', label: '업종·사업 분야' },
  { key: 'website_url', label: '공식 홈페이지', url: true },
  { key: 'logo_url', label: '로고 URL', url: true },
  { key: 'image_url', label: '대표 이미지 URL', url: true },
  { key: 'description', label: '브랜드 소개', multiline: true },
  { key: 'philosophy', label: '브랜드 철학', multiline: true },
  { key: 'positioning', label: '브랜드 포지셔닝', multiline: true },
  { key: 'target_audience', label: '타깃 고객', multiline: true },
  { key: 'tone_guidelines', label: '브랜드 문체·표현 기준', multiline: true },
  { key: 'marketing_messages', label: '핵심 마케팅 메시지', multiline: true },
  { key: 'cautions', label: '금지 표현·주의사항', multiline: true },
  { key: 'sources', label: '공식 정보 출처', multiline: true },
]
const emptyCustomer: CustomerInput = {
  name: '', customer_type: '', contact_person: '', contact_info: '', website_url: '', notes: '', active: true,
}
const emptyBrand: BrandInput = {
  customer_id: null, name_ko: '', name_en: '', industry: '', website_url: '', logo_url: '', image_url: '',
  description: '', philosophy: '', positioning: '', target_audience: '', tone_guidelines: '',
  marketing_messages: '', cautions: '', sources: '', active: true,
}
const inputClass = 'w-full rounded-lg border border-white/20 bg-[#161616] px-3 py-2.5 text-base text-white placeholder:text-white/50 focus:border-blue-400 focus:outline-none disabled:text-white/80'
const buttonClass = 'rounded-lg border border-white/25 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 disabled:opacity-50'

function message(error: unknown): string {
  return error instanceof Error ? error.message : typeof error === 'object' && error !== null && 'message' in error
    ? String(error.message) : '알 수 없는 오류가 발생했습니다.'
}

function TextFields<K extends string>({ fields, values, onChange, disabled }: {
  fields: Field<K>[]
  values: Record<K, string>
  onChange: (key: K, value: string) => void
  disabled: boolean
}) {
  return <div className="grid gap-4 sm:grid-cols-2">
    {fields.map(field => <label key={field.key} className={field.multiline ? 'block sm:col-span-2' : 'block'}>
      <span className="mb-1.5 block text-sm font-medium text-white/80">{field.label}{field.required && ' *'}</span>
      {field.multiline
        ? <textarea className={inputClass} rows={3} value={values[field.key]} disabled={disabled}
            onChange={e => onChange(field.key, e.target.value)} />
        : <input className={inputClass} type={field.url ? 'url' : 'text'} required={field.required}
            value={values[field.key]} disabled={disabled} onChange={e => onChange(field.key, e.target.value)}
            placeholder={field.url ? 'https://' : undefined} />}
    </label>)}
  </div>
}

function Editor({ tab, record, customers, onClose }: {
  tab: Tab
  record: Customer | Brand | null
  customers: Customer[]
  onClose: () => void
}) {
  const [editing, setEditing] = useState(!record)
  const [customer, setCustomer] = useState<CustomerInput>(() => tab === 'customers' && record
    ? { name: (record as Customer).name, customer_type: (record as Customer).customer_type,
      contact_person: (record as Customer).contact_person, contact_info: (record as Customer).contact_info,
      website_url: record.website_url, notes: (record as Customer).notes, active: record.active } : emptyCustomer)
  const [brand, setBrand] = useState<BrandInput>(() => {
    if (tab !== 'brands' || !record) return emptyBrand
    const item = record as Brand
    return {
      customer_id: item.customer_id, name_ko: item.name_ko, name_en: item.name_en, industry: item.industry,
      website_url: item.website_url, logo_url: item.logo_url, image_url: item.image_url,
      description: item.description, philosophy: item.philosophy, positioning: item.positioning,
      target_audience: item.target_audience, tone_guidelines: item.tone_guidelines,
      marketing_messages: item.marketing_messages, cautions: item.cautions, sources: item.sources, active: item.active,
    }
  })
  const [validation, setValidation] = useState('')
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: async () => {
      if (tab === 'customers') return saveCustomer({ ...customer, name: customer.name.trim() }, record?.id)
      return saveBrand({ ...brand, name_ko: brand.name_ko.trim(), name_en: brand.name_en.trim() }, record?.id)
    },
    onSuccess: () => {
      onClose()
      void client.invalidateQueries({ queryKey: ['customer-brands'] })
    },
  })
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (tab === 'brands' && !brand.name_ko.trim() && !brand.name_en.trim()) {
      setValidation('한글 명칭 또는 영문 명칭을 입력하세요.')
      return
    }
    if (tab === 'customers' && !customer.name.trim()) {
      setValidation('고객사명을 입력하세요.')
      return
    }
    setValidation('')
    mutation.mutate()
  }
  const active = tab === 'customers' ? customer.active : brand.active
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4">
    <div role="dialog" aria-modal="true" aria-labelledby="customer-brand-editor-title"
      className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 bg-[#101010] shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
        <h2 id="customer-brand-editor-title" className="text-lg font-bold">
          {tab === 'customers' ? '고객사' : '브랜드'} {record ? editing ? '수정' : '상세' : '등록'}
        </h2>
        <button type="button" onClick={onClose} className={buttonClass} aria-label="닫기"><X size={18} /></button>
      </div>
      <form onSubmit={submit} className="space-y-5 p-5">
        {tab === 'customers'
          ? <TextFields fields={customerFields} values={customer} disabled={!editing}
              onChange={(key, value) => setCustomer(previous => ({ ...previous, [key]: value }))} />
          : <>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-white/80">소속 고객사</span>
                <select className={inputClass} disabled={!editing} value={brand.customer_id ?? ''}
                  onChange={e => setBrand(previous => ({ ...previous, customer_id: e.target.value || null }))}>
                  <option value="">확인 필요</option>
                  {customers.map(item => <option key={item.id} value={item.id}>{item.name}{item.active ? '' : ' (비활성)'}</option>)}
                </select>
              </label>
              <p className="text-sm text-white/75">명칭은 한글 또는 영문 중 하나 이상 입력하세요. 이미지는 미디어 관리에서 업로드 후 URL을 복사하거나 외부 URL을 입력하세요.</p>
              <TextFields fields={brandFields} values={brand} disabled={!editing}
                onChange={(key, value) => setBrand(previous => ({ ...previous, [key]: value }))} />
              {(brand.logo_url || brand.image_url) && <div className="flex flex-wrap gap-4">
                {brand.logo_url && <img src={brand.logo_url} alt="로고 미리보기" className="h-24 max-w-full rounded-lg bg-white/10 object-contain" />}
                {brand.image_url && <img src={brand.image_url} alt="대표 이미지 미리보기" className="h-24 max-w-full rounded-lg bg-white/10 object-contain" />}
              </div>}
            </>}
        <label className="flex items-center gap-2 text-sm text-white/90">
          <input type="checkbox" checked={active} disabled={!editing}
            onChange={e => {
              const checked = e.currentTarget.checked
              if (tab === 'customers') setCustomer(previous => ({ ...previous, active: checked }))
              else setBrand(previous => ({ ...previous, active: checked }))
            }} />
          활성
        </label>
        {(validation || mutation.error) && <p role="alert" className="text-sm text-red-300">
          {validation || `저장 실패: ${message(mutation.error)}`}
        </p>}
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

export default function AdminCustomerBrands() {
  const [tab, setTab] = useState<Tab>('brands')
  const [search, setSearch] = useState('')
  const [customerFilter, setCustomerFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [editor, setEditor] = useState<{ tab: Tab; record: Customer | Brand | null } | null>(null)
  const customers = useQuery({ queryKey: ['customer-brands', 'customers'], queryFn: getCustomers })
  const brands = useQuery({ queryKey: ['customer-brands', 'brands'], queryFn: getBrands })
  const customerList = customers.data ?? []
  const customerNames = new Map(customerList.map(customer => [customer.id, customer.name]))
  const term = search.trim().toLocaleLowerCase()
  const matches = (values: string[]) => values.some(value => value.toLocaleLowerCase().includes(term))
  const visibleCustomers = customerList.filter(item =>
    (!statusFilter || String(item.active) === statusFilter) &&
    matches([item.name, item.customer_type, item.contact_person, item.contact_info]))
  const visibleBrands = (brands.data ?? []).filter(item =>
    (!statusFilter || String(item.active) === statusFilter) &&
    (!customerFilter || (customerFilter === 'unassigned' ? !item.customer_id : item.customer_id === customerFilter)) &&
    matches([item.name_ko, item.name_en, item.industry, customerNames.get(item.customer_id ?? '') ?? '']))
  const error = customers.error || brands.error

  return <div className="mx-auto max-w-6xl space-y-6">
    <SEOHead title="고객사·브랜드 관리" noIndex />
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-bold">고객사·브랜드</h1>
        <p className="mt-2 text-sm text-white/75">고객사와 소속 브랜드의 공식 정보를 관리합니다.</p></div>
      <button type="button" className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500"
        onClick={() => setEditor({ tab, record: null })}><Plus size={17} />{tab === 'customers' ? '고객사' : '브랜드'} 등록</button>
    </div>
    <div className="flex gap-2" aria-label="관리 유형">
      {(['brands', 'customers'] as const).map(item => <button key={item} type="button"
        aria-pressed={tab === item} className={`${buttonClass} ${tab === item ? 'border-blue-400 bg-blue-600/30' : ''}`}
        onClick={() => { setTab(item); setSearch(''); setStatusFilter('') }}>
        {item === 'brands' ? '브랜드' : '고객사'}
      </button>)}
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label><span className="mb-1 block text-sm text-white/80">검색</span>
        <input className={inputClass} value={search} onChange={e => setSearch(e.target.value)} placeholder="이름 또는 분야 검색" /></label>
      {tab === 'brands' && <label><span className="mb-1 block text-sm text-white/80">고객사</span>
        <select className={inputClass} value={customerFilter} onChange={e => setCustomerFilter(e.target.value)}>
          <option value="">전체 고객사</option><option value="unassigned">소속 확인 필요</option>
          {customerList.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>}
      <label><span className="mb-1 block text-sm text-white/80">상태</span>
        <select className={inputClass} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">전체 상태</option><option value="true">활성</option><option value="false">비활성</option>
        </select></label>
    </div>
    {error ? <div role="alert" className="rounded-xl border border-red-400/40 p-4 text-red-300">
      조회 실패: {message(error)} <button type="button" className={`${buttonClass} ml-2`} onClick={() => { void customers.refetch(); void brands.refetch() }}>다시 시도</button>
    </div> : customers.isLoading || brands.isLoading ? <p className="text-white/75">불러오는 중...</p>
      : <div className="space-y-3">
        {(tab === 'customers' ? visibleCustomers : visibleBrands).map(item => {
          const isBrand = 'name_ko' in item
          const title = isBrand ? [item.name_ko, item.name_en].filter(Boolean).join(' / ') : item.name
          const detail = isBrand
            ? `${customerNames.get(item.customer_id ?? '') ?? '소속 확인 필요'} · ${item.industry || '분야 미입력'}`
            : `${item.customer_type || '유형 미입력'} · ${customerList.length ? (brands.data ?? []).filter(brand => brand.customer_id === item.id).length : 0}개 브랜드`
          return <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.03] p-4">
            <div className="min-w-0"><h2 className="break-words text-base font-semibold">{title}</h2>
              <p className="mt-1 break-words text-sm text-white/75">{detail}</p></div>
            <div className="flex items-center gap-3"><span className={`text-sm ${item.active ? 'text-green-300' : 'text-white/70'}`}>{item.active ? '활성' : '비활성'}</span>
              <button type="button" className={buttonClass} onClick={() => setEditor({ tab, record: item })}>상세·수정</button></div>
          </div>
        })}
        {(tab === 'customers' ? visibleCustomers.length : visibleBrands.length) === 0 && <p className="py-6 text-center text-white/75">표시할 항목이 없습니다.</p>}
      </div>}
    {editor && <Editor tab={editor.tab} record={editor.record} customers={customerList} onClose={() => setEditor(null)} />}
  </div>
}
