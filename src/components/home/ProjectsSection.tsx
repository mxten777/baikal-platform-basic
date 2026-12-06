import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useFeaturedProjects } from '@/features/projects/useProjects'
import { getApprovedProjectImage } from '@/lib/projectImages'

// 대표 프로젝트(THE LIT)는 좌측 패널에서 소개하므로 목록에서는 제외
const FEATURED_SLUG = 'the-lit-digital-renewal'

function TheLitFeature() {
  return (
    <article className="bk-lit flex flex-col rounded-[var(--bk-radius)] p-6 md:p-8" aria-labelledby="the-lit-title">
      <p className="bk-kicker">Featured Project · Culture Platform</p>

      <h3 id="the-lit-title" className="bk-lit-mark mt-5 md:mt-8">
        THE&nbsp;LIT
      </h3>
      <p className="mt-4 max-w-[26rem] text-[16px] leading-[1.75] tracking-[-0.015em] text-[rgb(243_238_228/0.82)] md:text-[16.5px]">
        복합문화공간 THE LIT의 브랜드 홈페이지와 콘텐츠 관리 환경을 구축한 바이칼의 대표 프로젝트입니다.
      </p>

      <dl className="bk-lit-spec mt-5">
        <div>
          <dt>구축 범위</dt>
          <dd>브랜드 홈페이지 리뉴얼 · 반응형 UI · Supabase 기반 CMS 구현</dd>
        </div>
        <div>
          <dt>상태</dt>
          <dd>브랜드 홈페이지 운영 배포</dd>
        </div>
      </dl>
      <p className="mt-3 border-t border-[rgb(243_238_228/0.14)] pt-4 text-[13.5px] leading-[1.65] text-[rgb(243_238_228/0.55)]">
        예약은 신청 화면·관련 코드 구현 범위이며, CMS CRUD·예약 접수 운영은 별도 검증 대상입니다.
      </p>

      <div className="mt-5">
        <Link to="/projects/the-lit-digital-renewal" className="bk-btn bk-btn-ghost">
          프로젝트 자세히 보기
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </article>
  )
}

export default function ProjectsSection() {
  const { data, isLoading } = useFeaturedProjects(6)
  const projects = (data ?? []).filter(p => p.slug !== FEATURED_SLUG).slice(0, 4)

  return (
    <section className="bk-section bg-white" aria-labelledby="projects-title">
      <div className="pub-container">
        <p className="bk-kicker">
          <b>03</b> Selected Projects
        </p>
        <div className="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-end md:justify-between">
          <h2 id="projects-title" className="bk-h2">
            AI 프로젝트
          </h2>
          <Link to="/projects" className="bk-link !hidden sm:!inline-flex">
            <span>전체 프로젝트 보기</span>
            <ArrowRight aria-hidden />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="lg:col-span-5">
            <TheLitFeature />
          </div>

          <div className="lg:col-span-7">
            {isLoading ? (
              <div className="space-y-3" aria-hidden>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-28 animate-pulse rounded bg-[var(--bk-mist)]" />
                ))}
              </div>
            ) : (
              <ul className="signature-project-list signature-showcase-list border-t border-[var(--bk-text)]">
                {projects.map(p => (
                  <li key={p.id}>
                    <Link to={`/projects/${p.slug}`} className="bk-list-row group">
                      <span className="min-w-0">
                        {getApprovedProjectImage(p.slug) && (
                          <img
                            src={getApprovedProjectImage(p.slug)}
                            alt=""
                            width={1600}
                            height={1000}
                            loading="lazy"
                            className="signature-project-preview"
                          />
                        )}
                        {p.category && <span className="bk-category block">{p.category}</span>}
                        <span className="bk-row-title mt-2 block break-keep">{p.title}</span>
                        {p.subtitle && <span className="bk-small mt-1.5 block !text-[var(--bk-text-2)]">{p.subtitle}</span>}
                        {p.tech_stack && p.tech_stack.length > 0 && (
                          <span className="mt-3.5 flex flex-wrap gap-1.5">
                            {p.tech_stack.slice(0, 4).map(t => (
                              <span key={t} className="bk-chip">
                                {t}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                      <ArrowRight className="bk-arrow h-5 w-5 shrink-0" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <Link to="/projects" className="bk-btn bk-btn-line mt-8 w-full sm:!hidden">
          전체 프로젝트 보기
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  )
}
