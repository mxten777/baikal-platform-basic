import { Link, useLocation } from 'react-router-dom'
import SEOHead from '@/components/seo/SEOHead'
import { useContents } from '@/features/contents/useContents'
import ContentCard from '@/components/content/ContentCard'
import type { ContentType } from '@/types/models'

const PAGE_CONFIG: Record<string, { type: ContentType; title: string; gradient: string; subtitle: string; canonical: string }> = {
  '/lab/articles':    { type: 'article',    title: '기술 아티클',  gradient: '아티클',   subtitle: 'AI 개발 과정에서 얻은 인사이트와 기술 노하우',  canonical: '/lab/articles' },
  '/lab/notes':       { type: 'note',       title: '개발 노트',    gradient: '노트',     subtitle: '개발 중 기록한 짧은 노트와 아이디어',            canonical: '/lab/notes' },
  '/lab/experiments': { type: 'experiment', title: '실험 기록',    gradient: '실험',     subtitle: '가설을 검증하는 실험과 그 결과',                  canonical: '/lab/experiments' },
  '/lab/research':    { type: 'research',   title: '연구 기록',    gradient: '연구',     subtitle: 'AI 기술 리서치 및 비교 분석',                    canonical: '/lab/research' },
}

export default function ArticleListPage() {
  const location = useLocation()
  const config = PAGE_CONFIG[location.pathname] ?? PAGE_CONFIG['/lab/articles']

  const { data, isLoading } = useContents({ content_type: config.type })
  return (
    <>
      <SEOHead title={config.title} description={`바이칼시스템즈 ${config.title}`} canonical={config.canonical} />

      {/* Hero */}
      <section className="signature-compact-hero relative bg-[#080808] pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        
        {/* 프리미엄 배경 글로우 */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-1/3 left-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[120px] animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full bg-blue-500/8 blur-[100px] animate-pulse-glow" style={{animationDelay: '1.2s'}} />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-8 bg-blue-500/60" />
            <span className="section-label">BAIKAL LAB</span>
          </div>
          <h1 className="text-[clamp(2.5rem,6vw,6rem)] font-black tracking-[-0.02em] leading-[1.1] text-white">
            <span className="gradient-text">{config.gradient}</span>
          </h1>
          <p className="mt-6 text-lg text-white/40 max-w-lg">
            {config.subtitle}
          </p>
        </div>
      </section>

      <section className="bg-[#080808] pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 pt-10">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-60 rounded-2xl" />
              ))}
            </div>
          ) : (data?.data.length ?? 0) > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data?.data.map(c => <ContentCard key={c.id} content={c} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
              <span className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-blue">Baikal Lab</span>
              <p className="text-white/30 mb-6">{config.title}을(를) 준비 중입니다</p>
              <div className="flex items-center gap-3">
                <Link
                  to="/content"
                  className="rounded-full border border-white/10 px-5 py-2 text-xs font-semibold text-white/40 hover:border-white/20 hover:text-white/70 transition-all"
                >
                  콘텐츠 허브 보기
                </Link>
                <Link
                  to="/projects"
                  className="rounded-full border border-blue-500/20 bg-blue-500/[0.07] px-5 py-2 text-xs font-semibold text-blue-300/70 hover:border-blue-500/40 hover:text-blue-300 transition-all"
                >
                  프로젝트 보기 →
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
