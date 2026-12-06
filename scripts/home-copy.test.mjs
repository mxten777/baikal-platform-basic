import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'

const jsx = (type, props) => typeof type === 'function' ? type(props) : ({ type, props })
const imageExports = {}
vm.runInNewContext(ts.transpileModule(
  readFileSync(new URL('../src/lib/projectImages.ts', import.meta.url), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, { exports: imageExports })

function render(path, extra = {}) {
  const compiled = ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } },
  )
  const modules = {
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    'react-router-dom': { Link: 'link' },
    'lucide-react': new Proxy({}, { get: () => 'icon' }),
    '@/lib/projectImages': imageExports,
    '@/components/content/ContentImage': { default: 'content-image' },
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

test('signature imagery is placed in its intended sections with appropriate loading', () => {
  const hero = nodes(render('../src/components/home/HeroSection.tsx')).find(n => n.type === 'img')
  const business = nodes(render('../src/components/home/BusinessSection.tsx')).find(n => n.type === 'img')
  const engine = nodes(render('../src/components/home/FeaturedSection.tsx')).find(n => n.type === 'img')
  assert.equal(hero.props.src, '/images/brand/signature-ai-hero.webp')
  assert.equal(hero.props.fetchPriority, 'high')
  assert.equal(business.props.src, '/images/brand/signature-data-wave.webp')
  assert.equal(engine.props.src, '/images/brand/signature-ai-engine.webp')
  assert.equal(business.props.loading, 'lazy')
  assert.equal(engine.props.loading, 'lazy')
})

test('engine page describes verified API capabilities without asserting unverified product integrations', () => {
  const tree = render('../src/pages/solutions/BaikalAIEnginePage.tsx', {
    '@/components/seo/SEOHead': { default: 'seo' },
    '@/lib/constants': { SITE_URL: 'https://example.test' },
  })
  const copy = text(tree)
  for (const verified of ['콘텐츠 생성', '텍스트 요약', '텍스트 분류', '문의 내용 분석']) assert.ok(copy.includes(verified))
  for (const unverified of ['OCR', 'Audit Log', '모든 프로젝트가 동일한 엔진']) assert.ok(!copy.includes(unverified))
  assert.ok(nodes(tree).some(n => n.type === 'link' && n.props.to === '/solutions/safelyn'))
})

test('solution detail retains features and links without publishing unverified benefit values', () => {
  const tree = render('../src/pages/solutions/SolutionDetailPage.tsx', {
    'react-router-dom': { Link: 'link', useParams: () => ({ slug: 'safelyn' }) },
    '@/components/seo/SEOHead': { default: 'seo' },
    '@/lib/constants': { SITE_URL: 'https://example.test' },
    '@/lib/solutions': { getSolutionBySlug: () => ({
      name: 'SafeLyn', slug: 'safelyn', category: 'Safety', tagline: 'Product',
      description: 'Description', badge_label: 'Partner', accent_hex: '#087454',
      features: [{ title: 'Feature', desc: 'Feature description' }],
      benefits: [{ label: 'Unverified', value: '80%↑', accent: '#087454' }],
      tags: [], partner_note: 'Partner', cta: { demo: '/contact?demo', inquiry: '/contact', brochure: '/contact?brochure' },
    }) },
  })
  assert.ok(text(tree).includes('Feature description'))
  assert.ok(!text(tree).includes('80%↑'))
  for (const to of ['/contact?demo', '/contact', '/contact?brochure']) {
    assert.ok(nodes(tree).some(n => n.type === 'link' && n.props.to === to))
  }
})

test('featured project images use only the approved matching project asset', () => {
  const projects = [
    { id: 1, slug: 'baikalsys-website', title: '바이칼', thumbnail_url: null },
    { id: 2, slug: 'other', title: 'Other', thumbnail_url: '/images/approved.webp' },
    { id: 3, slug: 'no-image', title: 'No image', thumbnail_url: null },
  ]
  const tree = render('../src/components/home/ProjectsSection.tsx', {
    '@/features/projects/useProjects': { useFeaturedProjects: () => ({ data: projects, isLoading: false }) },
  })
  const images = nodes(tree).filter(n => n.type === 'img').map(n => n.props.src)
  assert.deepEqual(images, ['/images/brand/baikal-project-website.webp'])
})

test('only the matching primary menu is current on desktop and mobile', () => {
  for (const [pathname, expected] of [
    ['/solutions/baikal-ai-engine', '/solutions/baikal-ai-engine'],
    ['/solutions/baikal-ai-engine/details', '/solutions/baikal-ai-engine'],
    ['/solutions/safelyn', '/solutions'],
    ['/projects/the-lit-digital-renewal', '/projects'],
    ['/lab/notes', '/lab/articles'],
    ['/', null],
  ]) {
    let stateIndex = 0
    const navLink = ({ to, ...props }) => jsx('link', {
      ...props,
      to,
      'aria-current': props['aria-current'] ?? (pathname === to || pathname.startsWith(to + '/') ? 'page' : undefined),
    })
    const tree = render('../src/components/layout/Header.tsx', {
      react: {
        useEffect() {},
        useRef: () => ({ current: null }),
        useState: () => [stateIndex++ === 0, () => {}],
      },
      'react-router-dom': { Link: 'link', NavLink: navLink, useLocation: () => ({ pathname }) },
    })
    for (const label of ['주요 메뉴', '모바일 메뉴']) {
      const nav = nodes(tree).find(n => n.type === 'nav' && n.props['aria-label'] === label)
      assert.ok(nav, label)
      const active = nodes(nav).filter(n =>
        n.props?.['aria-current'] === 'page' && (n.type === 'button' || n.props.className === 'bk-nav-link' || n.props.className === 'bk-mobile-nav-row'),
      )
      assert.equal(active.length, expected ? 1 : 0, `${label}: ${pathname}`)
      if (expected) assert.equal(active[0].props.to ?? '/lab/articles', expected, `${label}: ${pathname}`)
    }
  }
})
