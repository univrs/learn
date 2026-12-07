import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'

// Slides follow univrs/dol worlds/identity/slides.md (12 slides, speaker notes included).
interface Slide {
  title: string
  body: ReactNode
  notes?: string
}

const Flow = ({ steps }: { steps: string[] }) => (
  <ol className="flex flex-wrap items-center gap-2 sm:gap-3 text-base sm:text-xl">
    {steps.map((s, i) => (
      <li key={s} className="flex items-center gap-2 sm:gap-3">
        <span
          className="rounded-md px-3 py-1.5"
          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          {s}
        </span>
        {i < steps.length - 1 && <span style={{ color: 'var(--glow-cyan)' }}>→</span>}
      </li>
    ))}
  </ol>
)

const Bullets = ({ items }: { items: ReactNode[] }) => (
  <ul className="space-y-3 sm:space-y-4 text-lg sm:text-2xl">
    {items.map((item, i) => (
      <li key={i} className="flex gap-3" style={{ color: 'var(--text-secondary)' }}>
        <span style={{ color: 'var(--glow-cyan)' }}>✦</span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 sm:gap-x-8 gap-y-3 text-lg sm:text-2xl">
    {rows.map(([k, v]) => (
      <div key={k} className="contents">
        <dt className="font-semibold" style={{ color: 'var(--glow-cyan)' }}>{k}</dt>
        <dd style={{ color: 'var(--text-secondary)' }}>{v}</dd>
      </div>
    ))}
  </dl>
)

const b = (s: string) => <strong style={{ color: 'var(--text-primary)' }}>{s}</strong>

const slides: Slide[] = [
  {
    title: 'The Seed of Identity',
    body: (
      <p className="text-xl sm:text-3xl" style={{ color: 'var(--text-secondary)' }}>
        How Univrs knows <em>who</em>: the first piece is live on imagine.univrs.io.
      </p>
    ),
    notes:
      'Spirits tell us what happened (deterministic, verifiable). Identity tells us who asked, who owns it and who may publish. RFC 0005.',
  },
  {
    title: 'Spirits are verifiable; people need to be too',
    body: (
      <Bullets
        items={[
          'Same Spirit plus same seed = same state, on any machine',
          <>The network re-runs it and checks: <em>witnessed: identical</em></>,
          'But: who owns it? who may publish? who pays?',
        ]}
      />
    ),
    notes: 'Determinism gives integrity, not authority. Identity is the missing half.',
  },
  {
    title: 'The hole we found',
    body: (
      <Bullets
        items={[
          <>Old flow: email → Spirit seed, returned {b('without')} checking you own the email</>,
          <>Anyone could {b('squat')} your Spirit, or {b('guess')} whose Spirit a page showed</>,
          'No real users affected; fixed before launch',
        ]}
      />
    ),
    notes: 'One secret did several jobs. A good lesson: identity first, features second.',
  },
  {
    title: 'Five ideas',
    body: (
      <ol className="space-y-3 sm:space-y-4 text-lg sm:text-2xl list-decimal pl-6 sm:pl-8" style={{ color: 'var(--text-secondary)' }}>
        <li>Account ≠ email ≠ Spirit</li>
        <li>Watching is not owning</li>
        <li>Your email never goes anywhere public</li>
        <li>Every secret has one job</li>
        <li>Authority only shrinks when passed on; recovery never rewrites history</li>
      </ol>
    ),
    notes: 'These are invariants P1–P7 in plain words. Everything else in the RFC follows from them.',
  },
  {
    title: 'Phase 0: close the hole (live)',
    body: (
      <Bullets
        items={[
          'Anonymous birth: random seed, no email link',
          'Single-use, expiring witness tickets',
          'Fail-closed rate limits + bot check',
          'No silent mailing list; pending contacts encrypted',
        ]}
      />
    ),
  },
  {
    title: 'Phase 1a: sign in (live)',
    body: (
      <Bullets
        items={[
          '6-digit email code, 10 minutes, single use',
          '20 wrong guesses per address, ever, even before you have an account',
          'Sessions you can revoke per device or everywhere',
          <>Your lasting Spirit: grown from your email {b('only after')} you prove it’s yours</>,
        ]}
      />
    ),
    notes: 'The identity guide reports the first real sign-in in production on 2026-12-07.',
  },
  {
    title: 'The sign-in flow',
    body: (
      <Flow
        steps={[
          'Email + bot check',
          'Code to your mailbox',
          'Verify',
          'Session',
          'Lasting Spirit grows in your browser',
          'Network re-runs it',
          'Identical',
        ]}
      />
    ),
    notes: 'Show the sequence diagram from the guide, section 4 (step by step in lesson 2, How sign-in works).',
  },
  {
    title: 'A stolen database copy reveals almost nothing',
    body: (
      <Rows
        rows={[
          ['Emails', 'encrypted, one key per person (built for crypto-shredding on deletion)'],
          ['Lookups', 'keyed hashes'],
          ['Codes and sessions', 'hashed only'],
          ['Account IDs', 'random'],
        ]}
      />
    ),
  },
  {
    title: 'One principal, the whole ecosystem',
    body: (
      <Rows
        rows={[
          ['owns', 'Spirits (imagine)'],
          ['binds', 'author keys (vudo)'],
          ['holds', 'namespaces (marketplace)'],
          ['delegates', 'capabilities to Spirits, only ever less authority'],
          ['earns and spends', 'credits (Nexus)'],
          ['joins', 'a commons'],
        ]}
      />
    ),
    notes: 'Your account, the user_id you now have, is the anchor every later phase builds on.',
  },
  {
    title: 'The road ahead',
    body: (
      <Rows
        rows={[
          ['1b (live)', 'step-up, email change with 72 h undo, recovery addresses, consent, account deletion'],
          ['2', 'passkeys, recovery codes'],
          ['3', 'signed assertions, pseudonyms, capabilities'],
          ['4', 'namespaces, signed names, transparency log'],
          ['5', 'commons membership and governance'],
        ]}
      />
    ),
  },
  {
    title: 'Honest limits',
    body: (
      <Bullets
        items={[
          'Email is the only sign-in today; passkeys come in Phase 2',
          'An author can still rebind one name@version to another build (until Phase 4)',
          'Anonymous Spirits can’t be claimed yet (open decision O7)',
          'Network name records aren’t signed yet (can block, can’t swap)',
          'One operator runs all nodes today',
        ]}
      />
    ),
  },
  {
    title: 'Get involved',
    body: (
      <Bullets
        items={[
          <>Try it: <a href="https://imagine.univrs.io" target="_blank" rel="noopener noreferrer" className="underline">imagine.univrs.io</a></>,
          <>
            Read:{' '}
            <a
              href="https://github.com/univrs/dol/blob/main/worlds/identity/README.md"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              worlds/identity/README.md
            </a>{' '}
            and RFC 0005 in univrs/dol
          </>,
          'Verify: test vectors in RFC 0005 Appendix A, reproducible in any language',
          <>Build: Spirits with <code>vudo</code>; learn here, starting with the <Link to="/tutorials/identity" className="underline">Identity track</Link></>,
        ]}
      />
    ),
  },
]

/** Screen-shareable slide deck for community meetings: /tutorials/identity/present. */
export default function IdentityPresent() {
  const deckRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [showNotes, setShowNotes] = useState(false)

  const go = useCallback((i: number) => {
    const target = Math.max(0, Math.min(slides.length - 1, i))
    const deck = deckRef.current
    const slide = deck?.children[target] as HTMLElement | undefined
    // Scroll the deck only, so the page (header/footer) stays put while presenting
    if (deck && slide) deck.scrollTo({ top: slide.offsetTop, behavior: 'smooth' })
  }, [])

  // Track which slide is on screen
  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { root: deck, threshold: 0.6 },
    )
    Array.from(deck.children).forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Keyboard: arrows / PageUp / PageDown / Space to move, N for notes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault()
        go(current + 1)
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        go(current - 1)
      } else if (e.key === 'n' || e.key === 'N') {
        setShowNotes((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, go])

  return (
    <>
      <Helmet>
        <title>The Seed of Identity | Community slides | Univrs Learn</title>
        <meta name="description" content="Community meeting slides: Univrs identity (RFC 0005), Phases 0 and 1a live." />
      </Helmet>
      <div className="relative">
        <div
          ref={deckRef}
          data-testid="identity-deck"
          className="relative h-[calc(100vh-4rem)] overflow-y-auto snap-y snap-mandatory"
        >
          {slides.map((slide, i) => (
            <section
              key={slide.title}
              data-index={i}
              aria-label={`Slide ${i + 1}: ${slide.title}`}
              className="min-h-[calc(100vh-4rem)] snap-start flex flex-col justify-center px-5 sm:px-12 lg:px-24 py-12"
            >
              <div className="mx-auto w-full max-w-5xl">
                <p className="mb-4 text-sm tracking-[0.2em] uppercase" style={{ color: 'var(--spore-purple)' }}>
                  {i + 1} / {slides.length}
                </p>
                <h2 className="text-3xl sm:text-5xl mb-8 sm:mb-12 break-words">{slide.title}</h2>
                {slide.body}
                {showNotes && slide.notes && (
                  <p
                    className="mt-10 rounded-lg p-4 text-base sm:text-lg italic"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--soft-gray)' }}
                  >
                    Notes: {slide.notes}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="fixed bottom-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            aria-pressed={showNotes}
            title="Toggle speaker notes (N)"
            className="btn-secondary !px-3 !py-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="sr-only">Toggle speaker notes</span>
          </button>
          <button type="button" onClick={() => go(current - 1)} title="Previous slide" className="btn-secondary !px-3 !py-2">
            <ChevronUp className="w-4 h-4" />
            <span className="sr-only">Previous slide</span>
          </button>
          <button type="button" onClick={() => go(current + 1)} title="Next slide" className="btn-primary !px-3 !py-2">
            <ChevronDown className="w-4 h-4" />
            <span className="sr-only">Next slide</span>
          </button>
        </div>
      </div>
    </>
  )
}
