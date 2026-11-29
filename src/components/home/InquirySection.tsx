import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function InquirySection() {
  return (
    <section className="pub-on-dark pub-section bg-brand-navy" aria-labelledby="inquiry-title">
      <div className="pub-container flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="pub-eyebrow">Contact</p>
          <h2 id="inquiry-title" className="pub-h2 mt-3">
            업무 혁신, 먼저 상담해 보세요
          </h2>
          <p className="pub-body mt-4">
            AI·IT 기반 업무시스템 구축, 디지털 플랫폼, 솔루션 도입에 대해 상담해 드립니다.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
          <Link to="/contact" className="pub-btn pub-btn-primary">
            사업 문의하기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link to="/solutions" className="pub-btn pub-btn-outline-light">
            제품 보기
          </Link>
          <Link to="/projects" className="pub-btn pub-btn-outline-light">
            포트폴리오 보기
          </Link>
        </div>
      </div>
    </section>
  )
}
