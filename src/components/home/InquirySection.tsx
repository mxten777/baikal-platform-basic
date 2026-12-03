import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const BRAND_DOTS = ['var(--bk-blue-soft)', 'var(--bk-mint)', 'var(--bk-orange)', 'var(--bk-yellow)']

export default function InquirySection() {
  return (
    <section className="bk-contact bk-on-dark bk-section" aria-labelledby="inquiry-title">
      <div className="pub-container">
        <p className="bk-kicker">
          <b>06</b> Contact
        </p>
        <div className="mt-10 grid grid-cols-1 gap-10 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <span className="flex gap-1.5" aria-hidden>
              {BRAND_DOTS.map(c => (
                <span key={c} className="bk-dot" style={{ background: c }} />
              ))}
            </span>
            <h2 id="inquiry-title" className="bk-contact-title mt-6 break-keep">
              업무 혁신,
              <br />
              먼저 상담해 보세요
            </h2>
            <p className="bk-lead mt-6 max-w-[34rem]">
              AI·IT 기반 업무시스템 구축, 디지털 플랫폼, 솔루션 도입에 대해 상담해 드립니다.
            </p>
          </div>

          <div className="lg:col-span-5">
            <Link to="/contact" className="bk-btn bk-btn-white bk-btn-lg w-full justify-between">
              사업 문의하기
              <ArrowRight aria-hidden />
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link to="/solutions" className="bk-btn bk-btn-ghost justify-between">
                제품 보기
                <ArrowRight aria-hidden />
              </Link>
              <Link to="/projects" className="bk-btn bk-btn-ghost justify-between">
                포트폴리오 보기
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
