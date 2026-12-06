import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'

type NavChild = { to: string; label: string; sub: string }
type NavItem = {
  to: string
  label: string
  children?: NavChild[]
  /** 활성 상태 판단용 경로 접두사 */
  match?: (pathname: string) => boolean
}

const ENGINE_PATH = '/solutions/baikal-ai-engine'

// 기존 URL은 모두 유지하고 라벨만 국문으로 정리
const NAV: NavItem[] = [
  { to: '/about', label: '회사소개' },
  {
    to: '/solutions',
    label: '사업 및 솔루션',
    match: p => p === '/solutions' || (p.startsWith('/solutions/') && !p.startsWith(ENGINE_PATH)),
  },
  { to: ENGINE_PATH, label: 'BAIKAL AI' },
  { to: '/projects', label: '프로젝트' },
  { to: '/content', label: '콘텐츠' },
  {
    to: '/lab/articles',
    label: 'LAB',
    match: p => p.startsWith('/lab'),
    children: [
      { to: '/lab/articles', label: '기술 아티클', sub: 'Articles' },
      { to: '/lab/notes', label: '개발 노트', sub: 'Notes' },
      { to: '/lab/experiments', label: '실험 기록', sub: 'Experiments' },
      { to: '/lab/research', label: '연구 기록', sub: 'Research' },
    ],
  },
  { to: '/media', label: '미디어' },
]

const isActive = (item: NavItem, pathname: string) =>
  item.match ? item.match(pathname) : pathname === item.to || pathname.startsWith(item.to + '/')

export default function Header() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [labOpen, setLabOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // 라우트 이동 시 모바일 메뉴 닫기
  useEffect(() => {
    setMenuOpen(false)
    setLabOpen(false)
  }, [pathname])

  // 모바일 메뉴 열림 중 배경 스크롤 잠금 + Esc 닫기
  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // Samsung Internet position:fixed 렌더링 오류 대응(기존 동작 유지)
  useEffect(() => {
    let raf = 0
    const fix = () => {
      raf = requestAnimationFrame(() => {
        const el = headerRef.current
        if (el && el.getBoundingClientRect().top !== 0) el.style.top = '0px'
      })
    }
    window.addEventListener('scroll', fix, { passive: true })
    window.addEventListener('touchmove', fix, { passive: true })
    return () => {
      window.removeEventListener('scroll', fix)
      window.removeEventListener('touchmove', fix)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled || menuOpen}
      className="bk-header fixed inset-x-0 top-0 z-[9999] bg-[var(--bk-ink)]"
    >
      <div className="pub-container bk-header-inner flex h-16 items-center justify-between gap-6 lg:h-[76px]">
        <Link to="/" className="flex shrink-0 items-center gap-4" aria-label="바이칼시스템즈 홈">
          <img
            src="/images/baikal_logo_white_tight.png"
            alt="BAIKAL.AI"
            width={1200}
            height={371}
            className="h-[30px] w-auto lg:h-[34px]"
          />
          <span className="bk-logo-descriptor hidden py-1.5 pl-4 xl:block">바이칼시스템즈</span>
        </Link>

        {/* 데스크톱 내비게이션 */}
        <nav aria-label="주요 메뉴" className="bk-desktop-nav hidden h-full items-center gap-7 lg:flex xl:gap-9">
          {NAV.map(item => {
            const active = isActive(item, pathname)

            if (!item.children) {
              return (
                <Link key={item.to} to={item.to} className="bk-nav-link" aria-current={active ? 'page' : undefined}>
                  {item.label}
                </Link>
              )
            }

            return (
              <div key={item.to} className="group relative h-full">
                <Link to={item.to} className="bk-nav-link" aria-current={active ? 'page' : undefined}>
                  {item.label}
                  <ChevronDown
                    className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                    aria-hidden
                  />
                </Link>
                <div className="invisible absolute left-1/2 top-full w-56 -translate-x-1/2 pt-2 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="bk-dropdown overflow-hidden py-1.5">
                    {item.children.map(child => (
                      <NavLink key={child.to} to={child.to}>
                        <span>{child.label}</span>
                        <span>{child.sub}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/contact" className="bk-btn bk-btn-white bk-btn-sm !hidden lg:!inline-flex">
            사업 문의
            <ArrowRight aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(v => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" strokeWidth={1.6} aria-hidden /> : <Menu className="h-6 w-6" strokeWidth={1.6} aria-hidden />}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {menuOpen && (
        <div className="lg:hidden">
          <button
            type="button"
            aria-label="메뉴 닫기"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-16 z-[-1] cursor-default bg-black/60"
          />
          <nav
            id="mobile-menu"
            aria-label="모바일 메뉴"
            className="fixed inset-x-0 bottom-0 top-16 flex flex-col overflow-y-auto overscroll-contain border-t border-white/10 bg-[var(--bk-ink)] px-5 pb-8 pt-2 md:px-8"
          >
            <ul>
              {NAV.map((item, index) => {
                const active = isActive(item, pathname)
                const idx = <span className="bk-idx">{String(index + 1).padStart(2, '0')}</span>

                if (!item.children) {
                  return (
                    <li key={item.to}>
                      <Link to={item.to} className="bk-mobile-nav-row" aria-current={active ? 'page' : undefined}>
                        {idx}
                        {item.label}
                      </Link>
                    </li>
                  )
                }

                return (
                  <li key={item.to}>
                    <button
                      type="button"
                      className="bk-mobile-nav-row"
                      aria-current={active ? 'page' : undefined}
                      aria-expanded={labOpen}
                      onClick={() => setLabOpen(v => !v)}
                    >
                      {idx}
                      <span className="flex-1 text-left">{item.label}</span>
                      <ChevronDown
                        className={`h-5 w-5 opacity-70 transition-transform duration-200 ${labOpen ? 'rotate-180' : ''}`}
                        aria-hidden
                      />
                    </button>
                    {labOpen && (
                      <ul className="border-b border-white/10 py-1 pl-9">
                        {item.children.map(child => (
                          <li key={child.to}>
                            <NavLink
                              to={child.to}
                              className={({ isActive: a }) =>
                                `flex min-h-[48px] items-center justify-between text-base ${a ? 'text-white' : 'text-slate-300'}`
                              }
                            >
                              {child.label}
                              <span className="bk-mono text-slate-500">{child.sub}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link to="/contact" className="bk-btn bk-btn-white bk-btn-lg mt-8 w-full">
              사업 문의
              <ArrowRight aria-hidden />
            </Link>
            <a href="mailto:jngdy@baikalsys.kr" className="mt-5 text-center text-sm text-slate-400">
              jngdy@baikalsys.kr
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
