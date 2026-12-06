const BAIKAL_PROJECT_IMAGE = '/images/brand/baikal-project-website.webp'

export function getApprovedProjectImage(slug: string): string | undefined {
  return slug === 'baikalsys-website' ? BAIKAL_PROJECT_IMAGE : undefined
}

export function isApprovedProjectImage(slug: string, src: string | undefined): boolean {
  return Boolean(src && src === getApprovedProjectImage(slug))
}
