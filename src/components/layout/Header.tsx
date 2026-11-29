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

  const linkBase =
    'relative flex h-full items-center whitespace-nowrap text-[15px] font-medium transition-colors duration-200'

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-[9999] border-b bg-brand-navy transition-shadow duration-200 ${
        scrolled ? 'border-white/15 shadow-lg shadow-black/30' : 'border-white/10'
      }`}
    >
      <div className="pub-container flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Link to="/" className="flex shrink-0 items-center" aria-label="바이칼시스템즈 홈">
          <img
            src="/images/baikal_logo_white.png"
            alt="BAIKAL SYSTEMS"
            width={1200}
            height={600}
            className="h-11 w-auto object-contain lg:h-[50px]"
          />
        </Link>

        {/* 데스크톱 내비게이션 */}
        <nav aria-label="주요 메뉴" className="hidden h-full items-center gap-7 lg:flex xl:gap-9">
          {NAV.map(item => {
            const active = isActive(item, pathname)
            const cls = `${linkBase} ${active ? 'text-white' : 'text-slate-300 hover:text-white'}`
            const underline = active && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-blue-light" aria-hidden />
            )

            if (!item.children) {
              return (
                <NavLink key={item.to} to={item.to} className={cls} aria-current={active ? 'page' : undefined}>
                  {item.label}
                  {underline}
                </NavLink>
              )
            }

            return (
              <div key={item.to} className="group relative h-full">
                <NavLink to={item.to} className={`${cls} gap-1`} aria-current={active ? 'page' : undefined}>
                  {item.label}
                  <ChevronDown
                    className="h-4 w-4 opacity-70 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                    aria-hidden
                  />
                  {underline}
                </NavLink>
                <div className="invisible absolute left-1/2 top-full w-52 -translate-x-1/2 pt-1 opacity-0 transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-brand-navy-soft py-2 shadow-xl shadow-black/40">
                    {item.children.map(child => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        className={({ isActive: a }) =>
                          `flex min-h-[44px] items-center justify-between gap-4 px-4 text-[15px] transition-colors ${
                            a ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`
                        }
                      >
                        <span>{child.label}</span>
                        <span className="text-[13px] text-slate-400">{child.sub}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/contact" className="pub-btn pub-btn-outline-light !hidden !min-h-[44px] !px-5 lg:!inline-flex">
            사업 문의
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(v => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-white transition-colors hover:bg-white/10 lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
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
            className="fixed inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-brand-navy px-5 pb-8 pt-2"
          >
            <ul>
              {NAV.map(item => {
                const active = isActive(item, pathname)
                const rowCls = `flex min-h-[52px] w-full items-center justify-between border-b border-white/10 text-base font-medium ${
                  active ? 'text-white' : 'text-slate-300'
                }`

                if (!item.children) {
                  return (
                    <li key={item.to}>
                      <NavLink to={item.to} className={rowCls} aria-current={active ? 'page' : undefined}>
                        {item.label}
                      </NavLink>
                    </li>
                  )
                }

                return (
                  <li key={item.to}>
                    <button
                      type="button"
                      className={rowCls}
                      aria-expanded={labOpen}
                      onClick={() => setLabOpen(v => !v)}
                    >
                      {item.label}
                      <ChevronDown
                        className={`h-5 w-5 transition-transform duration-200 ${labOpen ? 'rotate-180' : ''}`}
                        aria-hidden
                      />
                    </button>
                    {labOpen && (
                      <ul className="border-b border-white/10 py-1 pl-4">
                        {item.children.map(child => (
                          <li key={child.to}>
                            <NavLink
                              to={child.to}
                              className={({ isActive: a }) =>
                                `flex min-h-[48px] items-center text-base ${a ? 'text-white' : 'text-slate-400'}`
                              }
                            >
                              {child.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link to="/contact" className="pub-btn pub-btn-primary mt-6 w-full">
              사업 문의
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
