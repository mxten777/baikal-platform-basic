import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { FeaturedSolution } from '@/lib/solutions'

interface Props {
  solution: FeaturedSolution
}

export default function FeaturedSolutionCard({ solution }: Props) {
  return (
    <section className="pub-section bg-brand-gray" aria-labelledby="partner-solution-title">
      <div className="pub-container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p className="pub-eyebrow">Partner Solution</p>
          <p className="pub-small mt-3 text-slate-600">{solution.category} · 파트너 솔루션</p>
          <h2 id="partner-solution-title" className="pub-h2 mt-2">
            {solution.name}
          </h2>
          <p className="pub-body mt-3 font-medium text-brand-heading">{solution.tagline}</p>
          <p className="pub-body mt-3">{solution.description}</p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to={solution.cta.demo} className="pub-btn pub-btn-primary">
              데모 신청
            </Link>
            <Link to={solution.cta.inquiry} className="pub-btn pub-btn-outline-dark">
              도입 상담
            </Link>
            <Link to={solution.cta.brochure} className="pub-btn pub-btn-outline-dark">
              자료 요청
            </Link>
          </div>

          <Link
            to={`/solutions/${solution.slug}`}
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-blue hover:text-brand-blue-dark"
          >
            솔루션 상세 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="lg:col-span-6">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {solution.features.map(f => (
              <li key={f.title} className="pub-card p-5">
                <h3 className="text-base font-semibold text-brand-heading">{f.title}</h3>
                <p className="pub-small mt-1.5 text-brand-ink">{f.desc}</p>
              </li>
            ))}
          </ul>
          <p className="pub-small mt-5 text-slate-600">※ {solution.partner_note}</p>
        </div>
      </div>
    </section>
  )
}
