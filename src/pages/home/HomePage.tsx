import SEOHead from '@/components/seo/SEOHead'
import HeroSection from '@/components/home/HeroSection'
import BusinessSection from '@/components/home/BusinessSection'
import FeaturedSection from '@/components/home/FeaturedSection'
import ProjectsSection from '@/components/home/ProjectsSection'
import ContentSection from '@/components/home/ContentSection'
import InquirySection from '@/components/home/InquirySection'
import FeaturedSolutionCard from '@/components/solution/FeaturedSolutionCard'
import { SITE_URL } from '@/lib/constants'
import { FEATURED_SOLUTION } from '@/lib/solutions'

export default function HomePage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: '바이칼시스템즈',
    url: SITE_URL,
    description: 'AI와 IT 기술을 기반으로 기업과 공공기관의 업무 혁신과 서비스 가치를 높이는 맞춤형 디지털 솔루션 전문기업.',
    sameAs: [
      'https://x.com/baikal_ai',
      'https://www.youtube.com/@BAIKALAI',
      'https://www.instagram.com/baikal.ai/',
      'https://www.threads.net/@baikal.ai',
      'https://www.facebook.com/profile.php?id=61592854179097',
    ],
  }

  return (
    <>
      <SEOHead
        title="AI 기술로 설계하는 새로운 비즈니스 가치"
        description="바이칼시스템즈는 AI와 IT 기술을 기반으로 기업과 공공기관의 업무 혁신과 서비스 가치를 높이는 맞춤형 디지털 솔루션을 제공합니다."
        canonical="/"
        structuredData={structuredData}
      />

      <HeroSection />
      <BusinessSection />
      <FeaturedSection />
      <ProjectsSection />
      <FeaturedSolutionCard solution={FEATURED_SOLUTION} />
      <ContentSection />
      <InquirySection />
    </>
  )
}
