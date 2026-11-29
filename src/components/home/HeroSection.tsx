import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Layers, Monitor, Workflow } from 'lucide-react'

const AREAS = [
  { label: 'AI 업무 자동화', Icon: Workflow, pos: 'left-0 top-[8%]' },
  { label: '정보시스템 구축', Icon: Monitor, pos: 'left-0 bottom-[24%]' },
  { label: '디지털 플랫폼', Icon: Layers, pos: 'right-0 top-[2%]' },
  { label: 'AI 마케팅 솔루션', Icon: BarChart3, pos: 'right-0 bottom-[28%]' },
]

export default function HeroSection() {
  return (
    <section className="pub-on-dark relative overflow-hidden bg-brand-navy">
      <img
        src="/images/brand/baikal-hero.webp"
        alt=""
        width={1672}
        height={941}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[62%_center] opacity-50 lg:object-[68%_center] lg:opacity-100"
      />
      {/* 왼쪽 텍스트 영역은 진하게 유지하고 오른쪽 이미지 영역은 투명하게 풀어 선명도를 확보 */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/40 lg:bg-[linear-gradient(90deg,#0B1628_0%,rgba(11,22,40,0.94)_30%,rgba(11,22,40,0.55)_52%,rgba(11,22,40,0.08)_100%)]"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/60 via-transparent to-brand-navy/20 lg:hidden" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-24 bg-gradient-to-t from-brand-navy/50 to-transparent lg:block" aria-hidden />
      <div className="pub-container relative py-14 md:py-20 lg:min-h-[560px] lg:py-24">
        <div className="max-w-[42rem]">
          <p className="pub-eyebrow">Intelligent Business Transformation</p>
          <h1 className="pub-h1 mt-5">
            AI 기술로 설계하는
            <br />
            새로운 <span className="text-brand-blue-light">비즈니스 가치</span>
          </h1>
          <p className="pub-body mt-6 max-w-[34rem]">
            (주)바이칼시스템즈는 AI와 IT 기술을 기반으로 기업과 공공기관의 업무 혁신과 서비스 가치를 높이는 맞춤형 디지털 솔루션을 제공합니다.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/solutions" className="pub-btn pub-btn-primary">
              사업 및 솔루션 보기
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/contact" className="pub-btn pub-btn-outline-light">
              사업 문의
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {/* 모바일·태블릿: 사업 영역 요약 */}
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:hidden">
            {AREAS.map(({ label, Icon }) => (
              <li
                key={label}
                className="flex min-h-[64px] items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-3 text-[15px] font-medium leading-snug text-white break-keep"
              >
                <Icon className="h-5 w-5 shrink-0 text-brand-blue-light" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </section>
  )
}
