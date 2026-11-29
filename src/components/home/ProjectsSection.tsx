import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useFeaturedProjects } from '@/features/projects/useProjects'

// 대표 프로젝트(THE LIT)는 별도 섹션에서 소개하므로 목록에서는 제외
const FEATURED_SLUG = 'the-lit-digital-renewal'

export default function ProjectsSection() {
  const { data, isLoading } = useFeaturedProjects(6)
  const projects = (data ?? []).filter(p => p.slug !== FEATURED_SLUG).slice(0, 4)

  return (
    <section className="pub-section bg-white" aria-labelledby="projects-title">
      <div className="pub-container">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="pub-eyebrow">Selected Projects</p>
            <h2 id="projects-title" className="pub-h2 mt-3">
              AI 프로젝트
            </h2>
          </div>
          <Link
            to="/projects"
            className="hidden min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-blue hover:text-brand-blue-dark sm:inline-flex"
          >
            전체 프로젝트 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2" aria-hidden>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-brand-gray" />
            ))}
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-x-10 border-t border-brand-line md:grid-cols-2">
            {projects.map(p => (
              <li key={p.id} className="border-b border-brand-line">
                <Link to={`/projects/${p.slug}`} className="group flex items-start justify-between gap-6 py-6">
                  <span className="min-w-0">
                    {p.category && <span className="pub-small block font-semibold text-brand-blue">{p.category}</span>}
                    <span className="mt-1 block text-lg font-semibold leading-snug text-brand-heading break-keep group-hover:text-brand-blue">
                      {p.title}
                    </span>
                    {p.subtitle && <span className="pub-small mt-1.5 block text-brand-ink">{p.subtitle}</span>}
                  </span>
                  <ArrowRight
                    className="mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-blue"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link to="/projects" className="pub-btn pub-btn-outline-dark mt-8 w-full sm:!hidden">
          전체 프로젝트 보기
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}
