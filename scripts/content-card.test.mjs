import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'

const mediaExports = {}
vm.runInNewContext(ts.transpileModule(
  readFileSync(new URL('../src/lib/approvedContentMedia.ts', import.meta.url), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, { exports: mediaExports, URL })

function harness(content, media = mediaExports) {
  let state = false
  const jsx = (type, props) => typeof type === 'function' ? type(props) : { type, props }
  const modules = {
    react: { useState: () => [state, value => { state = value }] },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'react-router-dom': { Link: 'link' },
    '@/lib/constants': { CONTENT_TYPES_KO: {} },
    '@/utils/date': { formatDateShort: value => value },
    '@/utils/cn': { cn: (...args) => args.filter(Boolean).join(' ') },
    '@/lib/approvedContentMedia': media,
  }
  const imageExports = {}
  const imageCode = ts.transpileModule(
    readFileSync(new URL('../src/components/content/ContentImage.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText
  vm.runInNewContext(imageCode, { exports: imageExports, require: name => modules[name] })
  modules['@/components/content/ContentImage'] = imageExports
  const exports = {}
  const code = ts.transpileModule(
    readFileSync(new URL('../src/components/content/ContentCard.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText
  vm.runInNewContext(code, { exports, require: name => {
    assert.ok(Object.hasOwn(modules, name), name)
    return modules[name]
  } })
  return () => exports.default({ content })
}

function nodes(tree) {
  if (!tree || typeof tree !== 'object') return []
  if (Array.isArray(tree)) return tree.flatMap(nodes)
  return [tree, ...nodes(tree.props?.children)]
}

test('failed thumbnail keeps its reserved space and exposes a fallback', () => {
  const render = harness({ content_type: 'article', slug: 'article', title: 'Article', thumbnail_url: '/images/brand/signature-ai-hero.webp' })
  const image = nodes(render()).find(node => node.type === 'img')
  assert.equal(image.props.width, 640)
  assert.equal(image.props.height, 360)
  image.props.onError()
  const fallback = nodes(render()).find(node => node.props?.role === 'img')
  assert.match(fallback.props['aria-label'], /이미지를 불러올 수 없습니다/)
})

test('failed video reports the failure and keeps its original source link', () => {
  const src = 'https://example.test/video.mp4'
  const render = harness({ content_type: 'reels', slug: 'reel', title: 'Reel', source_url: src }, {
    ...mediaExports, isApprovedContentVideo: value => value === src,
  })
  const video = nodes(render()).find(node => node.type === 'video')
  assert.equal(video.props.src, src)
  video.props.onError()
  const all = nodes(render())
  assert.ok(all.some(node => node.props?.children === '동영상을 불러올 수 없습니다.'))
  assert.ok(all.some(node => node.type === 'a' && node.props.href === src))
  assert.ok(!all.some(node => node.type === 'video'))
})

test('unverified media is not embedded or linked as the original video', () => {
  const src = 'https://example.test/unverified.mp4'
  const thumbnail = 'https://example.test/unverified.jpg'
  assert.equal(mediaExports.isApprovedContentImage(thumbnail), false)
  assert.equal(mediaExports.isApprovedContentVideo(src), false)
  assert.equal(mediaExports.isApprovedContentImage('/images/brand/baikal-project-website.webp'), true)
  for (const content of [
    { content_type: 'article', slug: 'article', title: 'Article', thumbnail_url: thumbnail },
    { content_type: 'reels', slug: 'reel', title: 'Reel', source_url: src },
  ]) {
    const all = nodes(harness(content)())
    assert.ok(!all.some(node => node.type === 'img' || node.type === 'video'))
    assert.ok(!all.some(node => node.type === 'a' && node.props.href === src))
  }
  for (const type of ['youtube', 'instagram']) {
    const all = nodes(harness({ content_type: type, slug: 'external', title: 'Video', source_url: src })())
    assert.ok(!all.some(node => node.type === 'a' && node.props.href === src))
  }
  const all = nodes(harness({ content_type: 'reels', slug: 'reel', title: 'Reel', source_url: src,
    source_raw: { youtube_url: 'https://youtu.be/example', instagram_url: 'https://instagram.com/reel/example' },
  })())
  assert.ok(!all.some(node => node.type === 'a' && /youtu|instagram/.test(node.props.href ?? '')))
})

test('unverified PDF and direct media links are rejected, ordinary links remain available', () => {
  for (const url of ['https://example.test/a.PDF?download=1', 'https://example.test/a.jpg',
    'https://example.test/a.mp4', 'https://youtu.be/example', 'https://instagram.com/reel/example']) {
    assert.equal(mediaExports.isApprovedContentLink(url), false)
  }
  assert.equal(mediaExports.isApprovedContentDocument('https://example.test/a.pdf'), false)
  assert.equal(mediaExports.isApprovedContentLink('https://example.test/article'), true)
  assert.equal(mediaExports.isApprovedContentLink('/images/brand/signature-ai-hero.webp'), true)
})

test('media gallery does not publish unapproved storage PDFs', async () => {
  const state = []
  let index = 0
  let effect
  const jsx = (type, props) => ({ type, props })
  const modules = {
    react: {
      useState(initial) { const i = index++; if (!(i in state)) state[i] = initial; return [state[i], value => { state[i] = value }] },
      useEffect(fn) { effect = fn },
    },
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    '@/components/seo/SEOHead': { default: 'seo' },
    '@/components/content/ContentImage': { default: 'image' },
    '@/lib/constants': { MEDIA_BUCKET: 'test' },
    '@/lib/approvedContentMedia': mediaExports,
    '@/lib/supabase': { supabase: {
      storage: { from: () => ({
        list: async () => ({ data: [{ name: 'unverified.pdf' }] }),
        getPublicUrl: name => ({ data: { publicUrl: `https://example.test/${name}` } }),
      }) },
      from: () => ({ select: async () => ({ data: [] }) }),
    } },
  }
  const exports = {}
  const code = ts.transpileModule(readFileSync(new URL('../src/pages/media/MediaPage.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText
  vm.runInNewContext(code, { exports, require: name => {
    assert.ok(Object.hasOwn(modules, name), name)
    return modules[name]
  } })
  exports.default()
  effect()
  await new Promise(resolve => setImmediate(resolve))
  index = 0
  assert.ok(!JSON.stringify(exports.default()).includes('unverified.pdf'))
})

test('article metadata, thumbnail and markdown do not expose unverified images', () => {
  const content = {
    slug: 'article', title: 'Article', content_type: 'article', body: 'Body',
    thumbnail_url: 'https://example.test/unverified.jpg', og_image_url: 'https://example.test/unverified-og.jpg',
  }
  const modules = {
    'react/jsx-runtime': { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: 'fragment' },
    'react-router-dom': { Link: 'link', useParams: () => ({ slug: 'article' }) },
    'react-markdown': { default: 'markdown' },
    'remark-gfm': { default: 'gfm' },
    'rehype-sanitize': { default: 'sanitize' },
    '@/components/seo/SEOHead': { default: 'seo' },
    '@/components/content/ContentImage': { default: 'content-image' },
    '@/features/contents/useContents': { useContent: () => ({ data: content }) },
    '@/utils/date': { formatDate: value => value },
    '@/lib/constants': { SITE_URL: 'https://example.test' },
    '@/lib/markdown': { markdownSanitizeSchema: {} },
    '@/lib/approvedContentMedia': mediaExports,
  }
  const exports = {}
  const code = ts.transpileModule(
    readFileSync(new URL('../src/pages/lab/ArticleDetailPage.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText
  vm.runInNewContext(code, { exports, require: name => {
    assert.ok(Object.hasOwn(modules, name), name)
    return modules[name]
  } })
  const all = nodes(exports.default())
  assert.equal(all.find(node => node.type === 'seo').props.ogImage, undefined)
  assert.ok(!all.some(node => node.type === 'content-image'))
  const renderImage = all.find(node => node.type === 'markdown').props.components.img
  assert.equal(renderImage({ src: content.thumbnail_url, alt: 'unverified' }), null)
  assert.equal(renderImage({ src: '/images/brand/signature-ai-hero.webp', alt: 'approved' }).type, 'img')
  const renderLink = all.find(node => node.type === 'markdown').props.components.a
  assert.notEqual(renderLink({ href: 'https://example.test/report.pdf', children: 'PDF' }).type, 'a')
  assert.equal(renderLink({ href: 'https://example.test/article', children: 'article' }).type, 'a')
})
