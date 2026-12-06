import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEOHead from '@/components/seo/SEOHead'
import { fetchPrivacyPolicy } from '@/features/inquiries/inquiryService'
import type { PrivacyPolicy } from '@/features/inquiries/inquiryService'

export default function PrivacyPage() {
  const [policy, setPolicy] = useState<PrivacyPolicy | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchPrivacyPolicy().then(value => { if (active) setPolicy(value) })
      .catch(() => { if (active) setError('승인된 처리방침을 불러오지 못했습니다. 아래 이메일로 문의해 주세요.') })
    return () => { active = false }
  }, [])

  return (
    <>
      <SEOHead title="개인정보 처리방침" canonical="/privacy" noIndex={!policy} />
      <section className="bg-brand-gray px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl space-y-6 text-brand-ink">
          <h1 className="font-bold text-brand-heading">개인정보 처리방침</h1>
          <p>홈페이지 문의는 이메일로 받고 있습니다.</p>
          {policy ? <>
            <p className="text-sm">정책 버전: {policy.version}</p>
            <div className="whitespace-pre-wrap break-words leading-8">{policy.privacyText}</div>
          </> : <p>{error
            ? '개인정보 처리방침은 운영 승인 준비 중이거나 현재 조회할 수 없습니다. 미승인 방침은 공개하지 않습니다.'
            : '승인된 처리방침을 확인하고 있습니다.'}</p>}
          {error && <p role="alert" className="text-red-700">처리방침 조회에 실패했습니다. 개인정보 관련 문의는 아래 이메일을 이용해 주세요.</p>}
          <p>개인정보 보호책임자: 정동열 · 대표이사</p>
          <p>개인정보 열람·정정·삭제·처리정지 요청: <a className="text-brand-blue underline" href="mailto:jngdy@baikalsys.kr">jngdy@baikalsys.kr</a></p>
          <Link className="inline-block text-brand-blue underline" to="/contact">문의 안내로 돌아가기</Link>
        </div>
      </section>
    </>
  )
}
