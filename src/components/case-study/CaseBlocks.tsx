import { createContext, useContext, type ReactNode } from 'react'
import type { CaseBlock } from '@/types/project'
import { RevealOnScroll } from '@/components/ui/RevealOnScroll'
import { Figure } from './Figure'

/** Small orange line + label above every section heading. */
/** The chapter number of the block being drawn, so its eyebrow reads "03 · Research". */
const ChapterContext = createContext<number | undefined>(undefined)

function Eyebrow({ children }: { children: ReactNode }) {
  const chapter = useContext(ChapterContext)
  return (
    <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.35em] text-terracotta">
      <span aria-hidden className="h-px w-8 bg-terracotta/70" />
      {chapter ? `${String(chapter).padStart(2, '0')} · ` : null}
      {children}
    </p>
  )
}

const heading = 'mt-5 font-display text-4xl leading-[1.05] text-navy sm:text-5xl'
const body = 'mt-6 text-lg leading-relaxed text-ink/75'

const MAIN = 62 // width of the main photo, % of the block
const CARD_LEFT = 66 // left edge of the zoomed card, %

/**
 * Wide photo on the left, a zoomed card top-right, and an arrow from a ringed
 * detail in the photo to the card. Geometry lives in one SVG whose viewBox
 * matches the block's aspect ratio, so the ring and arrow stay locked to the
 * photo at any width. On small screens the two images simply stack.
 */
function Callout({ block }: { block: Extract<CaseBlock, { kind: 'callout' }> }) {
  const { image, zoom, target, ratio } = block
  const aspect = (ratio * 100) / MAIN // block width : height
  const vw = aspect * 100
  const tx = (target.x / 100) * (MAIN / 100) * vw
  const ty = target.y
  const rx = (target.rw / 100) * (MAIN / 100) * vw
  const ry = target.rh
  const cardW = ((100 - CARD_LEFT) / 100) * vw
  const cardH = cardW * 0.75
  const sx = tx + rx * 0.8
  const sy = ty - ry * 0.55
  const ex = (CARD_LEFT / 100) * vw + cardW * 0.3
  const ey = cardH + 1.5
  const c2x = ex - 5
  const c2y = ey + 14
  const dx = ex - c2x
  const dy = ey - c2y
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  const bx = ex - ux * 4
  const by = ey - uy * 4
  const head = `M ${ex} ${ey} L ${bx - uy * 2.2} ${by + ux * 2.2} L ${bx + uy * 2.2} ${by - ux * 2.2} Z`

  return (
    <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
      <RevealOnScroll className="max-w-2xl">
        <Eyebrow>{block.eyebrow}</Eyebrow>
        <h2 className={heading}>{block.heading}</h2>
        {block.body && <p className={body}>{block.body}</p>}
      </RevealOnScroll>

      <RevealOnScroll delay={0.1} className="mt-14">
        {/* Desktop: photo, ring, arrow and zoomed card in one frame. */}
        <div className="relative hidden lg:block" style={{ aspectRatio: aspect }}>
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            draggable={false}
            className="absolute left-0 top-0 h-full rounded-2xl border border-white/10 object-cover shadow-[0_30px_80px_-40px_rgba(255,106,40,0.35)]"
            style={{ width: `${MAIN}%` }}
          />
          <img
            src={zoom.src}
            alt={zoom.alt}
            loading="lazy"
            draggable={false}
            className="absolute right-0 top-0 rounded-2xl border border-terracotta/50 object-cover shadow-[0_0_40px_-10px_rgba(255,106,40,0.5)]"
            style={{ left: `${CARD_LEFT}%`, width: `${100 - CARD_LEFT}%`, aspectRatio: '4 / 3' }}
          />
          <svg aria-hidden viewBox={`0 0 ${vw} 100`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            <ellipse cx={tx} cy={ty} rx={rx} ry={ry} fill="none" stroke="#ff6a2a" strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
            <path
              d={`M ${sx} ${sy} C ${sx + 14} ${sy - 2}, ${c2x} ${c2y}, ${ex} ${ey}`}
              fill="none"
              stroke="#ff6a2a"
              strokeWidth={1.8}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path d={head} fill="#ff6a2a" />
          </svg>
          {(block.caption || zoom.caption) && (
            <div className="absolute bottom-0 right-0 text-sm leading-relaxed text-warm-gray" style={{ left: `${CARD_LEFT + 9}%`, top: `${(cardH / 100) * 100 + 8}%` }}>
              {zoom.caption && <p className="text-ink/80">{zoom.caption}</p>}
              {block.caption && <p className="mt-3">{block.caption}</p>}
            </div>
          )}
        </div>

        {/* Mobile and tablet: stacked. */}
        <div className="space-y-6 lg:hidden">
          <img src={image.src} alt={image.alt} loading="lazy" draggable={false} className="w-full rounded-2xl border border-white/10" />
          <img src={zoom.src} alt={zoom.alt} loading="lazy" draggable={false} className="w-full rounded-2xl border border-terracotta/50" />
          {(zoom.caption || block.caption) && <p className="text-sm text-warm-gray">{[zoom.caption, block.caption].filter(Boolean).join(' ')}</p>}
        </div>
      </RevealOnScroll>
    </section>
  )
}

export function CaseBlockView({ block, chapter }: { block: CaseBlock; chapter?: number }) {
  return (
    <ChapterContext.Provider value={chapter}>
      <BlockInner block={block} />
    </ChapterContext.Provider>
  )
}

function BlockInner({ block }: { block: CaseBlock }) {
  switch (block.kind) {
    case 'glance':
      return (
        <section className="mx-auto max-w-6xl px-6 pb-6 pt-16 sm:px-10 sm:pt-20">
          <RevealOnScroll>
            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-warm-gray">At a glance</p>
            <div className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
              {[
                ['The problem', block.problem],
                ['What I did', block.did],
                ['The outcome', block.outcome],
              ].map(([label, text]) => (
                <div key={label} className="bg-[#08080c] p-7 sm:p-8">
                  <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-terracotta">{label}</p>
                  <p className="mt-4 text-[17px] leading-relaxed text-ink/85">{text}</p>
                </div>
              ))}
            </div>
            {block.meta && (
              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
                {block.meta.map((m) => (
                  <div key={m.label} className="flex items-baseline gap-3">
                    <dt className="text-[11px] uppercase tracking-[0.25em] text-warm-gray">{m.label}</dt>
                    <dd className="text-sm text-ink/80">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </RevealOnScroll>
        </section>
      )

    case 'intro':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-28 sm:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-4">
              <Eyebrow>{block.eyebrow}</Eyebrow>
            </RevealOnScroll>
            <RevealOnScroll delay={0.08} className="lg:col-span-8">
              <p className="font-display text-3xl leading-snug text-navy sm:text-4xl">{block.statement}</p>
              {block.body && <p className={body}>{block.body}</p>}
            </RevealOnScroll>
          </div>
          {block.stats && (
            <RevealOnScroll
              delay={0.12}
              className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3"
            >
              {block.stats.map((stat) => (
                <div key={stat.label} className="bg-[#08080c] p-8">
                  <p className="font-display text-5xl text-terracotta">{stat.value}</p>
                  <p className="mt-3 text-sm text-ink/75">{stat.label}</p>
                  {stat.note &&
                    (stat.href ? (
                      <a
                        href={stat.href}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-xs text-warm-gray underline decoration-white/20 underline-offset-4 transition-colors hover:text-terracotta-dark"
                      >
                        {stat.note} ↗
                      </a>
                    ) : (
                      <p className="mt-3 text-xs text-warm-gray">{stat.note}</p>
                    ))}
                </div>
              ))}
            </RevealOnScroll>
          )}
        </section>
      )

    case 'feature':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <RevealOnScroll className={`lg:col-span-5 ${block.flip ? 'lg:order-2' : ''}`}>
              <Eyebrow>{block.eyebrow}</Eyebrow>
              <h2 className={heading}>{block.heading}</h2>
              <p className={body}>{block.body}</p>
              {block.bullets && (
                <ul className="mt-6 space-y-3 text-[15px] text-ink/80">
                  {block.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </RevealOnScroll>
            {block.image && (
              <RevealOnScroll delay={0.1} className={`lg:col-span-7 ${block.flip ? 'lg:order-1' : ''}`}>
                <Figure image={block.image} />
              </RevealOnScroll>
            )}
          </div>
        </section>
      )

    case 'wide':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
          <RevealOnScroll>
            <Figure image={block.image} aspect="aspect-[16/9]" />
          </RevealOnScroll>
        </section>
      )

    case 'gallery': {
      const cols = block.columns ?? 3
      const grid =
        cols === 1 ? 'grid-cols-1' : cols === 2 ? 'sm:grid-cols-2' : cols === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            {block.body && <p className={body}>{block.body}</p>}
          </RevealOnScroll>
          <div className={`mt-14 grid gap-6 ${grid}`}>
            {block.images.map((image, i) => (
              <RevealOnScroll key={`${image.src}-${i}`} delay={(i % cols) * 0.08}>
                <Figure image={image} aspect="aspect-square" />
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )
    }

    case 'storyboard':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            <p className={body}>{block.body}</p>
          </RevealOnScroll>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {block.panels.map((panel, i) => (
              <li key={panel.caption} className="list-none">
                <RevealOnScroll delay={i * 0.1}>
                  <Figure image={panel.image} aspect="aspect-[4/5]" />
                  <div className="mt-5 flex gap-4">
                    <span className="font-display text-2xl leading-none text-terracotta">{String(i + 1).padStart(2, '0')}</span>
                    <p className="text-[15px] leading-relaxed text-ink/80">{panel.caption}</p>
                  </div>
                </RevealOnScroll>
              </li>
            ))}
          </ol>
        </section>
      )

    case 'specs':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            {block.body && <p className={body}>{block.body}</p>}
          </RevealOnScroll>
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {block.cards.map((card, i) => (
              <RevealOnScroll key={card.name} delay={i * 0.1}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-8">
                  <h3 className="font-display text-3xl text-navy">{card.name}</h3>
                  {card.image && (
                    <div className="mt-6">
                      <Figure image={card.image} aspect="aspect-[4/3]" />
                    </div>
                  )}
                  <dl className="mt-6">
                    {card.rows.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-6 border-t border-white/10 py-3.5">
                        <dt className="text-[11px] font-medium uppercase tracking-[0.25em] text-terracotta">{row.label}</dt>
                        <dd className="text-right text-[15px] text-ink">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {card.note && <p className="mt-4 text-sm text-warm-gray">{card.note}</p>}
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )

    case 'callout':
      return <Callout block={block} />

    case 'flow':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            {block.body && <p className={body}>{block.body}</p>}
          </RevealOnScroll>
          <div className="mt-14 space-y-16">
            {block.rows.map((row) => (
              <RevealOnScroll key={row.name}>
                <h3 className="font-display text-3xl text-navy">{row.name}</h3>
                <ol className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-3">
                  {row.steps.map((step, i) => (
                    <li key={step.title} className="relative list-none">
                      <div className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b10] ${row.aspect ?? 'aspect-[4/3]'}`}>
                        <img
                          src={step.image.src}
                          alt={step.image.alt}
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: step.focus ?? 'center' }}
                        />
                      </div>
                      <div className="mt-5 flex gap-4">
                        <span className="font-display text-2xl leading-none text-terracotta">{String(i + 1).padStart(2, '0')}</span>
                        <div>
                          <h4 className="font-display text-xl text-navy">{step.title}</h4>
                          <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{step.body}</p>
                        </div>
                      </div>
                      {i < row.steps.length - 1 && (
                        <span aria-hidden className="absolute -right-8 top-[22%] hidden h-9 w-9 items-center justify-center rounded-full border border-terracotta/50 bg-[#08080c] text-terracotta md:flex">→</span>
                      )}
                    </li>
                  ))}
                </ol>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      )

    case 'video':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 pb-12 sm:px-10">
          <RevealOnScroll>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_30px_80px_-40px_rgba(255,106,40,0.35)]">
              <video
                src={block.src}
                poster={block.poster}
                controls
                muted
                playsInline
                preload="metadata"
                className={`${block.aspect ?? 'aspect-video'} w-full`}
              />
            </div>
            {block.caption && <p className="mt-3 text-xs text-warm-gray">{block.caption}</p>}
          </RevealOnScroll>
        </section>
      )

    case 'tools':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            {block.body && <p className={body}>{block.body}</p>}
          </RevealOnScroll>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {block.tools.map((tool, i) => (
              <li key={tool.name} className="list-none">
                <RevealOnScroll delay={i * 0.06} className="h-full">
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.035] p-6">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 p-2.5">
                      <img src={tool.logo} alt={`${tool.name} logo`} loading="lazy" className="h-full w-full object-contain" />
                    </span>
                    <h3 className="mt-5 font-display text-xl text-navy">{tool.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">{tool.role}</p>
                  </div>
                </RevealOnScroll>
              </li>
            ))}
          </ul>
        </section>
      )

    case 'journey':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
            {block.body && <p className={body}>{block.body}</p>}
          </RevealOnScroll>

          {/* The trail: a glowing line with one numbered stop per change. */}
          <ol className="relative mt-16">
            <span
              aria-hidden
              className="absolute bottom-6 left-5 top-6 w-px bg-gradient-to-b from-terracotta/10 via-terracotta/70 to-terracotta lg:left-1/2"
            />
            {block.stages.map((stage, i) => {
              const right = i % 2 === 1
              const last = i === block.stages.length - 1
              return (
                <li key={stage.title} className="relative list-none pb-14 pl-16 last:pb-0 lg:pl-0">
                  <span
                    aria-hidden
                    className={`absolute left-5 top-6 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-terracotta font-display text-sm lg:left-1/2 ${
                      last ? 'bg-terracotta text-black shadow-[0_0_30px_var(--color-terracotta)]' : 'bg-[#0b0b10] text-terracotta'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <RevealOnScroll>
                    <div className="grid items-center gap-5 lg:grid-cols-2 lg:gap-24">
                      <div className={right ? 'lg:order-2' : ''}>
                        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b10] shadow-[0_30px_80px_-40px_rgba(255,106,40,0.35)]">
                          <img src={stage.image.src} alt={stage.image.alt} loading="lazy" draggable={false} className={`h-full w-full ${stage.image.fit === 'contain' ? 'object-contain' : 'object-cover'}`} />
                        </div>
                      </div>
                      <div className={right ? 'lg:order-1 lg:text-right' : ''}>
                        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-terracotta">{stage.tag}</p>
                        <h3 className="mt-3 font-display text-2xl text-navy sm:text-3xl">{stage.title}</h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{stage.text}</p>
                      </div>
                    </div>
                  </RevealOnScroll>
                </li>
              )
            })}
          </ol>

          {block.play && (
            <RevealOnScroll className="mt-16">
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 sm:p-9">
                <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-terracotta">{block.play.title}</p>
                <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
                  {block.play.steps.map((step) => (
                    <li key={step.move} className="list-none border-t border-white/15 pt-4">
                      <p className="font-display text-lg text-navy">{step.move}</p>
                      <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.result}</p>
                    </li>
                  ))}
                </ol>
                {block.play.note && <p className="mt-6 text-sm text-warm-gray">{block.play.note}</p>}
              </div>
            </RevealOnScroll>
          )}

          {block.fixes && (
            <RevealOnScroll className="mt-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="mr-2 text-[11px] font-medium uppercase tracking-[0.3em] text-warm-gray">Fixed on the way</span>
                {block.fixes.map((fix) => (
                  <span key={fix} className="rounded-full border border-white/12 px-3.5 py-1.5 text-xs text-ink/70">
                    {fix}
                  </span>
                ))}
              </div>
            </RevealOnScroll>
          )}
        </section>
      )

    case 'columns':
      return (
        <section id={block.id} className="border-y border-white/10 bg-white/[0.02] py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <RevealOnScroll className="max-w-2xl">
              <Eyebrow>{block.eyebrow}</Eyebrow>
              <h2 className={heading}>{block.heading}</h2>
            </RevealOnScroll>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {block.columns.map((column, i) => (
                <RevealOnScroll key={column.title} delay={i * 0.08} className="h-full">
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-7">
                    <span className="font-display text-3xl text-terracotta">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="mt-3 font-display text-2xl text-navy">{column.title}</h3>
                    {column.groups.map((group, g) => (
                      <div key={group.label ?? g} className="mt-6">
                        {group.label && (
                          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.3em] text-terracotta">{group.label}</p>
                        )}
                        <ul>
                          {group.points.map((point) => (
                            <li key={point.title} className="list-none border-t border-white/10 py-3.5">
                              <p className="text-[15px] font-medium text-ink">{point.title}</p>
                              <p className="mt-1 text-sm leading-relaxed text-ink/65">{point.text}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      )

    case 'pair':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <RevealOnScroll className="max-w-2xl">
            <Eyebrow>{block.eyebrow}</Eyebrow>
            <h2 className={heading}>{block.heading}</h2>
          </RevealOnScroll>
          {block.items.map((item, i) => {
            const [lead, ...rest] = item.images
            return (
              <div key={item.title} className="mt-16">
                <RevealOnScroll className="flex max-w-3xl gap-4">
                  <span className="font-display text-3xl leading-none text-terracotta">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-2xl text-navy sm:text-3xl">{item.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-ink/75">{item.text}</p>
                  </div>
                </RevealOnScroll>
                {rest.length === 0 ? (
                  <RevealOnScroll className="mt-8">
                    <Figure image={lead} />
                  </RevealOnScroll>
                ) : (
                  // Each picture grows in proportion to its shape, so the row is one height with nothing cropped.
                  <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row">
                    {item.images.map((image) => (
                      <div key={image.src} className="w-full min-w-0 sm:w-0" style={{ flexGrow: image.ratio }}>
                        <RevealOnScroll>
                          <Figure image={image} />
                        </RevealOnScroll>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      )

    case 'comic':
      return (
        <section id={block.id} className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-7">
              <Eyebrow>{block.eyebrow}</Eyebrow>
              <h2 className={heading}>{block.heading}</h2>
              {block.body && <p className={body}>{block.body}</p>}
            </RevealOnScroll>
            <RevealOnScroll delay={0.1} className="mx-auto w-full max-w-[280px] lg:col-span-5">
              <Figure image={block.team} />
            </RevealOnScroll>
          </div>
          <ol className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {block.pages.map((page, i) => (
              <li key={page.src} className="list-none">
                <RevealOnScroll delay={i * 0.08}>
                  <a
                    href={page.src}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open comic page ${i + 1} full size`}
                    className="group block overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_80px_-40px_rgba(255,106,40,0.35)] transition-colors hover:border-terracotta/60"
                  >
                    <img src={page.src} alt={page.alt} loading="lazy" draggable={false} className="aspect-[2/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                  </a>
                  <p className="mt-3 text-xs text-warm-gray">
                    Page {i + 1} of {block.pages.length}. Select to enlarge.
                  </p>
                </RevealOnScroll>
              </li>
            ))}
          </ol>
        </section>
      )

    case 'steps':
      return (
        <section id={block.id} className="border-y border-white/10 bg-white/[0.02] py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-6 sm:px-10">
            <div className={block.image ? 'grid items-center gap-12 lg:grid-cols-12 lg:gap-16' : ''}>
              <RevealOnScroll className={block.image ? 'lg:col-span-7' : 'max-w-2xl'}>
                <Eyebrow>{block.eyebrow}</Eyebrow>
                <h2 className={heading}>{block.heading}</h2>
                {block.body && <p className={body}>{block.body}</p>}
              </RevealOnScroll>
              {block.image && (
                <RevealOnScroll delay={0.1} className="mx-auto w-full max-w-md lg:col-span-5">
                  <Figure image={block.image} aspect="aspect-[3/4]" />
                </RevealOnScroll>
              )}
            </div>
            <ol className={`mt-14 grid gap-10 sm:grid-cols-2 ${block.steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {block.steps.map((step, i) => (
                <li key={step.title} className="list-none border-t border-white/15 pt-5">
                  <RevealOnScroll delay={(i % 3) * 0.08}>
                    <span className="font-display text-3xl text-terracotta">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="mt-3 font-display text-2xl text-navy">{step.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{step.body}</p>
                  </RevealOnScroll>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )

    case 'pullquote':
      return (
        <section className="mx-auto max-w-5xl px-6 py-28 text-center sm:px-10 sm:py-36">
          <RevealOnScroll>
            <p className="font-display text-4xl italic leading-tight text-navy sm:text-6xl">{block.line}</p>
            {block.aside && <p className="mx-auto mt-8 max-w-lg text-base text-warm-gray">{block.aside}</p>}
          </RevealOnScroll>
        </section>
      )

    case 'closing':
      return (
        <section className="relative isolate overflow-hidden px-6 py-32 sm:px-10 sm:py-40">
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{ background: 'radial-gradient(ellipse 50% 60% at 50% 100%, rgba(255,90,31,0.22), transparent 70%)' }}
          />
          <RevealOnScroll className="mx-auto max-w-3xl text-center">
            <p className="flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.35em] text-terracotta">
              <span aria-hidden className="h-px w-8 bg-terracotta/70" />
              {block.eyebrow}
              <span aria-hidden className="h-px w-8 bg-terracotta/70" />
            </p>
            <h2 className="mt-6 font-display text-5xl leading-[1.05] text-navy sm:text-6xl">{block.heading}</h2>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ink/75">{block.body}</p>
          </RevealOnScroll>
        </section>
      )
  }
}
