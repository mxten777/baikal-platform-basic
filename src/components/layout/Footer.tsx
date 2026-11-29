import { Link } from 'react-router-dom'

const SOCIALS = [
  { href: 'https://www.youtube.com/@BAIKALAI', label: 'YouTube' },
  { href: 'https://www.instagram.com/baikal.ai/', label: 'Instagram' },
  { href: 'https://x.com/baikal_ai', label: 'X' },
  { href: 'https://www.threads.net/@baikal.ai', label: 'Threads' },
  { href: 'https://blog.naver.com/jngdy', label: '네이버 블로그' },
  { href: 'https://www.facebook.com/profile.php?id=61592854179097', label: 'Facebook' },
]

const COLUMNS: { title: string; links: { to: string; label: string }[] }[] = [
  {
    title: '사업 및 솔루션',
    links: [
      { to: '/solutions', label: '제품 라인업' },
      { to: '/solutions/baikal-ai-engine', label: 'BAIKAL AI Engine' },
      { to: '/solutions/safelyn', label: 'SafeLyn' },
      { to: '/contact?solution=private-ai', label: 'Private AI' },
      { to: '/contact?solution=ai-automation', label: 'AI Automation' },
      { to: '/contact?solution=the-lit', label: 'THE LIT' },
    ],
  },
  {
    title: '프로젝트·콘텐츠',
    links: [
      { to: '/projects', label: '포트폴리오' },
      { to: '/content', label: '콘텐츠' },
      { to: '/lab/articles', label: 'LAB' },
      { to: '/media', label: '미디어' },
    ],
  },
  {
    title: '회사',
    links: [
      { to: '/about', label: '회사 소개' },
      { to: '/contact', label: '사업 문의' },
      { to: '/privacy', label: '개인정보 관련 문의' },
    ],
  },
]

const linkCls =
  'inline-flex min-h-[32px] items-center text-[15px] text-slate-300 transition-colors hover:text-white'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-brand-navy text-slate-300">
      <div className="pub-container">
        <div className="grid grid-cols-1 gap-8 py-10 md:gap-12 md:py-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" aria-label="바이칼시스템즈 홈" className="inline-block">
              <img
                src="/images/baikal_logo_white.png"
                alt="BAIKAL SYSTEMS"
                width={1200}
                height={600}
                loading="lazy"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-[1.7] text-slate-300 break-keep md:mt-5">
              AI 기술과 시스템 설계 전문성으로 기업과 공공기관의 업무 혁신을 지원합니다.
            </p>
            <ul className="mt-4 grid grid-cols-3 gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 md:mt-6">
              {SOCIALS.map(s => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center text-sm text-slate-300 transition-colors hover:text-white md:min-h-[44px]"
                  >
                    {s.label}
                    <span className="sr-only"> (새 창)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 grid-rows-[auto_auto] gap-x-6 gap-y-6 sm:grid-cols-3 sm:grid-rows-1 sm:gap-y-10 lg:col-span-7">
            {COLUMNS.map((col, index) => (
              <nav key={col.title} aria-label={col.title} className={index === 0 ? 'row-span-2 sm:row-span-1' : undefined}>
                <p className="text-sm font-semibold text-white">{col.title}</p>
                <ul className="mt-2 space-y-0.5 md:mt-4 md:space-y-1.5">
                  {col.links.map(l => (
                    <li key={l.to}>
                      <Link to={l.to} className={linkCls}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 py-6 text-sm leading-[1.8] text-slate-400 md:py-8">
          <p className="font-semibold text-slate-200">(주)바이칼시스템즈</p>
          <p className="mt-1 break-keep">
            대표 정동열 · 서울특별시 강남구 테헤란로82길 15, 227호 (대치동, 디아이타워) (06178)
          </p>
          <p>
            이메일{' '}
            <a href="mailto:jngdy@baikalsys.kr" className="text-slate-200 underline-offset-4 hover:underline">
              jngdy@baikalsys.kr
            </a>
          </p>
          <p className="mt-3 text-[13px] md:mt-4">© {year} 바이칼시스템즈. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
