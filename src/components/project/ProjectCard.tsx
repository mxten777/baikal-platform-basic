import { Link } from 'react-router-dom'
import type { Project } from '@/types/models'
import { cn } from '@/utils/cn'
import { getApprovedProjectImage } from '@/lib/projectImages'

interface ProjectCardProps {
  project: Project
  className?: string
  priority?: boolean
}

export default function ProjectCard({ project, className, priority = false }: ProjectCardProps) {
  const image = getApprovedProjectImage(project.slug)
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={cn('group block overflow-hidden rounded-xl border border-brand-line bg-white transition-colors hover:border-brand-blue/40', className)}
    >
      {image && (
        <div className="bk-project-image">
          <img src={image} alt="" width={1600} height={1000}
            loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
        </div>
      )}
      <div className="bk-project-meta flex items-center justify-between border-b border-brand-line px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-blue">
          {project.category}
        </span>
        {project.featured && (
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Featured
          </span>
        )}
      </div>
      <div className="bk-project-content p-5 sm:p-7">
        <h3 className="text-lg sm:text-xl font-bold leading-snug text-white/85 line-clamp-2 transition-colors duration-300 group-hover:text-white">
          {project.title}
        </h3>

        {project.subtitle && (
          <p className="mt-2 text-base leading-relaxed text-brand-ink line-clamp-2">
            {project.subtitle}
          </p>
        )}

        {/* Tech stack */}
        {project.tech_stack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 4).map(tech => (
              <span
                key={tech}
                className="rounded-md border border-brand-line bg-brand-gray px-2 py-1 text-xs text-slate-600 transition-colors group-hover:border-brand-blue/30 group-hover:text-brand-heading"
              >
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 4 && (
              <span className="rounded-md border border-brand-line bg-brand-gray px-2 py-1 text-xs text-slate-500">
                +{project.tech_stack.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Arrow indicator */}
        <div className="mt-5 flex items-center justify-between">
          <div className="h-px flex-1 bg-brand-line transition-colors group-hover:bg-brand-blue/30" />
          <span className="ml-3 text-sm text-slate-500 transition-colors group-hover:text-brand-blue">
            →
          </span>
        </div>
      </div>
    </Link>
  )
}
