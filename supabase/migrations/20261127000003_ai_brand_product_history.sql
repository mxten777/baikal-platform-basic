ALTER TABLE public.product_services
  ADD CONSTRAINT product_services_id_brand_unique UNIQUE (id, brand_id);

ALTER TABLE public.ai_contents
  ADD COLUMN brand_id uuid REFERENCES public.brands(id) ON DELETE RESTRICT,
  ADD COLUMN product_service_id uuid,
  ADD CONSTRAINT ai_contents_product_requires_brand
    CHECK (product_service_id IS NULL OR brand_id IS NOT NULL),
  ADD CONSTRAINT ai_contents_product_brand_fk
    FOREIGN KEY (product_service_id, brand_id)
    REFERENCES public.product_services(id, brand_id) ON DELETE RESTRICT;

CREATE INDEX ai_contents_brand_id_idx ON public.ai_contents(brand_id) WHERE brand_id IS NOT NULL;
CREATE INDEX ai_contents_product_service_id_idx ON public.ai_contents(product_service_id) WHERE product_service_id IS NOT NULL;
CREATE INDEX ai_content_outputs_channel_purpose_created_idx
  ON public.ai_content_outputs(channel, purpose, created_at DESC);
