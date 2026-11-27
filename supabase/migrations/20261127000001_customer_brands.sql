CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) > 0),
  customer_type text NOT NULL DEFAULT '',
  contact_person text NOT NULL DEFAULT '',
  contact_info text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES public.customers(id) ON DELETE RESTRICT,
  name_ko text NOT NULL DEFAULT '',
  name_en text NOT NULL DEFAULT '',
  industry text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  logo_url text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  philosophy text NOT NULL DEFAULT '',
  positioning text NOT NULL DEFAULT '',
  target_audience text NOT NULL DEFAULT '',
  tone_guidelines text NOT NULL DEFAULT '',
  marketing_messages text NOT NULL DEFAULT '',
  cautions text NOT NULL DEFAULT '',
  sources text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(btrim(name_ko)) > 0 OR length(btrim(name_en)) > 0)
);

CREATE INDEX brands_customer_id_idx ON public.brands(customer_id);

CREATE FUNCTION public.set_customer_brand_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;
CREATE TRIGGER customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_customer_brand_updated_at();
CREATE TRIGGER brands_updated_at BEFORE UPDATE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.set_customer_brand_updated_at();

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.customers, public.brands FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.customers, public.brands TO authenticated;
GRANT ALL ON public.customers, public.brands TO service_role;
CREATE POLICY customers_admin ON public.customers FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin')
  WITH CHECK (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin');
CREATE POLICY brands_admin ON public.brands FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin')
  WITH CHECK (auth.uid() IS NOT NULL AND COALESCE(auth.jwt()->'app_metadata'->>'role', '') = 'admin');

INSERT INTO public.customers (id, name, customer_type, website_url)
VALUES ('6e1d9563-7dc5-4db4-b47d-64d47c906001', '바이칼시스템즈', '기업', 'https://www.baikalsys.kr');

INSERT INTO public.brands (id, customer_id, name_ko, name_en, industry, website_url, sources)
VALUES
  ('6e1d9563-7dc5-4db4-b47d-64d47c906011', '6e1d9563-7dc5-4db4-b47d-64d47c906001', '', 'BAIKAL',
   '기업 및 솔루션 마케팅', 'https://www.baikalsys.kr', 'https://www.baikalsys.kr'),
  ('6e1d9563-7dc5-4db4-b47d-64d47c906012', NULL, '', 'ADELIO',
   '화장품 및 SNS 마케팅', '', ''),
  ('6e1d9563-7dc5-4db4-b47d-64d47c906013', NULL, '어르신 지혜은행', '',
   '사업 및 서비스 홍보', '', '');
