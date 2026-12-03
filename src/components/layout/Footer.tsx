import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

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

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bk-footer bg-[var(--bk-ink)]">
      <div className="pub-container">
        <div className="bk-footer-main grid grid-cols-1 gap-12 pb-12 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-8 lg:pb-16">
          <div className="lg:col-span-4">
            <Link to="/" aria-label="바이칼시스템즈 홈" className="inline-block">
              <img
                src="/images/baikal_logo_white_tight.png"
                alt="BAIKAL.AI"
                width={1200}
                height={371}
                loading="lazy"
                className="h-8 w-auto"
              />
            </Link>
            <p className="mt-6 max-w-[22rem] text-[15.5px] leading-[1.75] text-[rgb(226_232_244/0.8)] break-keep">
              AI 기술과 시스템 설계 전문성으로 기업과 공공기관의 업무 혁신을 지원합니다.
            </p>
            <Link to="/contact" className="bk-btn bk-btn-ghost bk-btn-sm mt-7">
              사업 문의
              <ArrowRight aria-hidden />
            </Link>
          </div>

          <div className="bk-footer-nav-grid grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-4 lg:gap-x-8">
            {COLUMNS.map((col, index) => (
              <nav key={col.title} aria-label={col.title} className={index === 0 ? 'row-span-2 sm:row-span-1' : undefined}>
                <p className="bk-footer-heading">{col.title}</p>
                <ul className="mt-4 space-y-0.5">
                  {col.links.map(l => (
                    <li key={l.to}>
                      <Link to={l.to} className="bk-footer-link">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 sm:col-span-3 lg:col-span-1">
              <p className="bk-footer-heading">Social</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-1 lg:gap-0 lg:space-y-0.5">
                {SOCIALS.map(s => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="bk-footer-link group gap-1.5">
                      {s.label}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 opacity-45 transition-opacity group-hover:opacity-100"
                        aria-hidden
                      />
                      <span className="sr-only"> (새 창)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bk-footer-company grid gap-8 border-t border-white/10 py-9 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="text-[15px] font-semibold text-white">(주)바이칼시스템즈</p>
          </div>
          <dl className="bk-footer-info grid gap-x-8 lg:col-span-8 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
            <div>
              <dt>대표</dt>
              <dd>정동열</dd>
            </div>
            <div>
              <dt>주소</dt>
              <dd className="break-keep">서울특별시 강남구 테헤란로82길 15, 227호 (대치동, 디아이타워) (06178)</dd>
            </div>
            <div>
              <dt>이메일</dt>
              <dd>
                <a href="mailto:jngdy@baikalsys.kr" className="underline-offset-4 hover:text-white hover:underline">
                  jngdy@baikalsys.kr
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="bk-footer-bottom flex flex-col gap-3 border-t border-white/10 py-6 text-[13px] text-[rgb(226_232_244/0.5)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} 바이칼시스템즈. All rights reserved.</p>
          <Link to="/privacy" className="inline-flex min-h-[32px] items-center hover:text-white">
            개인정보 관련 문의
          </Link>
        </div>
      </div>
    </footer>
  )
}
