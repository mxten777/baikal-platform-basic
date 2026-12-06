import { Link } from 'react-router-dom'
import { ArrowRight, Bot, Database, Globe, Workflow } from 'lucide-react'

const AREAS = [
  { title: 'AI 기반 업무 자동화', desc: '반복 업무의 자동화와 실무 생산성 향상', to: '/solutions', Icon: Workflow },
  { title: '기업·공공 정보시스템', desc: '안정적이고 신뢰성 있는 업무시스템 구축', to: '/projects', Icon: Database },
  { title: '맞춤형 디지털 플랫폼', desc: '업무·서비스에 최적화된 디지털 플랫폼 설계 및 구축', to: '/services', Icon: Globe },
  { title: 'AI 마케팅 솔루션', desc: '콘텐츠 생성부터 운영까지 통합 마케팅 지원', to: '/solutions/baikal-ai-engine', Icon: Bot },
]

export default function HeroSection() {
  return (
    <>
      <section className="signature-hero" aria-labelledby="hero-title">
        <img
          src="/images/brand/signature-ai-hero.webp"
          alt=""
          width={1774}
          height={887}
          fetchPriority="high"
          className="signature-hero-image"
        />
        <div className="pub-container signature-hero-inner">
          <div className="signature-hero-copy">
            <p className="signature-eyebrow">AI · Data · Digital Platform</p>
            <h1 id="hero-title" className="signature-hero-title">
              Business Innovation<br />
              with <span>AI</span> &amp; Data
            </h1>
            <p className="signature-hero-message">AI로 비즈니스의 새로운 가능성을 열다.</p>
            <p className="signature-hero-lead">
              (주)바이칼시스템즈는 AI와 IT 기술을 기반으로 기업과 공공기관의 업무 혁신과 서비스 가치를 높이는 맞춤형 디지털 솔루션을 제공합니다.
            </p>
            <div className="signature-hero-actions">
              <Link to="/solutions" className="bk-btn signature-btn-gold">
                사업 및 솔루션 보기 <ArrowRight aria-hidden />
              </Link>
              <Link to="/contact" className="bk-btn bk-btn-ghost">
                사업 문의 <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="signature-capabilities" aria-label="사업 영역">
        <ul className="pub-container signature-capability-grid">
          {AREAS.map(({ title, desc, to, Icon }) => (
            <li key={title}>
              <Link to={to} className="signature-capability">
                <Icon className="signature-capability-icon" aria-hidden />
                <span className="signature-capability-title">{title}</span>
                <span className="signature-capability-desc">{desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
