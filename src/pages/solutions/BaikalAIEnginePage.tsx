import { Link } from 'react-router-dom'
import SEOHead from '@/components/seo/SEOHead'
import { SITE_URL } from '@/lib/constants'

const ACCENT = '#3b82f6'

const CAPABILITIES = [
  {
    title: 'Content Generation',
    items: ['콘텐츠 생성', '텍스트 요약', '텍스트 분류'],
  },
  {
    title: 'Inquiry Analysis',
    items: ['문의 내용 분석'],
  },
  {
    title: 'Marketing Content',
    items: ['Instagram', 'Threads', '네이버 블로그', 'Reels 대본'],
  },
  {
    title: 'API Platform',
    items: ['FastAPI', 'REST API', 'Docker', 'API 키 인증'],
  },
]

const RELATED_SOLUTIONS = [
  {
    name: 'SafeLyn',
    href: '/solutions/safelyn',
    external: false,
    items: ['현장 안전 관리'],
    color: 'border-emerald-500/20',
    accent: '#10b981',
  },
  {
    name: 'BAIKAL Platform',
    href: '/solutions',
    external: false,
    items: ['Admin Framework', 'AI Marketing Engine'],
    color: 'border-blue-500/20',
    accent: '#3b82f6',
  },
]

const USE_CASES = [
  'Manufacturing', 'Public', 'Education', 'Healthcare', 'Culture',
  'Smart Factory', 'Safety', 'Groupware', 'AI Assistant', 'RPA',
]

const ARCH_STEPS = [
  { label: 'Admin', sub: '콘텐츠 생성 요청' },
  { label: 'Edge Function', sub: '인증 · 요청 전달' },
  { label: 'AI Engine', sub: 'FastAPI · API 키' },
  { label: 'AI Provider', sub: 'LLM 콘텐츠 생성' },
]

export default function BaikalAIEnginePage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'BAIKAL AI Engine',
    description: 'FastAPI 기반 콘텐츠 생성, 요약, 분류 및 문의 분석 AI 실행 엔진.',
    url: `${SITE_URL}/solutions/baikal-ai-engine`,
    applicationCategory: 'BusinessApplication',
    offers: {
      '@type': 'Offer',
      seller: { '@type': 'Organization', name: '바이칼시스템즈', url: SITE_URL },
    },
  }

  return (
    <>
      <SEOHead
        title="BAIKAL AI Engine — AI Platform"
        description="FastAPI 기반 콘텐츠 생성, 요약, 분류 및 문의 분석 AI 실행 엔진."
        canonical="/solutions/baikal-ai-engine"
        structuredData={structuredData}
      />

      {/* ===== HERO ===== */}
      <section className="relative bg-[#080808] pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        <div className="absolute top-0 right-0 w-[700px] h-[500px] rounded-full blur-[150px] pointer-events-none opacity-10" style={{ background: ACCENT }} />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] rounded-full blur-[120px] pointer-events-none opacity-8" style={{ background: ACCENT }} />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-10 flex items-center gap-2 text-xs text-white/25">
            <Link to="/" className="hover:text-white/60 transition-colors">홈</Link>
            <span>/</span>
            <Link to="/solutions" className="hover:text-white/60 transition-colors">솔루션</Link>
            <span>/</span>
            <span className="text-white/50">BAIKAL AI Engine</span>
          </nav>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 mb-6" style={{ borderColor: `${ACCENT}35`, background: `${ACCENT}0a` }}>
            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: ACCENT }} />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: ACCENT }}>
              AI PLATFORM ENGINE
            </span>
          </div>

          <h1 className="font-black leading-[1.05] tracking-[-0.02em] text-white">
            BAIKAL AI Engine
          </h1>
          <p className="mt-4 text-2xl sm:text-3xl font-black text-white/30 leading-tight">
            AI execution for<br />
            practical workflows.
          </p>
          <p className="mt-6 text-base sm:text-lg text-white/40 leading-relaxed max-w-2xl">
            FastAPI·Docker 기반으로 콘텐츠 생성, 텍스트 요약과 분류, 문의 분석 API를 제공합니다.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/contact?solution=baikal-ai-engine"
              className="group flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
              style={{ background: ACCENT }}
            >
              도입 문의
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </Link>
            <Link
              to="/solutions"
              className="flex items-center gap-2 rounded-full border border-white/10 px-7 py-3.5 text-sm font-semibold text-white/60 transition-all duration-300 hover:border-white/25 hover:text-white"
            >
              제품 전체 보기
            </Link>
          </div>
        </div>
      </section>

      {/* ===== OVERVIEW ===== */}
      <section className="bg-[#080808] pb-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 pt-4">
          <div className="mb-16 grid items-center gap-8 lg:grid-cols-[1fr_0.95fr]">
            <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8" style={{ background: ACCENT }} />
              <span className="section-label">OVERVIEW</span>
            </div>
            <p className="text-base sm:text-lg text-white/40 leading-relaxed">
              BAIKAL AI Engine은 여러 프로젝트에서 공통으로 사용할 AI 실행 엔진입니다.
              콘텐츠 생성과 텍스트 분석 API, 채널별 마케팅 콘텐츠 생성 기능을 제공합니다.
            </p>
            </div>
            <img
              src="/images/brand/baikal-ai-engine.webp"
              alt="AI Engine의 핵심 엔진과 연결된 서비스 모듈을 표현한 3D 비주얼"
              width={1672}
              height={941}
              loading="lazy"
              className="w-full rounded-xl object-cover"
            />
          </div>

          {/* ===== CORE CAPABILITIES ===== */}
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px w-8" style={{ background: ACCENT }} />
              <span className="section-label">CORE CAPABILITIES</span>
            </div>
            <div className="signature-engine-capabilities">
              {CAPABILITIES.map((cap, i) => (
                <div
                  key={cap.title}
                  className="signature-engine-capability"
                >
                  <div>
                    <span className="text-sm font-semibold tabular-nums text-brand-blue block mb-2">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-lg font-semibold text-white">{cap.title}</h3>
                  </div>
                  <ul className="signature-engine-capability-items">
                    {cap.items.map(item => (
                      <li key={item} className="text-sm text-white/30">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* ===== RELATED SOLUTIONS ===== */}
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px w-8" style={{ background: ACCENT }} />
              <span className="section-label">RELATED SOLUTIONS</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {RELATED_SOLUTIONS.map(p => (
                <div
                  key={p.name}
                  className={`glass-card rounded-2xl p-6 border ${p.color} group relative overflow-hidden hover:border-white/15 transition-all duration-500`}
                >
                  <div
                    className="absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `${p.accent}18` }}
                  />
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-sm font-bold text-white">{p.name}</h3>
                    </div>
                    <ul className="space-y-1.5 mb-5">
                      {p.items.map(item => (
                        <li key={item} className="flex items-center gap-2 text-xs text-white/30">
                          <span className="h-px w-3 shrink-0" style={{ background: `${p.accent}60` }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                    {p.external ? (
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold transition-colors hover:text-white/60"
                        style={{ color: `${p.accent}99` }}
                      >
                        사이트 방문 →
                      </a>
                    ) : (
                      <Link
                        to={p.href}
                        className="text-xs font-semibold transition-colors hover:text-white/60"
                        style={{ color: `${p.accent}99` }}
                      >
                        자세히 보기 →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ===== USE CASES ===== */}
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px w-8" style={{ background: ACCENT }} />
              <span className="section-label">POTENTIAL USE CASES</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {USE_CASES.map(uc => (
                <span
                  key={uc}
                  className="rounded-full border border-white/[0.07] bg-white/[0.03] px-4 py-1.5 text-xs text-white/35 transition-all hover:border-white/15 hover:text-white/60"
                >
                  {uc}
                </span>
              ))}
            </div>
          </div>

          {/* ===== ARCHITECTURE ===== */}
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-px w-8" style={{ background: ACCENT }} />
              <span className="section-label">ARCHITECTURE</span>
            </div>
            <div className="signature-engine-architecture">
              {ARCH_STEPS.map((step, i) => (
                <div key={step.label} className="signature-engine-step">
                  <span className="text-sm font-semibold tabular-nums text-brand-blue block mb-1">{String(i + 1).padStart(2, '0')}</span>
                  <p className="text-sm font-bold text-white">{step.label}</p>
                  <p className="text-sm text-white/25 mt-1">{step.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ===== CTA ===== */}
          <div
            className="rounded-2xl border p-10 sm:p-14 text-center relative overflow-hidden"
            style={{ borderColor: `${ACCENT}18`, background: `${ACCENT}05` }}
          >
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[600px] h-[300px] rounded-full blur-[100px] opacity-10" style={{ background: ACCENT }} />
            </div>
            <div className="relative">
              <p className="text-[11px] tracking-widest text-white/20 uppercase mb-3">BAIKAL AI ENGINE</p>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
                Start Your AI Platform
              </h2>
              <p className="text-sm text-white/35 max-w-lg mx-auto mb-8">
                BAIKAL AI Engine을 기반으로 귀사의 AI 서비스를 구축할 수 있습니다.
                도입 범위와 기술 스택을 함께 검토해 드립니다.
              </p>
              <Link
                to="/contact?solution=baikal-ai-engine"
                className="group inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                style={{ background: ACCENT }}
              >
                문의하기
                <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
