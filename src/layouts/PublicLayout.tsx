import { Outlet, useLocation } from 'react-router-dom'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { usePageTracking } from '@/features/analytics/usePageTracking'
import '@/styles/public.css'
import '@/styles/premium.css'
import '@/styles/reference-design.css'
import '@/styles/signature.css'

export default function PublicLayout() {
  usePageTracking()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className={`public-site flex min-h-screen flex-col${isHome ? ' premium-home' : ''}`}>
      <a href="#main-content" className="pub-skip-link">본문 바로가기</a>
      <Header />
      <main id="main-content" className="flex-1 pt-16 lg:pt-[76px]">
        {/* HOME은 STEP 9 디자인 시스템(premium.css)만 사용하고, 기존 라우트 호환 규칙은 제외 */}
        <div className={isHome ? 'premium-route-content' : 'public-route-content'}>
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
