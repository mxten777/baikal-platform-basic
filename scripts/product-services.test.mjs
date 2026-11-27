import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import vm from 'node:vm'
import { PGlite } from '@electric-sql/pglite'
import ts from 'typescript'

test('product migration seeds verified records and enforces brand relation and admin RLS', async () => {
  const db = new PGlite()
  try {
    await db.exec(`
      CREATE ROLE anon;
      CREATE ROLE authenticated;
      CREATE ROLE service_role;
      CREATE SCHEMA auth;
      CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
        SELECT COALESCE(NULLIF(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
      $$;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
        SELECT NULLIF(auth.jwt()->>'sub', '')::uuid
      $$;
      GRANT USAGE ON SCHEMA public, auth TO anon, authenticated;
      GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA auth TO anon, authenticated;
      CREATE TABLE public.brands (id uuid PRIMARY KEY, customer_id uuid);
      CREATE FUNCTION public.set_customer_brand_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN NEW.updated_at = now(); RETURN NEW; END
      $$;
      INSERT INTO public.brands (id) VALUES
        ('6e1d9563-7dc5-4db4-b47d-64d47c906011'),
        ('6e1d9563-7dc5-4db4-b47d-64d47c906012'),
        ('6e1d9563-7dc5-4db4-b47d-64d47c906013');
    `)
    await db.exec(await readFile(new URL('../supabase/migrations/20261127000002_product_services.sql', import.meta.url), 'utf8'))
    await db.exec(`SET ROLE authenticated; SET request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","app_metadata":{"role":"admin"}}'`)
    const seed = await db.query('SELECT name, kind, brand_id, regular_price, sale_price, images FROM public.product_services ORDER BY id')
    assert.deepEqual(seed.rows.map(row => row.name), ['데일리 틴티드 선쿠션', 'BAIKAL AI Engine'])
    assert.equal(seed.rows[0].brand_id, '6e1d9563-7dc5-4db4-b47d-64d47c906012')
    assert.equal(seed.rows[0].regular_price, '34,000원')
    assert.equal(seed.rows[0].sale_price, '33,000원')
    assert.equal(seed.rows[0].images[0].rights, '활용 권한 확인 필요')
    await db.query(`INSERT INTO public.product_services (brand_id, kind, name)
      VALUES ('6e1d9563-7dc5-4db4-b47d-64d47c906013', 'public_service', 'Test one'),
             ('6e1d9563-7dc5-4db4-b47d-64d47c906013', 'other_service', 'Test two')`)
    await db.query("UPDATE public.product_services SET active = false, category = 'Test' WHERE name = 'Test one'")
    assert.equal((await db.query("SELECT count(*)::int AS count FROM public.product_services WHERE category = 'Test' AND active = false")).rows[0].count, 1)
    await assert.rejects(db.query("INSERT INTO public.product_services (brand_id, kind, name) VALUES ('00000000-0000-0000-0000-000000000099', 'cosmetic', 'No brand')"), /foreign key/i)
    await assert.rejects(db.query("INSERT INTO public.product_services (brand_id, kind, name) VALUES ('6e1d9563-7dc5-4db4-b47d-64d47c906012', 'invalid', 'Invalid kind')"), /check constraint/i)
    await assert.rejects(db.query("UPDATE public.product_services SET images = '{}'::jsonb WHERE name = 'Test one'"), /check constraint/i)
    await assert.rejects(db.query("DELETE FROM public.product_services WHERE name = 'Test one'"), /permission denied/i)
    await db.exec(`SET request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","user_metadata":{"role":"admin"}}'`)
    assert.equal((await db.query('SELECT count(*)::int AS count FROM public.product_services')).rows[0].count, 0)
    await assert.rejects(db.query("INSERT INTO public.product_services (brand_id, kind, name) VALUES ('6e1d9563-7dc5-4db4-b47d-64d47c906012', 'cosmetic', 'unauthorized')"), /row-level security/i)
    await db.exec('SET ROLE anon')
    await assert.rejects(db.query('SELECT * FROM public.product_services'), /permission denied/i)
  } finally {
    await db.close()
  }
})

test('product management data is excluded from session telemetry', async () => {
  const source = (await readFile(new URL('../src/lib/sentry.ts', import.meta.url), 'utf8'))
    .replaceAll('import.meta.env', 'mockEnv')
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  let options
  let sent = 0
  const sentry = {
    init: value => { options = value },
    browserTracingIntegration: () => ({}), replayIntegration: () => ({}),
    makeFetchTransport: () => ({ send: async () => { sent++ }, flush: async () => true }),
    getCurrentScope: () => ({ clearBreadcrumbs() {} }), getReplay: () => ({ stop: async () => {} }),
  }
  const exports = {}
  const window = { location: { pathname: '/admin/product-services' } }
  vm.runInNewContext(js, { exports, window, require: () => sentry, mockEnv: { VITE_SENTRY_DSN: 'mock' } })
  exports.initSentry()
  exports.protectInquiryTelemetry()
  await options.transport({}).send([{}, []])
  assert.equal(sent, 0)
  window.location.pathname = '/'
  assert.equal(options.beforeSend({}), null)
})
