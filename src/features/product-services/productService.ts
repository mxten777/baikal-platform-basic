import { supabase } from '@/lib/supabase'

export type ProductKind = 'cosmetic' | 'solution' | 'public_service' | 'other_product' | 'other_service'
export interface ProductImage {
  url: string
  source: string
  rights: string
}
export interface ProductService {
  id: string
  brand_id: string
  kind: ProductKind
  name: string
  category: string
  summary: string
  description: string
  features: string
  target_customers: string
  pricing_details: string
  detail_url: string
  images: ProductImage[]
  marketing_messages: string
  cautions: string
  sources: string
  verified_on: string | null
  ingredients: string
  cosmetic_effects: string
  volume: string
  usage: string
  usage_cautions: string
  regular_price: string
  sale_price: string
  options: string
  purpose: string
  functions: string
  applicable_to: string
  how_to_use: string
  expected_benefits: string
  participation_info: string
  active: boolean
  created_at: string
  updated_at: string
}

export type ProductInput = Omit<ProductService, 'id' | 'created_at' | 'updated_at'>

export async function getProductServices(): Promise<ProductService[]> {
  const rows: ProductService[] = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('product_services').select('*')
      .order('id').range(offset, offset + pageSize - 1)
    if (error) throw error
    const page = data as ProductService[]
    rows.push(...page)
    if (page.length < pageSize) return rows
  }
}

export async function saveProductService(input: ProductInput, id?: string): Promise<void> {
  const query = supabase.from('product_services')
  const { error } = id
    ? await query.update(input).eq('id', id).select('id').single()
    : await query.insert(input).select('id').single()
  if (error) throw error
}
