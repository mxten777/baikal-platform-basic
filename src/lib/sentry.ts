import * as Sentry from '@sentry/react'

let inquirySession = false
function isInquirySession() {
  if (typeof window !== 'undefined' && /^\/(contact|admin\/inquiries|admin\/customer-brands|admin\/product-services|admin\/ai-content)(\/|$)/.test(window.location.pathname)) {
    inquirySession = true
  }
  return inquirySession
}
export function protectInquiryTelemetry() {
  if (!isInquirySession()) return
  Sentry.getCurrentScope().clearBreadcrumbs()
  void Sentry.getReplay()?.stop()
}

/**
 * Sentry 초기화
 *
 * - `VITE_SENTRY_DSN` 환경변수가 설정된 경우에만 활성화 (개발 환경 기본 비활성)
 * - 트랜잭션 샘플링 10%, 세션 리플레이는 에러 발생 시에만 캡처
 * - PII(개인정보) 자동 수집 비활성화
 */
export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined
  if (!dsn) {
    // 개발/미설정 환경: 활성화하지 않음
    return
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    release: import.meta.env.VITE_APP_RELEASE as string | undefined,

    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: false,
        blockAllMedia: false,
      }),
    ],

    // 성능 모니터링 — 10% 샘플링
    tracesSampleRate: 0.1,

    // 세션 리플레이 — 정상 세션 0%, 에러 발생 세션 100%
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,

    // 추적 대상 URL — Supabase API 호출까지
    tracePropagationTargets: [
      /^https:\/\/[a-z0-9-]+\.supabase\.co\//,
      /^\//,
    ],

    sendDefaultPii: false,
    transport(options) {
      const transport = Sentry.makeFetchTransport(options)
      return {
        ...transport,
        // Keep all envelopes blocked after visiting an inquiry route, including later navigation.
        send: envelope => isInquirySession() ? Promise.resolve({}) : transport.send(envelope),
      }
    },
    beforeBreadcrumb: breadcrumb => isInquirySession() ? null : breadcrumb,
    beforeSendTransaction: event => isInquirySession() ? null : event,

    // 의미 없는 노이즈 필터링
    ignoreErrors: [
      'ResizeObserver loop limit exceeded',
      'ResizeObserver loop completed with undelivered notifications.',
      'Non-Error promise rejection captured',
    ],

    beforeSend(event) {
      if (isInquirySession()) return null
      // 로컬 개발 노이즈 차단
      if (event.request?.url?.includes('localhost')) {
        return null
      }
      return event
    },
  })
}
