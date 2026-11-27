import { supabase } from '@/lib/supabase'

export interface Customer {
  id: string
  name: string
  customer_type: string
  contact_person: string
  contact_info: string
  website_url: string
  notes: string
  active: boolean
  created_at: string
  updated_at: string
}

export interface Brand {
  id: string
  customer_id: string | null
  name_ko: string
  name_en: string
  industry: string
  website_url: string
  logo_url: string
  image_url: string
  description: string
  philosophy: string
  positioning: string
  target_audience: string
  tone_guidelines: string
  marketing_messages: string
  cautions: string
  sources: string
  active: boolean
  created_at: string
  updated_at: string
}

export type CustomerInput = Omit<Customer, 'id' | 'created_at' | 'updated_at'>
export type BrandInput = Omit<Brand, 'id' | 'created_at' | 'updated_at'>

async function getAll<T>(table: 'customers' | 'brands'): Promise<T[]> {
  const rows: T[] = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from(table).select('*')
      .order('id').range(offset, offset + pageSize - 1)
    if (error) throw error
    const page = data as T[]
    rows.push(...page)
    if (page.length < pageSize) return rows
  }
}

export const getCustomers = () => getAll<Customer>('customers')
export const getBrands = () => getAll<Brand>('brands')

export async function saveCustomer(input: CustomerInput, id?: string): Promise<void> {
  const query = supabase.from('customers')
  const { error } = id
    ? await query.update(input).eq('id', id).select('id').single()
    : await query.insert(input).select('id').single()
  if (error) throw error
}

export async function saveBrand(input: BrandInput, id?: string): Promise<void> {
  const query = supabase.from('brands')
  const { error } = id
    ? await query.update(input).eq('id', id).select('id').single()
    : await query.insert(input).select('id').single()
  if (error) throw error
}
