import { useEffect, useState } from 'react'

/**
 * A slim "on this page" index pinned to the left edge: where you are in the
 * case study, and a jump to any chapter. It appears once the first chapter is
 * reached and shows the current chapter's name; the others show on hover.
 */
export function CaseNav({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id))
    const visible = new Set<number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = els.indexOf(e.target as HTMLElement)
          if (i < 0) continue
          if (e.isIntersecting) visible.add(i)
          else visible.delete(i)
        }
        if (visible.size) setActive(Math.min(...visible))
      },
      { rootMargin: '-35% 0px -45% 0px' },
    )
    els.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [chapters])

  return (
    <nav
      aria-label="On this page"
      className={`fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-500 2xl:block ${
        active < 0 ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <ol className="space-y-3">
        {chapters.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} className="group flex items-center gap-3">
              <span
                className={`h-px transition-all duration-300 ${
                  i === active ? 'w-8 bg-terracotta' : 'w-4 bg-white/25 group-hover:w-6'
                }`}
              />
              <span className={`text-[10px] uppercase tracking-[0.2em] ${i === active ? 'text-terracotta' : 'text-warm-gray'}`}>
                {String(i + 1).padStart(2, '0')}
                <span
                  className={`ml-2 transition-opacity duration-300 ${
                    i === active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {c.label}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
