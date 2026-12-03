import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

// 4개 사업 영역은 공식 로고의 4색 도트와 순서대로 대응합니다.
const AREAS = [
  { no: '01', title: 'AI 기반 업무 자동화', desc: '반복 업무의 자동화와 실무 생산성 향상', to: '/solutions', color: 'var(--bk-blue-soft)' },
  { no: '02', title: '기업·공공 정보시스템', desc: '안정적이고 신뢰성 있는 업무시스템 구축', to: '/projects', color: 'var(--bk-mint)' },
  { no: '03', title: '맞춤형 디지털 플랫폼', desc: '업무·서비스에 최적화된 디지털 플랫폼 설계 및 구축', to: '/services', color: 'var(--bk-orange)' },
  { no: '04', title: 'AI 마케팅 솔루션', desc: '콘텐츠 생성부터 운영까지 통합 마케팅 지원', to: '/solutions/baikal-ai-engine', color: 'var(--bk-yellow)' },
]

export default function HeroSection() {
  return (
    <section className="bk-hero bk-on-dark" aria-labelledby="hero-title">
      <img
        src="/images/brand/baikal-hero.webp"
        alt=""
        width={1672}
        height={941}
        fetchPriority="high"
        className="bk-hero-media"
      />
      <div className="bk-hero-scrim" aria-hidden />

      <div className="pub-container bk-hero-inner">
        <div className="flex flex-1 flex-col justify-center py-14 md:py-20 lg:py-16">
          <p className="bk-hero-eyebrow">
            <span>BAIKAL SYSTEMS</span>
          </p>

          <h1 id="hero-title" className="bk-display mt-7 max-w-[15em] md:mt-8">
            <span className="bk-display-light">AI 기술로 설계하는</span>
            새로운 비즈니스 가치
          </h1>

          <p className="bk-hero-lead mt-6 max-w-[34rem] md:mt-8">
            (주)바이칼시스템즈는 AI와 IT 기술을 기반으로 기업과 공공기관의 업무 혁신과 서비스 가치를 높이는 맞춤형 디지털 솔루션을 제공합니다.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row md:mt-11">
            <Link to="/solutions" className="bk-btn bk-btn-white bk-btn-lg">
              사업 및 솔루션 보기
              <ArrowRight aria-hidden />
            </Link>
            <Link to="/contact" className="bk-btn bk-btn-ghost bk-btn-lg">
              사업 문의
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>

        <ul className="bk-capability -mx-5 grid grid-cols-2 md:mx-0 lg:grid-cols-4" aria-label="사업 영역">
          {AREAS.map(area => (
            <li key={area.no}>
              <Link
                to={area.to}
                className="flex gap-4 px-5 py-4 md:block md:px-6 md:py-6 lg:px-6 lg:first:pl-0"
                style={{ '--cap-color': area.color } as CSSProperties}
              >
                <span className="flex items-center gap-2.5 md:justify-between">
                  <span className="flex items-center gap-2.5">
                    <span className="bk-dot" style={{ background: area.color }} aria-hidden />
                    <span className="bk-mono text-[rgb(226_232_244/0.56)]">{area.no}</span>
                  </span>
                  <ArrowUpRight className="bk-cap-arrow hidden h-4 w-4 md:block" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 md:mt-4 md:block">
                  <span className="block text-[16px] font-semibold tracking-[-0.02em] text-white md:text-[17px]">
                    {area.title}
                  </span>
                  <span className="mt-1 block text-[14px] leading-[1.6] text-[rgb(226_232_244/0.62)] md:mt-1.5 md:text-[14.5px]">
                    {area.desc}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
