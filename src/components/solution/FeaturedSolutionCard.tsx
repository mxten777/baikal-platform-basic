import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { FeaturedSolution } from '@/lib/solutions'

interface Props {
  solution: FeaturedSolution
}

export default function FeaturedSolutionCard({ solution }: Props) {
  return (
    <section className="bk-section bk-partner" aria-labelledby="partner-solution-title">
      <div className="pub-container">
        <p className="bk-kicker">
          <b>04</b> Partner Solution
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5 lg:pr-10">
            <p className="flex items-center gap-2.5 text-[14.5px] font-medium text-[var(--bk-text-2)]">
              <span className="bk-dot" style={{ background: 'var(--bk-safe)' }} aria-hidden />
              {solution.category} · 파트너 솔루션
            </p>
            <h2 id="partner-solution-title" className="mt-4 text-[40px] font-[650] leading-[1.05] tracking-[-0.045em] text-[var(--bk-text)] md:text-[52px]">
              {solution.name}
            </h2>
            <p className="mt-6 text-[19px] font-semibold leading-[1.5] tracking-[-0.028em] text-[var(--bk-text)] [text-wrap:balance] md:text-[21px]">
              {solution.tagline}
            </p>
            <p className="bk-body mt-4">{solution.description}</p>

            <div className="bk-partner-actions mt-8 flex flex-wrap gap-2.5">
              <Link to={solution.cta.demo} className="bk-btn bk-btn-primary">
                데모 신청
                <ArrowRight aria-hidden />
              </Link>
              <Link to={solution.cta.inquiry} className="bk-btn bk-btn-line">
                도입 상담
              </Link>
              <Link to={solution.cta.brochure} className="bk-btn bk-btn-line">
                자료 요청
              </Link>
            </div>

            <Link to={`/solutions/${solution.slug}`} className="bk-link mt-4">
              <span>솔루션 상세 보기</span>
              <ArrowRight aria-hidden />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <ul className="bk-feature-grid">
              {solution.features.map((f, index) => (
                <li key={f.title}>
                  <span className="bk-idx">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.025em] text-[var(--bk-text)] md:text-[19px]">
                    {f.title}
                  </h3>
                  <p className="bk-small mt-2 !text-[var(--bk-text-2)]">{f.desc}</p>
                </li>
              ))}
            </ul>
            <div className="bk-note mt-8">
              <p className="bk-mono uppercase !tracking-[0.1em] text-[var(--bk-safe)]">Partner notice</p>
              <p className="bk-small mt-2">{solution.partner_note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
