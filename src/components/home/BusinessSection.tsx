import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Building2, Layers, Workflow, type LucideIcon } from 'lucide-react'

type Area = { title: string; desc: string; to: string; Icon: LucideIcon }

const AREAS: Area[] = [
  {
    title: 'AI 기반 업무 자동화',
    desc: '반복 업무의 자동화와 실무 생산성 향상',
    to: '/solutions',
    Icon: Workflow,
  },
  {
    title: '기업·공공 정보시스템',
    desc: '안정적이고 신뢰성 있는 업무시스템 구축',
    to: '/projects',
    Icon: Building2,
  },
  {
    title: '맞춤형 디지털 플랫폼',
    desc: '업무·서비스에 최적화된 디지털 플랫폼 설계 및 구축',
    to: '/services',
    Icon: Layers,
  },
  {
    title: 'AI 마케팅 솔루션',
    desc: '콘텐츠 생성부터 운영까지 통합 마케팅 지원',
    to: '/solutions/baikal-ai-engine',
    Icon: BarChart3,
  },
]

const PRODUCTS = [
  { name: 'BAIKAL AI Engine', desc: '콘텐츠 생성·문서 처리·업무 자동화를 위한 공통 AI 엔진', to: '/solutions/baikal-ai-engine' },
  { name: 'Private AI', desc: '폐쇄망 환경의 AI 문서 검색·답변 플랫폼', to: '/contact?solution=private-ai' },
  { name: 'AI Automation', desc: '회의록·보조금·RPA·재무 등 반복 업무 자동화', to: '/contact?solution=ai-automation' },
  { name: 'SafeLyn', desc: '현장 안전 점검을 디지털로 전환하는 파트너 솔루션', to: '/solutions/safelyn' },
  { name: 'THE LIT', desc: '복합문화공간의 브랜드 웹·콘텐츠 관리 프로젝트', to: '/projects/the-lit-digital-renewal' },
]

const AI_STEPS = [
  { title: 'BAIKAL AI Engine 탑재', desc: 'LLM·RAG·에이전트 기반 AI 엔진을 비즈니스에 연결합니다.' },
  { title: '맞춤 제품 도입', desc: 'Private AI·AI Automation·SafeLyn·THE LIT 중 필요한 제품을 선택합니다.' },
  { title: '고객 비즈니스 운영', desc: 'AI를 직접 소유한 고객이 자체적으로 운영·확장합니다.' },
]

export default function BusinessSection() {
  return (
    <section className="bg-white py-12 md:py-14 lg:py-14" aria-labelledby="business-title">
      <div className="pub-container">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="pub-eyebrow">Our Business</p>
            <h2 id="business-title" className="pub-h2 mt-3">
              기술에서 비즈니스 혁신으로
            </h2>
            <p className="pub-body mt-4">
              AI와 IT 기술을 바탕으로 기업과 공공기관의 업무 혁신, 서비스 고도화, 새로운 비즈니스 가치를 실현합니다.
            </p>
          </div>
          <Link to="/solutions" className="pub-btn pub-btn-outline-dark self-start md:self-auto">
            사업 및 솔루션 전체 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {AREAS.map(({ title, desc, to, Icon }) => (
            <li key={title}>
              <Link
                to={to}
                className="pub-card group flex h-full items-center gap-4 p-5 transition-colors duration-200 hover:border-brand-blue sm:flex-col sm:items-stretch sm:gap-0 md:p-6"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 sm:mt-5">
                  <h3 className="pub-h3 !text-[18px] md:!text-[20px]">{title}</h3>
                  <p className="pub-small mt-1.5 text-brand-ink">{desc}</p>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-brand-blue sm:hidden" aria-hidden />
                <span className="mt-5 hidden items-center gap-1.5 pt-1 text-sm font-semibold text-brand-blue sm:inline-flex lg:mt-auto">
                  자세히 보기
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-10 border-t border-brand-line pt-8 lg:mt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="pub-eyebrow">Powered by Baikal</p>
            <h3 className="pub-h3 mt-2">제품 라인업</h3>
            <ul className="mt-5 divide-y divide-brand-line border-y border-brand-line">
              {PRODUCTS.map((product, index) => (
                <li key={product.name}>
                  <Link to={product.to} className="group grid grid-cols-[2rem_1fr_auto] items-start gap-3 py-4">
                    <span className="pt-0.5 text-sm font-semibold tabular-nums text-brand-blue">{String(index + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="block font-semibold text-brand-heading group-hover:text-brand-blue">{product.name}</span>
                      <span className="pub-small mt-1 block text-brand-ink">{product.desc}</span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 text-brand-blue" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="pub-on-dark rounded-xl bg-brand-navy p-6 text-white md:p-8 lg:self-start">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand-blue-light">How it works</p>
            <h3 className="mt-2 text-2xl font-semibold leading-snug text-white">3단계 AI 전환</h3>
            <ol className="mt-6 divide-y divide-white/15">
              {AI_STEPS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-3 py-4 first:pt-0 last:pb-0">
                  <span className="pt-0.5 text-sm font-semibold tabular-nums text-brand-blue-light">{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block font-semibold text-white">{step.title}</span>
                    <span className="pub-small mt-1 block text-slate-300">{step.desc}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
