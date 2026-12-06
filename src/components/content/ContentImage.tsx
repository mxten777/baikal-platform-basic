import { useState } from 'react'

interface ContentImageProps {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
}

export default function ContentImage({ src, alt, className, width = 640, height = 360 }: ContentImageProps) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div role="img" aria-label={`${alt || '콘텐츠'}: 이미지를 불러올 수 없습니다`}
        className="flex h-full w-full items-center justify-center bg-slate-100 px-2 text-center text-xs text-slate-600">
        이미지 없음
      </div>
    )
  }
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} onError={() => setFailed(true)} />
}
