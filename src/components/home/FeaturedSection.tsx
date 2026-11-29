import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

function EngineDiagram() {
  return (
    <img
      src="/images/brand/baikal-ai-engine.webp"
      alt="BAIKAL AI Engine을 중심으로 연결된 AI 서비스와 플랫폼을 표현한 3D 비주얼"
      width={1672}
      height={941}
      loading="lazy"
      className="aspect-[16/9] w-full object-cover"
    />
  )
}

export default function FeaturedSection() {
  return (
    <section className="pub-section bg-brand-gray" aria-label="대표 프로젝트와 핵심 기술">
      <div className="pub-container grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <article className="pub-on-dark flex flex-col overflow-hidden rounded-xl bg-brand-navy">
          <div className="flex min-h-48 items-end bg-gradient-to-br from-brand-navy-soft to-brand-navy p-6 md:min-h-[16rem] md:p-8">
            <div>
              <p className="pub-eyebrow">Culture Platform</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-white md:text-5xl">THE LIT</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-6 md:p-8">
            <p className="pub-eyebrow">Featured Project</p>
            <h2 className="pub-h2 mt-3">THE LIT</h2>
            <p className="pub-body mt-3">
              복합문화공간 THE LIT의 브랜드 홈페이지와 콘텐츠 관리 환경을 구축한 바이칼의 대표 프로젝트입니다.
            </p>
            <dl className="mt-5 divide-y divide-white/10 border-y border-white/10 text-[15px] leading-[1.7]">
              <div className="flex gap-4 py-3">
                <dt className="w-16 shrink-0 text-slate-400">구축 범위</dt>
                <dd className="text-slate-100">브랜드 홈페이지 리뉴얼 · 반응형 UI · Supabase 기반 CMS 구현</dd>
              </div>
              <div className="flex gap-4 py-3">
                <dt className="w-16 shrink-0 text-slate-400">상태</dt>
                <dd className="text-slate-100">브랜드 홈페이지 운영 배포</dd>
              </div>
            </dl>
            <p className="pub-small mt-4 text-slate-400">예약은 신청 화면·관련 코드 구현 범위이며, CMS CRUD·예약 접수 운영은 별도 검증 대상입니다.</p>
            <div className="mt-7 lg:mt-auto lg:pt-7">
              <Link to="/projects/the-lit-digital-renewal" className="pub-btn pub-btn-outline-light">
                프로젝트 자세히 보기
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </article>

        {/* BAIKAL AI Engine */}
        <article className="pub-on-light flex flex-col overflow-hidden rounded-xl border border-brand-line bg-white">
          <EngineDiagram />
          <div className="flex flex-1 flex-col p-6 md:p-8">
            <p className="pub-eyebrow">Core Technology</p>
            <h2 className="pub-h2 mt-3">BAIKAL AI Engine</h2>
            <p className="pub-body mt-3">
              BAIKAL 제품과 고객 서비스를 구동하는 공통 AI 실행 엔진입니다. FastAPI·Docker 기반으로 콘텐츠 생성, 문서 처리, 자동화 기능을 제공합니다.
            </p>
            <div className="mt-7 lg:mt-auto lg:pt-7">
              <Link to="/solutions/baikal-ai-engine" className="pub-btn pub-btn-outline-dark">
                BAIKAL AI 자세히 보기
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
