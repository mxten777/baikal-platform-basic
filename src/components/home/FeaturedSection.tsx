import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const SPEC = [
  { label: 'Architecture', value: 'LLM · RAG · 에이전트 기반' },
  { label: 'Runtime', value: 'FastAPI · Docker' },
  { label: 'Capability', value: '콘텐츠 생성 · 문서 처리 · 업무 자동화' },
]

export default function FeaturedSection() {
  return (
    <section className="bk-engine" aria-labelledby="engine-title">
      <img
        src="/images/brand/baikal-ai-engine.webp"
        alt="BAIKAL AI Engine을 중심으로 연결된 AI 서비스와 플랫폼을 표현한 3D 비주얼"
        width={1672}
        height={941}
        loading="lazy"
        className="bk-engine-media"
      />
      <div className="pub-container bk-section !pt-10 md:!pt-14 lg:!pt-[92px]">
        <div className="max-w-[31rem]">
          <p className="bk-kicker bk-kicker-short">
            <b>02</b> Core Technology
          </p>
          <h2 id="engine-title" className="mt-8 text-[38px] font-[650] leading-[1.05] tracking-[-0.045em] text-[var(--bk-text)] md:text-[52px]">
            BAIKAL AI Engine
          </h2>
          <p className="bk-lead mt-6 !text-[var(--bk-text)]">
            BAIKAL 제품과 고객 서비스를 구동하는 공통 AI 실행 엔진입니다.
          </p>
          <p className="bk-body mt-2">FastAPI·Docker 기반으로 콘텐츠 생성, 문서 처리, 자동화 기능을 제공합니다.</p>

          <dl className="bk-spec mt-9">
            {SPEC.map(s => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>

          <Link to="/solutions/baikal-ai-engine" className="bk-btn bk-btn-primary mt-10">
            BAIKAL AI 자세히 보기
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}
