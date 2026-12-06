import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

type Product = { name: string; desc: string; to: string; chips?: string[] }
type Tier = { label: string; sub: string; core?: boolean; items: Product[] }

const TIERS: Tier[] = [
  {
    label: 'Core Engine',
    sub: '공통 AI 엔진',
    core: true,
    items: [
      {
        name: 'BAIKAL AI Engine',
        desc: '콘텐츠 생성·문서 처리·업무 자동화를 위한 공통 AI 엔진',
        to: '/solutions/baikal-ai-engine',
        chips: ['LLM', 'RAG', 'Agent'],
      },
    ],
  },
  {
    label: 'Products',
    sub: 'Powered by Baikal',
    items: [
      { name: 'Private AI', desc: '폐쇄망 환경의 AI 문서 검색·답변 플랫폼', to: '/contact?solution=private-ai' },
      { name: 'AI Automation', desc: '회의록·보조금·RPA·재무 등 반복 업무 자동화', to: '/contact?solution=ai-automation' },
    ],
  },
  {
    label: 'Partner Solution',
    sub: '파트너 솔루션',
    items: [{ name: 'SafeLyn', desc: '현장 안전 점검을 디지털로 전환하는 파트너 솔루션', to: '/solutions/safelyn' }],
  },
  {
    label: 'Project',
    sub: '대표 프로젝트',
    items: [{ name: 'THE LIT', desc: '복합문화공간의 브랜드 웹·콘텐츠 관리 프로젝트', to: '/projects/the-lit-digital-renewal' }],
  },
]

const AI_STEPS = [
  { title: 'BAIKAL AI Engine 탑재', desc: 'LLM·RAG·에이전트 기반 AI 엔진을 비즈니스에 연결합니다.' },
  { title: '맞춤 제품 도입', desc: 'Private AI·AI Automation·SafeLyn·THE LIT 중 필요한 제품을 선택합니다.' },
  { title: '고객 비즈니스 운영', desc: 'AI를 직접 소유한 고객이 자체적으로 운영·확장합니다.' },
]

export default function BusinessSection() {
  return (
    <section className="bk-section signature-business" aria-labelledby="business-title">
      <div className="pub-container">
        <p className="bk-kicker">
          <b>01</b> Business &amp; Products
        </p>

        <div className="mt-8 grid grid-cols-1 gap-9 md:mt-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-10">
          <div className="lg:col-span-5 lg:pr-10">
            <h2 id="business-title" className="bk-h2">
              기술에서 비즈니스 혁신으로
            </h2>
            <p className="bk-lead mt-5 max-w-[30rem]">
              AI와 IT 기술을 바탕으로 기업과 공공기관의 업무 혁신, 서비스 고도화, 새로운 비즈니스 가치를 실현합니다.
            </p>
            <Link to="/solutions" className="bk-link mt-5">
              <span>사업 및 솔루션 전체 보기</span>
              <ArrowRight aria-hidden />
            </Link>
            <img
              src="/images/brand/signature-data-wave.webp"
              alt=""
              width={1774}
              height={887}
              loading="lazy"
              className="signature-business-image"
            />
          </div>

          <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <h3 className="sr-only">제품 라인업</h3>
            {TIERS.map(tier => (
              <div key={tier.label} className="bk-tier">
                <p className="bk-tier-label">
                  {tier.label}
                  <span>· {tier.sub}</span>
                </p>
                <ul>
                  {tier.items.map(item => (
                    <li key={item.name}>
                      <Link to={item.to} className={`bk-product-row group ${tier.core ? 'bk-product-core' : ''}`}>
                        <span className="bk-product-name">{item.name}</span>
                        <span className="col-span-2 md:col-span-1">
                          <span className="bk-body block">{item.desc}</span>
                          {item.chips && (
                            <span className="mt-3 flex flex-wrap gap-1.5">
                              {item.chips.map(c => (
                                <span key={c} className="bk-chip">
                                  {c}
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                        <ArrowRight className="bk-arrow h-5 w-5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="bk-on-dark rounded-[var(--bk-radius)] bg-[var(--bk-ink)] p-7 md:p-9 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mr-10 lg:self-start">
            <p className="bk-mono uppercase !tracking-[0.1em] text-[var(--bk-blue-soft)]">How it works</p>
            <h3 className="bk-h3 mt-2">3단계 AI 전환</h3>
            <ol className="bk-steps mt-8">
              {AI_STEPS.map((step, index) => (
                <li key={step.title} className="bk-step">
                  <span className="bk-step-no" aria-hidden>
                    {index + 1}
                  </span>
                  <p className="text-[16.5px] font-semibold tracking-[-0.02em] text-white">{step.title}</p>
                  <p className="bk-small mt-1.5">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
