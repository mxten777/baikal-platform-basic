import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const SPEC = [
  { label: 'Architecture', value: 'FastAPI · LLM API' },
  { label: 'Runtime', value: 'FastAPI · Docker' },
  { label: 'Capability', value: '콘텐츠 생성 · 요약 · 분류 · 문의 분석' },
]

export default function FeaturedSection() {
  return (
    <section className="bk-engine" aria-labelledby="engine-title">
      <div className="pub-container bk-section signature-engine-inner">
        <div className="signature-engine-copy">
          <p className="bk-kicker bk-kicker-short">
            <b>02</b> Core Technology
          </p>
          <h2 id="engine-title" className="mt-8 text-[38px] font-[650] leading-[1.05] tracking-[-0.045em] text-[var(--bk-text)] md:text-[52px]">
            BAIKAL AI Engine
          </h2>
          <p className="bk-lead mt-6 !text-[var(--bk-text)]">
            여러 프로젝트에서 공통으로 사용할 AI 실행 엔진입니다.
          </p>
          <p className="bk-body mt-2">FastAPI·Docker 기반으로 콘텐츠 생성과 텍스트 분석 API를 제공합니다.</p>

          <Link to="/solutions/baikal-ai-engine" className="bk-btn bk-btn-primary mt-8">
            BAIKAL AI 자세히 보기
            <ArrowRight aria-hidden />
          </Link>
        </div>
        <img
          src="/images/brand/signature-ai-engine.webp"
          alt=""
          width={1774}
          height={887}
          loading="lazy"
          className="signature-engine-image"
        />
        <dl className="bk-spec signature-engine-spec">
          {SPEC.map(s => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
