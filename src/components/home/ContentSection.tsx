import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useContents } from '@/features/contents/useContents'
import { CONTENT_TYPES_KO } from '@/lib/constants'
import { formatDateShort } from '@/utils/date'
import type { Content } from '@/types/models'

const LAB_PATH: Partial<Record<string, string>> = {
  article: 'articles',
  note: 'notes',
  experiment: 'experiments',
  research: 'research',
}

// ContentCard와 동일한 이동 규칙 (내부 상세 / 외부 원문)
function ContentTitleLink({ content }: { content: Content }) {
  const labPath = LAB_PATH[content.content_type]
  const href = labPath ? `/lab/${labPath}/${content.slug}` : `/content/${content.slug}`
  const isExternal =
    ['rss', 'x_post', 'instagram', 'youtube', 'external_link'].includes(content.content_type) && !!content.source_url
  const cls =
    'text-lg font-semibold leading-snug text-brand-heading break-keep hover:text-brand-blue line-clamp-2'

  return isExternal ? (
    <a href={content.source_url ?? href} target="_blank" rel="noopener noreferrer" className={cls}>
      {content.title}
    </a>
  ) : (
    <Link to={href} className={cls}>
      {content.title}
    </Link>
  )
}

export default function ContentSection() {
  const { data, isLoading } = useContents({ content_type: ['article', 'research'], per_page: 6 })
  const contents = data?.data ?? []

  return (
    <section className="pub-section bg-white" aria-labelledby="content-title">
      <div className="pub-container">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="pub-eyebrow">Insights</p>
            <h2 id="content-title" className="pub-h2 mt-3">
              기술 콘텐츠
            </h2>
            <p className="pub-body mt-3 max-w-xl">업무시스템 구축 사례와 AI 기술 활용 경험을 소개합니다.</p>
          </div>
          <Link
            to="/content"
            className="hidden min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand-blue hover:text-brand-blue-dark sm:inline-flex"
          >
            전체 콘텐츠 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2" aria-hidden>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-brand-gray" />
            ))}
          </div>
        ) : contents.length === 0 ? (
          <p className="pub-body mt-10">콘텐츠를 준비 중입니다.</p>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {contents.slice(0, 6).map((c, i) => (
              <li key={c.id} className={`pub-card !border-transparent !bg-brand-gray p-6 ${i >= 4 ? 'hidden lg:block' : i >= 3 ? 'hidden md:block' : ''}`}>
                <p className="pub-small flex items-center gap-2 text-slate-500">
                  <span className="font-semibold text-brand-blue">{CONTENT_TYPES_KO[c.content_type] ?? c.content_type}</span>
                  {c.published_at && (
                    <>
                      <span aria-hidden>·</span>
                      <time dateTime={c.published_at}>{formatDateShort(c.published_at)}</time>
                    </>
                  )}
                </p>
                <h3 className="mt-2">
                  <ContentTitleLink content={c} />
                </h3>
                {c.summary && <p className="pub-small mt-2 line-clamp-2 text-brand-ink">{c.summary}</p>}
              </li>
            ))}
          </ul>
        )}

        <Link to="/content" className="pub-btn pub-btn-outline-dark mt-8 w-full sm:!hidden">
          전체 콘텐츠 보기
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}
