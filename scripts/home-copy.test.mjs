import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'

const jsx = (type, props) => typeof type === 'function' ? type(props) : ({ type, props })

function render(path, extra = {}) {
  const compiled = ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } },
  )
  const modules = {
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    'react-router-dom': { Link: 'link' },
    'lucide-react': new Proxy({}, { get: () => 'icon' }),
    ...extra,
  }
  const exports = {}
  vm.runInNewContext(compiled.outputText, {
    exports,
    require(name) {
      assert.ok(Object.hasOwn(modules, name), `Unexpected import: ${name}`)
      return modules[name]
    },
  })
  return exports.default()
}

function nodes(tree) {
  if (!tree || typeof tree !== 'object') return []
  if (Array.isArray(tree)) return tree.flatMap(nodes)
  return [tree, ...nodes(tree.props?.children)]
}

function text(tree) {
  if (typeof tree === 'string') return tree
  if (Array.isArray(tree)) return tree.map(text).join('')
  return tree && typeof tree === 'object' ? text(tree.props?.children) : ''
}

test('THE LIT case distinguishes website deployment from unverified CMS and reservation operation', () => {
  const tree = render('../src/components/home/ProjectsSection.tsx', {
    '@/features/projects/useProjects': { useFeaturedProjects: () => ({ data: [], isLoading: false }) },
  })
  const article = nodes(tree)
    .find(n => n.type === 'article' && nodes(n).some(c => c.type === 'h3' && text(c).replace(/\s+/g, ' ') === 'THE LIT'))
  assert.ok(article)
  const copy = text(article)
  assert.ok(copy.includes('브랜드 홈페이지 리뉴얼 · 반응형 UI · Supabase 기반 CMS 구현'))
  assert.ok(copy.includes('브랜드 홈페이지 운영 배포'))
  assert.ok(copy.includes('예약은 신청 화면·관련 코드 구현 범위'))
  assert.ok(copy.includes('CMS CRUD·예약 접수 운영은 별도 검증 대상'))
  for (const unsupported of ['AI Marketing Engine', 'AI 기반 디지털 플랫폼', '운영 중', 'Powered by BAIKAL AI Platform']) {
    assert.ok(!copy.includes(unsupported), unsupported)
  }
  const link = nodes(article).find(n => n.type === 'link')
  assert.equal(link.props.to, '/projects/the-lit-digital-renewal')
})

test('featured project query is preserved and the featured case is not listed twice', () => {
  const projects = [
    { id: 1, slug: 'the-lit-digital-renewal', title: 'THE LIT' },
    ...[2, 3, 4, 5, 6].map(id => ({ id, slug: `p-${id}`, title: `P${id}` })),
  ]
  const tree = render('../src/components/home/ProjectsSection.tsx', {
    '@/features/projects/useProjects': { useFeaturedProjects(limit) {
      assert.equal(limit, 6)
      return { data: projects, isLoading: false }
    } },
  })
  const hrefs = nodes(tree).filter(n => n.type === 'link').map(n => n.props.to)
  assert.deepEqual(hrefs.filter(h => h.startsWith('/projects/')), [
    '/projects/the-lit-digital-renewal', '/projects/p-2', '/projects/p-3', '/projects/p-4', '/projects/p-5',
  ])
  assert.ok(hrefs.includes('/projects'))
})

test('hero and business areas keep existing destinations and avoid unverified claims', () => {
  const hero = render('../src/components/home/HeroSection.tsx')
  const business = render('../src/components/home/BusinessSection.tsx')
  const hrefs = nodes(hero).filter(n => n.type === 'link').map(n => n.props.to)
  for (const to of ['/solutions', '/projects', '/services', '/solutions/baikal-ai-engine']) assert.ok(hrefs.includes(to), to)
  for (const unsupported of ['고객사', '%', '명 이상', '건 이상']) {
    assert.ok(!text(hero).includes(unsupported) && !text(business).includes(unsupported), unsupported)
  }
})
