import { Routes, Route, Link, Navigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useEffect, useState } from "react";
import { Check, ChevronRight, ExternalLink, Lock } from "lucide-react";
import { stages, lessonPath, readLessons, markRead, type Stage, type PathLink } from "../../content/path";
import LessonContent from "../../components/LessonContent";
import LessonNav, { type NavTarget } from "../../components/LessonNav";
import { DOL_VERSION } from "../../lib/dol/version";

function StatusBadge({ stage }: { stage: Stage }) {
    const s = stage.status;
    const [text, color] =
        s.kind === "open" ? ["Open", "var(--glow-cyan)"] :
        s.kind === "elsewhere" ? ["On another Univrs site for now", "var(--glow-gold)"] :
        [s.opensWhen, "var(--soft-gray)"];
    return (
        <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full" style={{ color, border: `1px solid ${color}` }}>
            {s.kind === "gate" && <Lock className="w-3 h-3" />}
            {text}
        </span>
    );
}

function LinkItem({ link }: { link: PathLink }) {
    const external = link.href.startsWith("http");
    const label = (
        <span className="inline-flex items-center gap-1.5 underline" style={{ color: "var(--glow-cyan)" }}>
            {link.label} {external && <ExternalLink className="w-3.5 h-3.5" />}
        </span>
    );
    return (
        <li style={{ color: "var(--text-secondary)" }}>
            {external ? <a href={link.href} target="_blank" rel="noopener noreferrer">{label}</a> : <Link to={link.href}>{label}</Link>}
            {" "}{link.what}
        </li>
    );
}

function PathOverview() {
    const [read, setRead] = useState<Set<string>>(new Set());
    useEffect(() => setRead(readLessons()), []);
    return (
        <>
            <Helmet>
                <title>Learning path | Univrs Learn</title>
                <meta name="description" content="One path from playing a DOL world to writing, publishing and replaying your own." />
            </Helmet>
            <section className="py-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl sm:text-4xl font-light mb-4" style={{ color: "var(--text-primary)" }}>Learning path</h1>
                    <p className="mb-10 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        From playing a world to describing your own, with rules that hold and runs anyone can replay.
                        The samples run with DOL {DOL_VERSION} in your browser. Stages open as the platform reaches each step of its roadmap.
                    </p>
                    <ol className="space-y-6">
                        {stages.map((stage, i) => (
                            <li key={stage.slug} id={stage.slug} className="card">
                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                    <span className="text-sm" style={{ color: "var(--soft-gray)" }}>Stage {i + 1}</span>
                                    <StatusBadge stage={stage} />
                                </div>
                                <h2 className="text-2xl font-light mb-2" style={{ color: "var(--text-primary)" }}>{stage.title}</h2>
                                <p className="mb-4" style={{ color: "var(--text-secondary)" }}>You end with: {stage.endsWith}.</p>
                                {stage.note && <p className="mb-4 text-sm" style={{ color: "var(--glow-gold)" }}>{stage.note}</p>}
                                {stage.lessons.length > 0 && (
                                    <ol className="mb-4 space-y-2">
                                        {stage.lessons.map((lesson, n) => {
                                            const done = read.has(`${stage.slug}/${lesson.slug}`);
                                            return (
                                                <li key={lesson.slug}>
                                                    <Link to={lessonPath(stage, lesson)} className="inline-flex items-center gap-2 hover:opacity-80" style={{ color: "var(--text-primary)" }}>
                                                        <span className="w-5 text-right text-sm" style={{ color: "var(--soft-gray)" }}>{n + 1}</span>
                                                        {lesson.title}
                                                        {done && <Check className="w-4 h-4" aria-label="read" style={{ color: "var(--glow-cyan)" }} />}
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                )}
                                {stage.links.length > 0 && <ul className="space-y-2 text-sm">{stage.links.map((l) => <LinkItem key={l.label + l.href} link={l} />)}</ul>}
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </>
    );
}

function PathLessonPage() {
    const { stageSlug, lessonSlug } = useParams();
    const si = stages.findIndex((s) => s.slug === stageSlug);
    const stage = stages[si];
    const li = stage ? stage.lessons.findIndex((l) => l.slug === lessonSlug) : -1;
    const lesson = stage?.lessons[li];
    useEffect(() => { if (stage && lesson) markRead(stage, lesson); }, [stage, lesson]);
    if (!stage || !lesson) return <Navigate to="/path" replace />;

    const target = (n: number): NavTarget | undefined => {
        const l = stage.lessons[n];
        return l ? { to: lessonPath(stage, l), title: l.title } : undefined;
    };
    const after = stages[si + 1];
    const next = target(li + 1) ?? (after ? { to: `/path#${after.slug}`, title: `Stage ${si + 2}: ${after.title}` } : undefined);
    return (
        <>
            <Helmet><title>{`${lesson.title} | ${stage.title} | Univrs Learn`}</title></Helmet>
            <section className="py-8 sm:py-12 pb-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center gap-2 text-sm mb-6" style={{ color: "var(--soft-gray)" }}>
                        <Link to="/path" className="hover:opacity-80">Path</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link to={`/path#${stage.slug}`} className="hover:opacity-80">Stage {si + 1}: {stage.title}</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span style={{ color: "var(--text-primary)" }}>Lesson {li + 1} of {stage.lessons.length}</span>
                    </div>
                    <LessonContent slug={lesson.slug} dir={lesson.dir} />
                    <LessonNav prev={target(li - 1)} next={next} />
                </div>
            </section>
        </>
    );
}

export default function PathIndex() {
    return (
        <Routes>
            <Route index element={<PathOverview />} />
            <Route path=":stageSlug/:lessonSlug" element={<PathLessonPage />} />
        </Routes>
    );
}
