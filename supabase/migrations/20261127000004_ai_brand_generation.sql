ALTER TABLE public.ai_contents
  DROP CONSTRAINT ai_contents_source_type_check,
  ADD CONSTRAINT ai_contents_source_type_check
    CHECK (source_type IN ('direct', 'blog', 'project', 'brand_product')),
  ADD COLUMN source_snapshot jsonb,
  ADD CONSTRAINT ai_contents_brand_product_source
    CHECK (source_type <> 'brand_product' OR
      (brand_id IS NOT NULL AND source_snapshot IS NOT NULL
       AND body IS NULL AND source_content_id IS NULL AND source_project_id IS NULL));

ALTER TABLE public.ai_content_outputs
  ADD COLUMN usage jsonb,
  ADD COLUMN configured_model text;

CREATE FUNCTION public.save_brand_marketing_generation(
  p_user_id uuid, p_snapshot jsonb, p_content text, p_usage jsonb, p_configured_model text
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_content_id uuid;
  v_output_id uuid;
BEGIN
  INSERT INTO public.ai_contents
    (title, content_kind, source_type, brand, brand_id, product_service_id, source_snapshot, status, created_by)
  VALUES (
    COALESCE(p_snapshot->'product_service'->>'name', p_snapshot->'brand'->>'name_ko', p_snapshot->'brand'->>'name_en'),
    COALESCE(p_snapshot->'product_service'->>'kind', 'brand'),
    'brand_product', COALESCE(p_snapshot->'brand'->>'name_ko', p_snapshot->'brand'->>'name_en'),
    (p_snapshot->'brand'->>'id')::uuid, (p_snapshot->'product_service'->>'id')::uuid,
    p_snapshot, 'ready', p_user_id
  ) RETURNING id INTO v_content_id;
  INSERT INTO public.ai_content_outputs
    (ai_content_id, channel, purpose, tone, output_text, status, created_by, usage, configured_model)
  VALUES (
    v_content_id, p_snapshot->>'channel', p_snapshot->>'purpose', p_snapshot->>'tone',
    p_content, 'draft', p_user_id, p_usage, p_configured_model
  ) RETURNING id INTO v_output_id;
  RETURN v_output_id;
END;
$$;
REVOKE ALL ON FUNCTION public.save_brand_marketing_generation(uuid, jsonb, text, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_brand_marketing_generation(uuid, jsonb, text, jsonb, text) TO service_role;
