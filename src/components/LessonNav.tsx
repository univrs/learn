import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface NavTarget {
    to: string;
    title: string;
}

/** Previous and next links under a lesson, taken from the list the reader is following. */
export default function LessonNav({ prev, next }: { prev?: NavTarget; next?: NavTarget }) {
    return (
        <nav aria-label="Lessons" className="mt-12 pt-6 flex flex-wrap justify-between gap-4" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            {prev ? (
                <Link to={prev.to} rel="prev" className="btn-secondary inline-flex items-center gap-2">
                    <ChevronLeft className="w-4 h-4" /> {prev.title}
                </Link>
            ) : <span />}
            {next && (
                <Link to={next.to} rel="next" className="btn-primary inline-flex items-center gap-2 ml-auto">
                    {next.title} <ChevronRight className="w-4 h-4" />
                </Link>
            )}
        </nav>
    );
}
