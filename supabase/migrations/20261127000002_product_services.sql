CREATE TABLE public.product_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brands(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('cosmetic', 'solution', 'public_service', 'other_product', 'other_service')),
  name text NOT NULL CHECK (length(btrim(name)) > 0),
  category text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  features text NOT NULL DEFAULT '',
  target_customers text NOT NULL DEFAULT '',
  pricing_details text NOT NULL DEFAULT '',
  detail_url text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(images) = 'array'),
  marketing_messages text NOT NULL DEFAULT '',
  cautions text NOT NULL DEFAULT '',
  sources text NOT NULL DEFAULT '',
  verified_on date,
  ingredients text NOT NULL DEFAULT '',
  cosmetic_effects text NOT NULL DEFAULT '',
  volume text NOT NULL DEFAULT '',
  usage text NOT NULL DEFAULT '',
  usage_cautions text NOT NULL DEFAULT '',
  regular_price text NOT NULL DEFAULT '',
  sale_price text NOT NULL DEFAULT '',
  options text NOT NULL DEFAULT '',
  purpose text NOT NULL DEFAULT '',
  functions text NOT NULL DEFAULT '',
  applicable_to text NOT NULL DEFAULT '',
  how_to_use text NOT NULL DEFAULT '',
  expected_benefits text NOT NULL DEFAULT '',
  participation_info text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX product_services_brand_id_idx ON public.product_services(brand_id);
CREATE TRIGGER product_services_updated_at BEFORE UPDATE ON public.product_services
  FOR EACH ROW EXECUTE FUNCTION public.set_customer_brand_updated_at();

ALTER TABLE public.product_services ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_services FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.product_services TO authenticated;
GRANT ALL ON public.product_services TO service_role;
CREATE POLICY product_services_admin ON public.product_services FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin')
  WITH CHECK (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin');

INSERT INTO public.product_services (
  id, brand_id, kind, name, category, detail_url, images, sources, verified_on, regular_price, sale_price
) VALUES (
  '6e1d9563-7dc5-4db4-b47d-64d47c906021',
  '6e1d9563-7dc5-4db4-b47d-64d47c906012',
  'cosmetic', '데일리 틴티드 선쿠션', '화장품',
  'https://adelio.co.kr/product/detail.html?product_no=89',
  '[{"url":"https://ecimg.cafe24img.com/pg697b63989678045/pna2023/web/product/big/20260731/d295abe51001b09ecab5682854ca50a1.jpg","source":"https://adelio.co.kr/product/detail.html?product_no=89","rights":"활용 권한 확인 필요"}]'::jsonb,
  'https://adelio.co.kr/product/detail.html?product_no=89', '2026-11-27', '34,000원', '33,000원'
);

INSERT INTO public.product_services (
  id, brand_id, kind, name, category, summary, detail_url, sources, verified_on
) VALUES (
  '6e1d9563-7dc5-4db4-b47d-64d47c906022',
  '6e1d9563-7dc5-4db4-b47d-64d47c906011',
  'solution', 'BAIKAL AI Engine', 'AI 플랫폼', 'BAIKAL 제품과 고객 서비스를 위한 공통 AI 실행 엔진',
  'https://www.baikalsys.kr/solutions/baikal-ai-engine',
  'https://www.baikalsys.kr/solutions/baikal-ai-engine', '2026-11-27'
);
