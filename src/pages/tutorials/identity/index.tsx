import { Suspense, lazy, useMemo } from 'react'
import { Routes, Route, Link, Navigate, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { MDXProvider } from '@mdx-js/react'
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Presentation } from 'lucide-react'
import sidebarConfig from '../../../../config/sidebar.json'
import IdentityPresent from './Present'

const track = sidebarConfig.tutorials.items.identity
const lessons = track.items
const base = '/tutorials/identity'

// MDX sources live in content/tutorials/identity (index.mdx + one file per lesson slug)
const modules = import.meta.glob('../../../../content/tutorials/identity/*.mdx')

const mdxComponents = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 {...props} className="text-3xl sm:text-4xl mb-6" />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 {...props} className="text-2xl mt-10 mb-4" />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 {...props} className="text-xl mt-8 mb-3" />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props} className="mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul {...props} className="list-disc pl-6 mb-4 space-y-2" />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol {...props} className="list-decimal pl-6 mb-4 space-y-2" />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li {...props} style={{ color: 'var(--text-secondary)' }} />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) =>
    props.className?.includes('language-') ? (
      <code {...props} className="block font-mono text-sm" style={{ color: 'var(--glow-cyan)' }} />
    ) : (
      <code
        {...props}
        className="px-1.5 py-0.5 rounded font-mono text-sm break-words"
        style={{ backgroundColor: 'var(--moss)', color: 'var(--glow-cyan)' }}
      />
    ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      {...props}
      className="p-4 rounded-lg mb-6 overflow-x-auto font-mono text-sm"
      style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
    />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="overflow-x-auto mb-6">
      <table {...props} className="min-w-full" />
    </div>
  ),
  th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      {...props}
      className="px-3 py-2 text-left text-sm font-semibold align-top"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        color: 'var(--text-primary)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    />
  ),
  td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      {...props}
      className="px-3 py-2 text-sm align-top"
      style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}
    />
  ),
  a: ({ href = '', ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    href.startsWith('/') ? (
      <Link to={href} {...rest} className="underline hover:opacity-80" />
    ) : (
      <a href={href} {...rest} className="underline hover:opacity-80" target="_blank" rel="noopener noreferrer" />
    ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong {...props} style={{ color: 'var(--text-primary)' }} />
  ),
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div
        className="w-8 h-8 border-2 rounded-full animate-spin"
        style={{ borderColor: 'var(--border-subtle)', borderTopColor: 'var(--glow-cyan)' }}
      />
    </div>
  )
}

function IdentityPage({ slug }: { slug: string }) {
  const loader = modules[`../../../../content/tutorials/identity/${slug}.mdx`]
  const Content = useMemo(
    () => (loader ? lazy(() => loader() as Promise<{ default: React.ComponentType }>) : null),
    [loader],
  )
  const index = lessons.findIndex((l) => l.slug === slug)
  const lesson = index >= 0 ? lessons[index] : null
  if (!Content || (slug !== 'index' && !lesson)) return <Navigate to={base} replace />

  const prev = index > 0 ? lessons[index - 1] : null
  const next = slug === 'index' ? lessons[0] : index < lessons.length - 1 ? lessons[index + 1] : null

  return (
    <>
      <Helmet>
        <title>{lesson ? `${lesson.title} | Identity` : 'Identity'} | Univrs Learn</title>
        <meta name="description" content={lesson ? lesson.description : track.description} />
      </Helmet>
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav className="flex flex-wrap items-center gap-2 text-sm mb-6" style={{ color: 'var(--soft-gray)' }}>
          <Link to={base}>{track.label}</Link>
          {lesson && (
            <>
              <ChevronRight className="w-4 h-4" />
              <span style={{ color: 'var(--text-primary)' }}>{lesson.title}</span>
            </>
          )}
          <span className="flex-1" />
          {lesson && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {lesson.duration} · Lesson {index + 1} of {lessons.length}
            </span>
          )}
          <Link to={`${base}/present`} className="flex items-center gap-1.5">
            <Presentation className="w-4 h-4" />
            Present
          </Link>
        </nav>

        <MDXProvider components={mdxComponents}>
          <Suspense fallback={<Spinner />}>
            <Content />
          </Suspense>
        </MDXProvider>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prev ? (
            <Link to={`${base}/${prev.slug}`} className="card flex items-center gap-3">
              <ArrowLeft className="w-5 h-5 flex-shrink-0" />
              <span>
                <span className="block text-xs" style={{ color: 'var(--soft-gray)' }}>Previous</span>
                {prev.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}
          {next && (
            <Link to={`${base}/${next.slug}`} className="card flex items-center justify-end gap-3 text-right">
              <span>
                <span className="block text-xs" style={{ color: 'var(--soft-gray)' }}>
                  {slug === 'index' ? 'Start' : 'Next'}
                </span>
                {next.title}
              </span>
              <ArrowRight className="w-5 h-5 flex-shrink-0" />
            </Link>
          )}
        </div>
      </article>
    </>
  )
}

function LessonRoute() {
  const { slug = '' } = useParams<{ slug: string }>()
  return <IdentityPage key={slug} slug={slug} />
}

/** Identity tutorial track (RFC 0005): /tutorials/identity, /:slug and /present. */
export default function IdentityTrack() {
  return (
    <Routes>
      <Route index element={<IdentityPage slug="index" />} />
      <Route path="present" element={<IdentityPresent />} />
      <Route path=":slug" element={<LessonRoute />} />
    </Routes>
  )
}
