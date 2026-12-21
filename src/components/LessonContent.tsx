import { Link } from "react-router-dom";
import { Suspense, lazy, useMemo } from "react";
import { MDXProvider } from "@mdx-js/react";
import Dol from "./Dol";

// MDX components for styling
const mdxComponents = {
    Dol,
    h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h1
            {...props}
            className="text-3xl font-light mb-6"
            style={{ color: "var(--text-primary)" }}
        />
    ),
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h2
            {...props}
            className="text-2xl font-light mt-10 mb-4"
            style={{ color: "var(--text-primary)" }}
        />
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h3
            {...props}
            className="text-xl font-normal mt-8 mb-3"
            style={{ color: "var(--text-primary)" }}
        />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
        <p
            {...props}
            className="mb-4 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
        />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
        <ul {...props} className="list-disc pl-6 mb-4 space-y-2" />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
        <ol {...props} className="list-decimal pl-6 mb-4 space-y-2" />
    ),
    li: (props: React.HTMLAttributes<HTMLLIElement>) => (
        <li {...props} style={{ color: "var(--text-secondary)" }} />
    ),
    code: (props: React.HTMLAttributes<HTMLElement>) => {
        const isBlock = props.className?.includes("language-");
        if (isBlock) {
            return (
                <code
                    {...props}
                    className="block font-mono text-sm"
                    style={{ color: "var(--glow-cyan)" }}
                />
            );
        }
        return (
            <code
                {...props}
                className="px-1.5 py-0.5 rounded font-mono text-sm"
                style={{
                    backgroundColor: "var(--moss)",
                    color: "var(--glow-cyan)",
                }}
            />
        );
    },
    pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
        <pre
            {...props}
            className="p-4 rounded-lg mb-6 overflow-x-auto font-mono text-sm"
            style={{
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-subtle)",
            }}
        />
    ),
    table: (props: React.HTMLAttributes<HTMLTableElement>) => (
        <div className="overflow-x-auto mb-6">
            <table
                {...props}
                className="min-w-full"
                style={{ borderColor: "var(--border-subtle)" }}
            />
        </div>
    ),
    th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
        <th
            {...props}
            className="px-4 py-2 text-left text-sm font-medium"
            style={{
                backgroundColor: "var(--bg-secondary)",
                color: "var(--text-primary)",
                borderBottom: "1px solid var(--border-subtle)",
            }}
        />
    ),
    td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
        <td
            {...props}
            className="px-4 py-2 text-sm"
            style={{
                color: "var(--text-secondary)",
                borderBottom: "1px solid var(--border-subtle)",
            }}
        />
    ),
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
        const { href, className, ...rest } = props;
        // Preserve btn-primary and btn-secondary classes from MDX content
        const isButton =
            className?.includes("btn-primary") ||
            className?.includes("btn-secondary");

        if (href?.startsWith("/")) {
            return (
                <Link
                    to={href}
                    {...rest}
                    className={
                        isButton
                            ? className
                            : "underline transition-opacity hover:opacity-80"
                    }
                    style={isButton ? undefined : { color: "var(--glow-cyan)" }}
                />
            );
        }
        return (
            <a
                href={href}
                {...rest}
                className={
                    isButton
                        ? className
                        : "underline transition-opacity hover:opacity-80"
                }
                style={isButton ? undefined : { color: "var(--glow-cyan)" }}
                target="_blank"
                rel="noopener noreferrer"
            />
        );
    },
    strong: (props: React.HTMLAttributes<HTMLElement>) => (
        <strong {...props} style={{ color: "var(--text-primary)" }} />
    ),
    blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
        <blockquote
            {...props}
            className="pl-4 my-4 italic"
            style={{
                borderLeft: "3px solid var(--glow-cyan)",
                color: "var(--text-secondary)",
            }}
        />
    ),
};

// Lazy load MDX content
const tutorialModules = import.meta.glob(["../content/tutorials/dol/*.mdx", "../content/tutorials/world/*.mdx"]);

function LoadingSpinner() {
    return (
        <div className="flex items-center justify-center py-20">
            <div
                className="w-8 h-8 border-2 rounded-full animate-spin"
                style={{
                    borderColor: "var(--border-subtle)",
                    borderTopColor: "var(--glow-cyan)",
                }}
            />
        </div>
    );
}


/** Whether a lesson file exists: src/content/tutorials/<dir>/<slug>.mdx */
export function hasLesson(slug: string, dir = "dol"): boolean {
    return `../content/tutorials/${dir}/${slug}.mdx` in tutorialModules;
}

/** One lesson, loaded when it is shown. */
export default function LessonContent({ slug, dir = "dol" }: { slug: string; dir?: string }) {
    const Content = useMemo(() => {
        const loader = tutorialModules[`../content/tutorials/${dir}/${slug}.mdx`];
        return loader ? lazy(() => loader() as Promise<{ default: React.ComponentType }>) : null;
    }, [slug, dir]);
    if (!Content) return null;
    return (
        <article
            className="prose prose-invert max-w-none"
            style={
                {
                    "--tw-prose-body": "var(--text-secondary)",
                    "--tw-prose-headings": "var(--text-primary)",
                    "--tw-prose-links": "var(--glow-cyan)",
                    "--tw-prose-code": "var(--glow-cyan)",
                    "--tw-prose-pre-bg": "var(--bg-secondary)",
                } as React.CSSProperties
            }
        >
            <MDXProvider components={mdxComponents}>
                <Suspense fallback={<LoadingSpinner />}>
                    <Content />
                </Suspense>
            </MDXProvider>
        </article>
    );
}
