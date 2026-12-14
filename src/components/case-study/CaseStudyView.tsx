import type { CaseStudy, ProjectData } from '@/types/project'
import { CaseHero } from './CaseHero'
import { CaseBlockView } from './CaseBlocks'
import { CaseNav } from './CaseNav'

/** The editorial case-study template: hero, then the project's blocks in order. */
export function CaseStudyView({ project, study }: { project: ProjectData; study: CaseStudy }) {
  const chapterOf = new Map((study.chapters ?? []).map((c, i) => [c.id, i + 1]))
  return (
    <>
      <CaseHero project={project} study={study} />
      {study.blocks.map((block, i) => (
        <CaseBlockView key={i} block={block} chapter={'id' in block && block.id ? chapterOf.get(block.id) : undefined} />
      ))}
      {study.chapters && <CaseNav chapters={study.chapters} />}
    </>
  )
}
