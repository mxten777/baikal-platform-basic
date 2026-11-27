import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import vm from 'node:vm'
import { PGlite } from '@electric-sql/pglite'
import ts from 'typescript'

test('customer and brand migration enforces admin access and preserves relations', async () => {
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
    `)
    await db.exec(await readFile(new URL('../supabase/migrations/20261127000001_customer_brands.sql', import.meta.url), 'utf8'))
    await db.exec(`SET ROLE authenticated; SET request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","app_metadata":{"role":"admin"}}'`)
    const seeded = await db.query('SELECT name_ko, name_en, customer_id FROM public.brands ORDER BY id')
    assert.deepEqual(seeded.rows.map(row => row.name_en || row.name_ko), ['BAIKAL', 'ADELIO', '어르신 지혜은행'])
    assert.equal(seeded.rows[1].customer_id, null)
    assert.equal(seeded.rows[2].customer_id, null)
    const client = await db.query("INSERT INTO public.customers (name) VALUES ('테스트 고객사') RETURNING id")
    const id = client.rows[0].id
    await db.query("INSERT INTO public.brands (customer_id, name_en) VALUES ($1, 'ONE'), ($1, 'TWO')", [id])
    assert.equal((await db.query('SELECT count(*)::int AS count FROM public.brands WHERE customer_id = $1', [id])).rows[0].count, 2)
    await db.query("UPDATE public.brands SET active = false, name_en = 'UPDATED' WHERE customer_id = $1 AND name_en = 'ONE'", [id])
    assert.equal((await db.query("SELECT count(*)::int AS count FROM public.brands WHERE customer_id = $1 AND active = false AND name_en = 'UPDATED'", [id])).rows[0].count, 1)
    await assert.rejects(db.query("INSERT INTO public.brands (customer_id, name_en) VALUES ('00000000-0000-0000-0000-000000000099', 'BAD')"), /foreign key/i)
    await assert.rejects(db.query("INSERT INTO public.brands (name_ko, name_en) VALUES (' ', '')"), /check constraint/i)
    await assert.rejects(db.query('DELETE FROM public.customers WHERE id = $1', [id]), /permission denied/i)
    await db.exec(`SET request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","user_metadata":{"role":"admin"}}'`)
    assert.equal((await db.query('SELECT count(*)::int AS count FROM public.brands')).rows[0].count, 0)
    await assert.rejects(db.query("INSERT INTO public.customers (name) VALUES ('unauthorized')"), /row-level security/i)
    await db.exec('SET ROLE anon')
    await assert.rejects(db.query('SELECT * FROM public.customers'), /permission denied/i)
  } finally {
    await db.close()
  }
})

test('customer contact data is excluded from telemetry after visiting the admin page', async () => {
  const source = (await readFile(new URL('../src/lib/sentry.ts', import.meta.url), 'utf8'))
    .replaceAll('import.meta.env', 'mockEnv')
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  let options
  let sent = 0
  let stopped = 0
  const sentry = {
    init: value => { options = value },
    browserTracingIntegration: () => ({}), replayIntegration: () => ({}),
    makeFetchTransport: () => ({ send: async () => { sent++ }, flush: async () => true }),
    getCurrentScope: () => ({ clearBreadcrumbs() {} }),
    getReplay: () => ({ stop: async () => { stopped++ } }),
  }
  const exports = {}
  const window = { location: { pathname: '/admin/customer-brands' } }
  vm.runInNewContext(js, { exports, window, require: () => sentry, mockEnv: { VITE_SENTRY_DSN: 'mock' } })
  exports.initSentry()
  exports.protectInquiryTelemetry()
  await options.transport({}).send([{}, []])
  assert.equal(stopped, 1)
  assert.equal(sent, 0)
  assert.equal(options.beforeSend({}), null)
  window.location.pathname = '/'
  assert.equal(options.beforeSend({}), null)
})
