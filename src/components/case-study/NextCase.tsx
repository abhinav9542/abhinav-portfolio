import { Link } from 'react-router-dom'
import type { ProjectData } from '@/types/project'
import { RevealOnScroll } from '@/components/ui/RevealOnScroll'

/** The end of a case study: one clear card to the next, instead of a bare text link. */
export function NextCase({ project }: { project: ProjectData }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 pt-8 sm:px-10">
      <RevealOnScroll>
        <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.35em] text-warm-gray">Next case study</p>
        <Link
          to={`/work/${project.slug}`}
          className="group grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition-colors hover:border-terracotta/50 md:grid-cols-[1.1fr_1fr]"
        >
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto">
            <img
              src={project.coverImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover brightness-[0.75] transition-[transform,filter] duration-500 group-hover:scale-105 group-hover:brightness-100"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-10">
            <p className="flex flex-wrap gap-x-3 text-[11px] uppercase tracking-[0.25em] text-terracotta">
              {project.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
            <h3 className="mt-4 font-display text-3xl leading-tight text-navy sm:text-4xl">{project.title}</h3>
            <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-ink/70">{project.tagline}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors group-hover:text-terracotta">
              Read the case study
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </span>
          </div>
        </Link>
      </RevealOnScroll>
    </section>
  )
}
