import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [baseUrl = 'http://127.0.0.1:5173', outputDir = 'docs/REDESIGN/STEP04/screenshots', routeFilter = ''] = process.argv.slice(2)
const onlyRoutes = routeFilter ? new Set(routeFilter.split(',')) : null
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9450 + Math.floor(Math.random() * 40)
const profilePath = join(process.env.TEMP, `baikal_step04_${port}`)
mkdirSync(outputDir, { recursive: true })

const chrome = spawn(chromePath, [
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profilePath}`,
  '--headless=new',
  '--hide-scrollbars',
  '--no-first-run',
  '--disable-gpu',
  'about:blank',
], { stdio: 'ignore' })

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let websocketUrl
for (let i = 0; i < 50; i++) {
  try {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    websocketUrl = targets.find(target => target.type === 'page')?.webSocketDebuggerUrl
    if (websocketUrl) break
  } catch {
    await sleep(200)
  }
}
if (!websocketUrl) {
  chrome.kill()
  throw new Error('Chrome DevTools endpoint did not become available')
}

const ws = new WebSocket(websocketUrl)
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})
let sequence = 0
const pending = new Map()
ws.onmessage = event => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message)
    pending.delete(message.id)
  }
}
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence
  pending.set(id, message => message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result))
  ws.send(JSON.stringify({ id, method, params }))
})
const evaluate = async expression => {
  const response = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  return response.result?.value
}

await send('Page.enable')
await send('Runtime.enable')

const viewports = {
  pc1440: { width: 1440, height: 900, mobile: false },
  m375: { width: 375, height: 812, mobile: true },
  m390: { width: 390, height: 844, mobile: true },
}
const mobileUserAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const routes = [
  ['home', '/'],
  ['about', '/about'],
  ['solutions', '/solutions'],
  ['services', '/services'],
  ['ai-engine', '/solutions/baikal-ai-engine'],
  ['safelyn', '/solutions/safelyn'],
  ['projects', '/projects'],
  ['project-detail-lit', '/projects/the-lit-digital-renewal'],
  ['project-detail-rpa', '/projects/rpa-management-platform'],
  ['project-category', '/projects/category/website'],
  ['content', '/content'],
  ['content-detail', '/lab/articles/rag-system-architecture-2026'],
  ['lab-articles', '/lab/articles'],
  ['lab-notes', '/lab/notes'],
  ['lab-experiments', '/lab/experiments'],
  ['lab-research', '/lab/research'],
  ['media', '/media'],
  ['media-type', '/media/images'],
  ['contact', '/contact'],
  ['contact-safelyn-demo', '/contact?type=demo&solution=safelyn'],
  ['privacy', '/privacy'],
  ['topics', '/topics'],
  ['topic-detail', '/topics/ai'],
  ['archive-2026', '/archive/year/2026'],
]

const hideDevtools = `(()=>{const s=document.createElement('style');s.textContent='.tsqd-parent-container{display:none!important}';document.head.appendChild(s)})()`
const metrics = {}
const maxShotHeight = 14000

async function setViewport(viewport) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile,
  })
  await send('Emulation.setUserAgentOverride', {
    userAgent: viewport.mobile ? mobileUserAgent : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36',
  })
}

async function navigate(path) {
  await send('Page.navigate', { url: `${baseUrl}${path}` })
  await sleep(2500)
  await evaluate(hideDevtools)
  await evaluate(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,250))})()`)
}

async function captureFull(name, viewport, folder) {
  const height = await evaluate('Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)')
  const count = Math.ceil(height / maxShotHeight)
  const files = []
  for (let index = 0; index < count; index++) {
    const y = index * maxShotHeight
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y, width: viewport.width, height: Math.min(maxShotHeight, height - y), scale: 1 },
    })
    const filename = count === 1 ? `${name}.png` : `${name}_part${index + 1}.png`
    writeFileSync(join(folder, filename), Buffer.from(shot.data, 'base64'))
    files.push(filename)
  }
  return files
}

try {
  for (const [viewportName, viewport] of Object.entries(viewports)) {
    const folder = join(outputDir, viewportName)
    mkdirSync(folder, { recursive: true })
    await setViewport(viewport)

    await navigate('/')
    const firstView = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(join(folder, 'home-firstview.png'), Buffer.from(firstView.data, 'base64'))

    for (const [key, path] of routes) {
      if (onlyRoutes && !onlyRoutes.has(key)) continue
      await navigate(path)
      const files = await captureFull(key, viewport, folder)
      const pageMetrics = await evaluate(`(()=>{const root=document.documentElement;const h=document.querySelector('main h1');const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};return {path:location.pathname,title:document.title,h1:h?.innerText||null,h1FontSize:h?getComputedStyle(h).fontSize:null,viewportWidth:innerWidth,clientWidth:root.clientWidth,scrollWidth:root.scrollWidth,overflowX:root.scrollWidth>root.clientWidth,brokenImages:[...document.images].filter(i=>visible(i)&&i.complete&&i.naturalWidth===0).map(i=>i.currentSrc),links:[...document.querySelectorAll('main a')].filter(visible).length}})()`)
      metrics[`${viewportName}:${key}`] = { files, ...pageMetrics }
      console.log(`${viewportName} ${key} ${pageMetrics.overflowX ? 'OVERFLOW' : 'ok'}`)
    }

    if (viewport.mobile) {
      await navigate('/')
      await evaluate(`(()=>{document.querySelector('button[aria-controls="mobile-menu"]')?.click()})()`)
      await sleep(300)
      const menuOpen = await send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(join(folder, 'menu-open.png'), Buffer.from(menuOpen.data, 'base64'))
    }
  }
  writeFileSync(join(outputDir, 'metrics.json'), JSON.stringify(metrics, null, 2))
} finally {
  try {
    await send('Browser.close')
  } catch (error) {
    console.error(`Could not close Chrome cleanly: ${error.message}`)
  }
  ws.close()
  if (chrome.exitCode === null && chrome.signalCode === null) {
    const exited = new Promise(resolve => chrome.once('exit', resolve))
    chrome.kill()
    await exited
  }
  rmSync(profilePath, { recursive: true, force: true })
}
