import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useContents } from '@/features/contents/useContents'
import { CONTENT_TYPES_KO } from '@/lib/constants'
import { formatDateShort } from '@/utils/date'
import type { Content } from '@/types/models'
import ContentImage from '@/components/content/ContentImage'
import { isApprovedContentImage } from '@/lib/approvedContentMedia'

const LAB_PATH: Partial<Record<string, string>> = {
  article: 'articles',
  note: 'notes',
  experiment: 'experiments',
  research: 'research',
}

// ContentCard와 동일한 이동 규칙 (내부 상세 / 외부 원문)
function ContentTitleLink({ content, className = '' }: { content: Content; className?: string }) {
  const labPath = LAB_PATH[content.content_type]
  const href = labPath ? `/lab/${labPath}/${content.slug}` : `/content/${content.slug}`
  const isExternal =
    ['rss', 'x_post', 'instagram', 'youtube', 'external_link'].includes(content.content_type) && !!content.source_url

  return isExternal ? (
    <a href={content.source_url ?? href} target="_blank" rel="noopener noreferrer" className={className}>
      {content.title}
    </a>
  ) : (
    <Link to={href} className={className}>
      {content.title}
    </Link>
  )
}

function Meta({ content }: { content: Content }) {
  return (
    <p className="bk-meta">
      <b>{CONTENT_TYPES_KO[content.content_type] ?? content.content_type}</b>
      {content.published_at && <time dateTime={content.published_at}>{formatDateShort(content.published_at)}</time>}
    </p>
  )
}

// 모바일 3개 · 태블릿 4개 · 데스크톱 6개 (리드 포함)
const ROW_VISIBILITY = ['', '', '!hidden md:!grid', '!hidden lg:!grid', '!hidden lg:!grid']

export default function ContentSection() {
  const { data, isLoading } = useContents({ content_type: ['article', 'research'], per_page: 6 })
  const contents = data?.data ?? []
  const [lead, ...rest] = contents.slice(0, 6)

  return (
    <section className="bk-section bg-white" aria-labelledby="content-title">
      <div className="pub-container">
        <p className="bk-kicker">
          <b>05</b> Insights
        </p>
        <div className="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="content-title" className="bk-h2">
              기술 콘텐츠
            </h2>
            <p className="bk-lead mt-4 max-w-xl">업무시스템 구축 사례와 AI 기술 활용 경험을 소개합니다.</p>
          </div>
          <Link to="/content" className="bk-link !hidden shrink-0 sm:!inline-flex">
            <span>전체 콘텐츠 보기</span>
            <ArrowRight aria-hidden />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-12 grid gap-4 lg:grid-cols-12" aria-hidden>
            <div className="h-64 animate-pulse rounded bg-[var(--bk-mist)] lg:col-span-5" />
            <div className="h-64 animate-pulse rounded bg-[var(--bk-mist)] lg:col-span-7" />
          </div>
        ) : !lead ? (
          <p className="bk-body mt-12">콘텐츠를 준비 중입니다.</p>
        ) : (
          <div className="mt-8 md:mt-10">
            <article className="bk-lead-article group relative grid grid-cols-1 gap-x-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Meta content={lead} />
                <h3 className="mt-4 break-keep">
                  <ContentTitleLink content={lead} className="transition-colors after:absolute after:inset-0" />
                </h3>
              </div>
              <div className="flex flex-col lg:col-span-5 lg:pt-8">
                {lead.thumbnail_url && isApprovedContentImage(lead.thumbnail_url) && (
                  <div className="mb-5 mt-6 aspect-[16/9] overflow-hidden rounded-[2px] lg:mt-0">
                    <ContentImage key={lead.thumbnail_url} src={lead.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                {lead.summary && <p className="bk-body mt-4 line-clamp-4 lg:mt-0">{lead.summary}</p>}
                <span className="bk-link mt-5" aria-hidden>
                  <span>자세히 읽기</span>
                  <ArrowRight />
                </span>
              </div>
            </article>

            {rest.length > 0 && (
              <ul className="bk-article-list">
                {rest.map((c, i) => (
                  <li key={c.id} className={`bk-article-row ${ROW_VISIBILITY[i] ?? ''}`}>
                    <Meta content={c} />
                    <div className="min-w-0 lg:grid lg:grid-cols-12 lg:gap-12">
                      <h3 className="line-clamp-2 break-keep lg:col-span-7">
                        <ContentTitleLink content={c} />
                      </h3>
                      {c.summary && <p className="bk-small mt-1.5 line-clamp-1 lg:col-span-5 lg:mt-0.5 lg:line-clamp-2">{c.summary}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Link to="/content" className="bk-btn bk-btn-line mt-10 w-full sm:!hidden">
          전체 콘텐츠 보기
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  )
}
