const approvedImages = new Set([
  '/images/brand/baikal-project-website.webp',
  '/images/brand/signature-ai-hero.webp',
  '/images/brand/signature-ai-engine.webp',
  '/images/brand/signature-data-wave.webp',
])

const approvedVideos = new Set([
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/1793194477601-kixb8nznd6e.mp4',
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/1793194306808-i3s4ri8jfw.mp4',
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/1793194247149-dvo23f4m9wv.mp4',
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/1793194191571-uc3w68dbjwi.mp4',
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/reels-1787060428662-kggg5zwhwj.mp4',
  'https://slpmknspczdbaowkuftx.supabase.co/storage/v1/object/public/public-media/reels-1786887372162-7dku11he2sr.mp4',
  'https://www.instagram.com/reel/DcGoTZQPxtw/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==&igsi=MzRlODBiNWFlZA==',
])
const approvedDocuments = new Set<string>()

export function isApprovedContentImage(src: string | null | undefined): boolean {
  return Boolean(src && approvedImages.has(src))
}

export function isApprovedContentVideo(src: string | null | undefined): boolean {
  return Boolean(src && approvedVideos.has(src))
}

export function isApprovedContentDocument(src: string | null | undefined): boolean {
  return Boolean(src && approvedDocuments.has(src))
}

export function isApprovedContentLink(src: string | null | undefined): boolean {
  if (!src) return false
  let url: URL
  try { url = new URL(src, 'https://www.baikalsys.kr') } catch { return false }
  if (!['http:', 'https:'].includes(url.protocol)) return url.protocol === 'mailto:'
  const path = url.pathname.toLowerCase()
  if (/\.(pdf)$/.test(path)) return isApprovedContentDocument(src)
  if (/\.(jpg|jpeg|png|gif|webp|svg|avif)$/.test(path)) return isApprovedContentImage(src)
  if (/\.(mp4|webm|mov|m4v|ogg)$/.test(path) ||
    /(^|\.)(youtube\.com|youtu\.be|instagram\.com|vimeo\.com)$/.test(url.hostname.toLowerCase())) {
    return isApprovedContentVideo(src) || isApprovedContentImage(src)
  }
  return true
}
