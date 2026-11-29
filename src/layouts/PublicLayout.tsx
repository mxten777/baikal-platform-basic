import { Outlet } from 'react-router-dom'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { usePageTracking } from '@/features/analytics/usePageTracking'
import '@/styles/public.css'

export default function PublicLayout() {
  usePageTracking()

  return (
    <div className="public-site flex min-h-screen flex-col">
      <a href="#main-content" className="pub-skip-link">본문 바로가기</a>
      <Header />
      <main id="main-content" className="flex-1 pt-16 lg:pt-[72px]">
        <div className="public-route-content">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
