import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Terminal, ChevronRight, Lightbulb, Zap, Code2 } from "lucide-react";
import DOLRepl from "../../components/DOLRepl";
import { cells } from "../../content/samples/cells";
import { DOL_VERSION } from "../../lib/dol/version";

export default function DOLPlayground() {
    return (
        <>
            <Helmet>
                <title>DOL Playground | Univrs Learn</title>
                <meta
                    name="description"
                    content="Interactive DOL playground. Write, run, and experiment with Design Ontology Language specifications in your browser."
                />
            </Helmet>

            {/* Hero */}
            <section className="py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                        <span style={{ color: "var(--text-primary)" }}>
                            Playground
                        </span>
                    </div>
                    <div className="flex items-center gap-3 mb-6">
                        <Terminal
                            className="w-10 h-10"
                            style={{ color: "var(--glow-cyan)" }}
                        />
                        <h1
                            className="text-3xl sm:text-4xl font-light"
                            style={{ color: "var(--text-primary)" }}
                        >
                            DOL Playground
                        </h1>
                    </div>
                    <p
                        className="text-xl max-w-2xl mb-4"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Write and execute DOL specifications in your browser.
                        Experiment with the language before installing anything.
                    </p>
                    <div
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
                        style={{
                            backgroundColor: "var(--glow-cyan-dim)",
                            color: "var(--glow-cyan)",
                        }}
                    >
                        <Zap className="w-4 h-4" />
                        <span>DOL {DOL_VERSION} compiler, running in your browser</span>
                    </div>
                </div>
            </section>

            {/* Main Playground */}
            <section className="pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <DOLRepl
                        title="Interactive Playground"
                        description="Write DOL code below and click Run or press Cmd+Enter to execute."
                        cell={cells.hello}
                        height="350px"
                        showHistory={true}
                    />
                </div>
            </section>

            {/* Example Gallery */}
            <section
                className="py-12"
                style={{ backgroundColor: "var(--bg-secondary)" }}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-8">
                        <Lightbulb
                            className="w-6 h-6"
                            style={{ color: "var(--glow-gold)" }}
                        />
                        <h2
                            className="text-2xl font-light"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Example Gallery
                        </h2>
                    </div>
                    <p
                        className="text-lg mb-8 max-w-2xl"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Explore these examples to learn DOL concepts. Each example
                        is interactive - try modifying the code and running it!
                    </p>

                    <div className="grid gap-8">
                        {/* Hello World Example */}
                        <div>
                            <DOLRepl
                                title="Hello DOL"
                                description="A gen, and a main() that returns text"
                                cell={cells.hello}
                                expectedOutput="Hello from DOL!"
                                height="320px"
                            />
                        </div>

                        {/* Gene Example */}
                        <div>
                            <DOLRepl
                                title="Defining Genes"
                                description="Create a typed gen, then read one of its fields"
                                cell={cells.user}
                                height="300px"
                            />
                        </div>

                        {/* Invariant Example */}
                        <div>
                            <DOLRepl
                                title="Invariants"
                                description="Write an invariant as a function that returns bool, then call it"
                                cell={cells.invariant}
                                height="320px"
                            />
                        </div>

                        {/* Functions Example */}
                        <div>
                            <DOLRepl
                                title="Functions"
                                description="Add behavior with functions"
                                cell={cells.counter}
                                height="340px"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Read-Only Example */}
            <section className="py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-8">
                        <Code2
                            className="w-6 h-6"
                            style={{ color: "var(--spore-purple)" }}
                        />
                        <h2
                            className="text-2xl font-light"
                            style={{ color: "var(--text-primary)" }}
                        >
                            View-Only Example
                        </h2>
                    </div>
                    <p
                        className="text-lg mb-8 max-w-2xl"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Some examples are read-only for documentation purposes.
                        This is useful when you want to show reference code without
                        allowing modifications.
                    </p>

                    <DOLRepl
                        title="Reference: Complete System Pattern"
                        description="A complete system specification following DOL best practices (read-only)"
                        readOnly={true}
                        cell={cells.orderSystem}
                        height="500px"
                        showHistory={false}
                    />
                </div>
            </section>

            {/* Quick Tips */}
            <section
                className="py-12"
                style={{ backgroundColor: "var(--bg-secondary)" }}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h2
                        className="text-2xl font-light mb-8"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Playground Tips
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                Cmd + Enter
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Run your code quickly without clicking the button
                            </p>
                        </div>
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                fun main()
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Return a value from main() to see it, or type a bare expression like 6 * 7
                            </p>
                        </div>
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                History Panel
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Click the history icon to restore previous code
                            </p>
                        </div>
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                gen name { }
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Define genes with properties using has keyword
                            </p>
                        </div>
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                Copy Button
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Copy code to clipboard to use in your project
                            </p>
                        </div>
                        <div className="card">
                            <div
                                className="text-lg font-mono mb-2"
                                style={{ color: "var(--glow-cyan)" }}
                            >
                                Reset Button
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Restore the original example code
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Next Steps CTA */}
            <section className="py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h2
                        className="text-2xl font-light mb-4"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Ready to go deeper?
                    </h2>
                    <p
                        className="text-lg mb-8 max-w-xl mx-auto"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Learn the complete DOL syntax, explore the standard library,
                        or check out real-world examples.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link to="/dol/language" className="btn-primary">
                            Language Reference
                        </Link>
                        <Link to="/dol/examples" className="btn-secondary">
                            View Examples
                        </Link>
                        <Link to="/dol/quickstart" className="btn-secondary">
                            Quick Start Guide
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}
