import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ChevronRight, Clock } from "lucide-react";
import LessonContent, { hasLesson } from "../../components/LessonContent";
import LessonNav from "../../components/LessonNav";
import { stages, lessonPath } from "../../content/path";

/** The path address of a DOL lesson that is on the learning path, if it is. */
export function pathAddress(slug: string): string | undefined {
    for (const stage of stages)
        for (const lesson of stage.lessons)
            if ((lesson.dir ?? "dol") === "dol" && lesson.slug === slug) return lessonPath(stage, lesson);
    return undefined;
}

// Tutorial metadata - matches the actual MDX files
const tutorials = [
    {
        slug: "001-hello-dol",
        title: "Hello DOL",
        description: "Write your first DOL specification and learn core concepts",
        duration: "15 min",
    },
    {
        slug: "002-values-types",
        title: "Values and Types",
        description: "Learn about DOL's type system and typed gen declarations",
        duration: "15 min",
    },
    {
        slug: "003-functions",
        title: "Functions",
        description: "Add behavior with methods and standalone functions",
        duration: "20 min",
    },
    {
        slug: "004-control-flow",
        title: "Control Flow",
        description: "Conditionals, loops, and pattern matching",
        duration: "20 min",
    },
    {
        slug: "005-collections",
        title: "Collections",
        description: "Work with Lists, Maps, and functional operations",
        duration: "20 min",
    },
    {
        slug: "006-traits-constraints",
        title: "Traits and Constraints",
        description: "Define behaviors and declare invariants",
        duration: "25 min",
    },
    {
        slug: "007-error-handling",
        title: "Error Handling",
        description: "Check for errors today, and see the planned Option and Result",
        duration: "15 min",
    },
    {
        slug: "008-modules-imports",
        title: "Modules and Imports",
        description: "Organize DOL specs into reusable modules",
        duration: "15 min",
    },
    {
        slug: "009-verification",
        title: "What DOL Can Prove",
        description: "Props and decide, contracts, rules that run, and what verified means",
        duration: "20 min",
    },
];

export default function DOLTutorial() {
    const { slug } = useParams<{ slug: string }>();

    const currentIndex = tutorials.findIndex((t) => t.slug === slug);
    const tutorial = tutorials[currentIndex];

    if (!tutorial || !slug || !hasLesson(slug)) {
        return <Navigate to="/path" replace />;
    }
    // Lessons on the learning path live there now; old links land on them.
    const moved = pathAddress(slug);
    if (moved) return <Navigate to={moved} replace />;

    return (
        <>
            <Helmet>
                <title>{tutorial.title} | DOL Tutorials | Univrs Learn</title>
                <meta name="description" content={tutorial.description} />
            </Helmet>

            {/* Breadcrumb & Header */}
            <section className="py-8 sm:py-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div
                        className="flex items-center gap-2 text-sm mb-6"
                        style={{ color: "var(--soft-gray)" }}
                    >
                        <Link
                            to="/dol"
                            className="hover:text-univrs-primary-400 transition-colors"
                        >
                            DOL
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link
                            to="/path#speak-dol"
                            className="hover:text-univrs-primary-400 transition-colors"
                        >
                            Speak DOL
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span style={{ color: "var(--text-primary)" }}>
                            {tutorial.title}
                        </span>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <span
                                className="text-sm px-3 py-1 rounded-full"
                                style={{
                                    backgroundColor: "var(--glow-cyan-dim)",
                                    color: "var(--glow-cyan)",
                                }}
                            >
                                Reference lesson
                            </span>
                            <div
                                className="flex items-center gap-1.5 text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                <Clock className="w-4 h-4" />
                                {tutorial.duration}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="pb-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <LessonContent slug={tutorial.slug} />
                    <LessonNav next={{ to: "/path#speak-dol", title: "Back to Speak DOL" }} />

                </div>
            </section>
        </>
    );
}
