import { Link } from 'react-router-dom'
import { useState } from 'react'
import type { Content } from '@/types/models'
import { CONTENT_TYPES_KO } from '@/lib/constants'
import { formatDateShort } from '@/utils/date'
import { cn } from '@/utils/cn'
import ContentImage from '@/components/content/ContentImage'
import { isApprovedContentImage, isApprovedContentLink, isApprovedContentVideo } from '@/lib/approvedContentMedia'

interface ContentCardProps {
  content: Content
  variant?: 'default' | 'compact'
  className?: string
}

function getHostname(url: string): string {
  try { return new URL(url).hostname }
  catch { return '' }
}

const CHANNEL_DOT: Record<string, string> = {
  youtube: 'bg-red-500',
  x_post: 'bg-slate-500',
  instagram: 'bg-pink-500',
  reels: 'bg-violet-500',
  rss: 'bg-orange-400',
  article: 'bg-blue-400',
  research: 'bg-purple-400',
  experiment: 'bg-teal-400',
  note: 'bg-green-400',
}

const LAB_PATH: Partial<Record<string, string>> = {
  article: 'articles',
  note: 'notes',
  experiment: 'experiments',
  research: 'research',
}

function ReelsMedia({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false)
  if (!src) return <p className="px-4 pt-4 text-sm text-slate-600">영상 공개 준비 중입니다.</p>

  return (
    <div className="aspect-[9/16] overflow-hidden bg-slate-100">
      {!failed ? (
        <video src={src} controls playsInline preload="metadata" className="h-full w-full object-cover"
          onError={() => setFailed(true)} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-slate-600">
          <span>동영상을 불러올 수 없습니다.</span>
          <a href={src} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">원본 영상 열기</a>
        </div>
      )}
    </div>
  )
}

export default function ContentCard({ content, variant = 'default', className }: ContentCardProps) {
  const labPath = LAB_PATH[content.content_type]
  const href = labPath
    ? `/lab/${labPath}/${content.slug}`
    : `/content/${content.slug}`

  const isReels = content.content_type === 'reels'
  const thumbnail = isApprovedContentImage(content.thumbnail_url) ? content.thumbnail_url : undefined
  const instagramUrl = isReels ? content.source_raw?.instagram_url : null
  const youtubeUrl = isReels ? content.source_raw?.youtube_url : null
  const reelsInstagramUrl = typeof instagramUrl === 'string' && isApprovedContentVideo(instagramUrl) ? instagramUrl : null
  const reelsYoutubeUrl = typeof youtubeUrl === 'string' && isApprovedContentVideo(youtubeUrl) ? youtubeUrl : null
  const isExternal = ['rss', 'x_post', 'instagram', 'youtube', 'external_link'].includes(content.content_type)
    && !!content.source_url
  const externalAllowed = isExternal && isApprovedContentLink(content.source_url) &&
    (!['instagram', 'youtube'].includes(content.content_type) ||
      isApprovedContentVideo(content.source_url) || isApprovedContentImage(content.source_url))
  const dot = CHANNEL_DOT[content.content_type] ?? 'bg-slate-400'
  const linkProps = isExternal
    ? { href: content.source_url ?? href, target: '_blank', rel: 'noopener noreferrer' }
    : { href }

  if (variant === 'compact') {
    return (
      <div className={cn('flex gap-3 py-3 border-b border-white/[0.06] last:border-0', className)}>
        {thumbnail && (
          <div className="h-14 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
            <ContentImage key={thumbnail} src={thumbnail} alt={content.title}
              width={80} height={56} className="h-full w-full object-cover" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', dot)} />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
              {CONTENT_TYPES_KO[content.content_type] ?? content.content_type}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-white/70 line-clamp-2 leading-snug">
            {isExternal && !externalAllowed ? content.title : <a {...linkProps}>{content.title}</a>}
          </p>
          {content.published_at && (
            <p className="mt-0.5 text-xs text-white/20">{formatDateShort(content.published_at)}</p>
          )}
        </div>
      </div>
    )
  }

  if (isReels) {
    return (
      <div className={cn('glass-card group overflow-hidden rounded-2xl', className)}>
        <ReelsMedia key={content.source_url ?? 'empty'} src={isApprovedContentVideo(content.source_url) ? content.source_url ?? null : null} />
        <div className="px-4 pt-3 pb-4">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500 flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30">Reels</span>
          </div>
          <h3 className="text-sm font-bold text-white/80 line-clamp-2 leading-snug group-hover:text-white transition-colors">
            {content.title}
          </h3>
          {content.published_at && (
            <p className="mt-1.5 text-xs text-white/25">{formatDateShort(content.published_at)}</p>
          )}
          {(reelsInstagramUrl || reelsYoutubeUrl) && (
            <div className="mt-3 flex gap-1.5 flex-wrap">
              {reelsInstagramUrl && (
                <a
                  href={reelsInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-pink-500/10 px-2.5 py-1 text-[11px] font-semibold text-pink-400 hover:bg-pink-500/20 transition-colors"
                >
                  ◈ Instagram
                </a>
              )}
              {reelsYoutubeUrl && (
                <a
                  href={reelsYoutubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  ▶ YouTube Shorts
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (!thumbnail) {
    // 썸네일이 없는 콘텐츠는 빈 이미지 영역 없이 텍스트 중심 카드로 표시한다.
    return (
      <div className={cn('glass-card group self-start overflow-hidden rounded-2xl border-l-4 !border-l-brand-blue', className)}>
        <div className="p-6 md:p-7">
          <div className="flex items-center gap-2">
            <span className={cn('h-1.5 w-1.5 flex-shrink-0 rounded-full', dot)} />
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-blue">
              {CONTENT_TYPES_KO[content.content_type] ?? content.content_type}
            </span>
          </div>

          <h3 className="mt-4 line-clamp-3 break-keep text-xl font-bold leading-snug text-brand-heading transition-colors group-hover:text-brand-blue">
            {isExternal && !externalAllowed ? content.title : isExternal ? (
              <a href={content.source_url ?? '#'} target="_blank" rel="noopener noreferrer">
                {content.title}
              </a>
            ) : (
              <Link to={href}>{content.title}</Link>
            )}
          </h3>

          {content.summary && (
            <p className="mt-3 line-clamp-3 break-keep text-[15px] leading-relaxed text-brand-ink">
              {content.summary}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            {content.published_at && <span>{formatDateShort(content.published_at)}</span>}
            {isExternal && content.source_url ? (
              <span className="max-w-[160px] truncate text-xs">{getHostname(content.source_url)}</span>
            ) : (
              <span className="text-brand-blue transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden>→</span>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('glass-card group overflow-hidden rounded-2xl', className)}>
      <div className="aspect-video overflow-hidden bg-slate-100">
        <ContentImage key={thumbnail} src={thumbnail} alt={content.title} className="h-full w-full object-cover" />
      </div>

      <div className="p-7">
        {/* Channel badge */}
        <div className="flex items-center gap-2">
          <span className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', dot)} />
          <span className="text-xs font-semibold uppercase tracking-widest text-white/30">
            {CONTENT_TYPES_KO[content.content_type] ?? content.content_type}
          </span>
        </div>

        <h3 className="mt-4 text-xl font-bold leading-snug text-white/80 line-clamp-2 transition-colors group-hover:text-white">
          {isExternal && !externalAllowed ? content.title : isExternal ? (
            <a href={content.source_url ?? '#'} target="_blank" rel="noopener noreferrer">
              {content.title}
            </a>
          ) : (
            <Link to={href}>{content.title}</Link>
          )}
        </h3>

        {content.summary && (
          <p className="mt-3 text-sm leading-relaxed text-white/40 line-clamp-2">
            {content.summary}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between">
          {content.published_at && (
            <span className="text-xs text-white/25">{formatDateShort(content.published_at)}</span>
          )}
          {isExternal && content.source_url && (
            <span className="truncate max-w-[140px] text-[11px] text-white/15">
              {getHostname(content.source_url)}
            </span>
          )}
          {!isExternal && (
            <span className="text-xs text-white/15 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-blue-400/50">
              →
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
