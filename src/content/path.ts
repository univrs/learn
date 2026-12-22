// The learning path: one list that the path page, the menu, lesson navigation
// and progress all read. Order follows the design (docs/superpowers/specs/
// 2026-12-20-one-learning-site-design.md) and the DOL platform maturity roadmap:
// a stage whose features aren't built yet names the roadmap gate that opens it.

export interface PathLesson {
    /** A lesson in src/content/tutorials/<dir>/<slug>.mdx */
    slug: string;
    /** Folder under src/content/tutorials; "dol" when left out */
    dir?: "dol" | "world";
    title: string;
}

export interface PathLink {
    label: string;
    href: string;
    /** What to do or notice there */
    what: string;
}

export type StageStatus =
    | { kind: "open" }
    /** Material exists on another Univrs site and moves here later */
    | { kind: "elsewhere" }
    /** Waits for a roadmap phase */
    | { kind: "gate"; opensWhen: string };

export interface Stage {
    slug: string;
    title: string;
    /** What the learner ends the stage with */
    endsWith: string;
    status: StageStatus;
    lessons: PathLesson[];
    links: PathLink[];
    note?: string;
}

export const stages: Stage[] = [
    {
        slug: "play",
        title: "Play",
        endsWith: "A live world played in the browser, and an idea of what a state hash proves",
        status: { kind: "open" },
        lessons: [],
        links: [
            { label: "Play a world", href: "https://vudo.univrs.io/play", what: "Run a DOL world Spirit in your browser, in the VUDO VM." },
            { label: "God's Eye", href: "https://vudo.univrs.io/demos/godseye/", what: "Watch hosts run the same world and compare state hashes. Matching hashes mean they reached the same state." },
            { label: "Nexus Polis Commons", href: "https://npc.univrs.io/", what: "A shared world whose rules decide what each agent may do." },
        ],
    },
    {
        slug: "speak-dol",
        title: "Speak DOL",
        endsWith: "Genes, traits and rules written first, then small programs run in the browser",
        status: { kind: "open" },
        lessons: [
            { slug: "001-hello-dol", title: "Hello DOL" },
            { slug: "002-values-types", title: "Values and Types" },
            { slug: "006-traits-constraints", title: "Traits and Constraints" },
            { slug: "003-functions", title: "Functions" },
            { slug: "004-control-flow", title: "Control Flow" },
            { slug: "008-modules-imports", title: "Modules and Imports" },
        ],
        links: [
            { label: "Collections", href: "/dol/tutorials/005-collections", what: "Reference: lists, and the planned Map and list methods." },
            { label: "Error Handling", href: "/dol/tutorials/007-error-handling", what: "Reference: checking first today, and the planned Option and Result." },
            { label: "What DOL Can Prove", href: "/dol/tutorials/009-verification", what: "Reference: prop and decide, contracts, rules that run, and what verified means." },
        ],
    },
    {
        slug: "build-a-world",
        title: "Build a world",
        endsWith: "A world written in DOL, built, tested and played on your machine",
        status: { kind: "open" },
        lessons: [
            { slug: "01-first-world", dir: "world", title: "Your First World" },
            { slug: "02-change-and-test", dir: "world", title: "Change It and Test It" },
            { slug: "03-play-in-browser", dir: "world", title: "Play It in Your Browser" },
        ],
        links: [
            { label: "Spirit Architecture", href: "https://vudo.univrs.io/learn/spirit-architecture", what: "How a Spirit is put together, on vudo." },
        ],
    },
    {
        slug: "publish",
        title: "Publish and run on the mesh",
        endsWith: "A signed package, checked by anyone, run by a node on nexus.univrs.io",
        status: { kind: "open" },
        note: "Lessons 1 and 2 need no account. Publishing and running on a node need a nexus write account.",
        lessons: [
            { slug: "04-sign-and-check", dir: "world", title: "Sign and Check" },
            { slug: "05-fetch-from-the-mesh", dir: "world", title: "Fetch a World from the Mesh" },
            { slug: "06-publish-and-run", dir: "world", title: "Publish and Run on the Mesh" },
        ],
        links: [
            { label: "God's Eye", href: "https://vudo.univrs.io/demos/godseye/", what: "Worlds run on nexus nodes, with the state hashes each reached." },
        ],
    },
    {
        slug: "record-and-replay",
        title: "Record and replay",
        endsWith: "A run replayed on another node, with state hashes that match your own",
        status: { kind: "gate", opensWhen: "Roadmap phase 3: experiments and run records" },
        lessons: [],
        links: [
            { label: "God's Eye", href: "https://vudo.univrs.io/demos/godseye/", what: "Today: hosts compare state hashes. Run records that anyone can replay come in phase 3." },
        ],
    },
    {
        slug: "rules-that-hold",
        title: "Rules that hold",
        endsWith: "A world whose rules are checked every tick, with each break recorded",
        status: { kind: "gate", opensWhen: "Roadmap phase 1: rules that run" },
        lessons: [],
        links: [
            { label: "What DOL Can Prove", href: "/dol/tutorials/009-verification", what: "Today: how rules will run and how laws will be proved, with each feature's status." },
        ],
    },
    {
        slug: "norms-and-possible-worlds",
        title: "Norms and possible worlds",
        endsWith: "Must, may and must-not rules for roles, and a run forked to compare variations",
        status: { kind: "gate", opensWhen: "Roadmap phases 2 and 4: norms, then possible worlds" },
        lessons: [],
        links: [],
    },
    {
        slug: "make-it-yours",
        title: "Make it yours",
        endsWith: "A Spirit grown on your machine, the same as in the browser, and one of your own on imagine.univrs.io",
        status: { kind: "open" },
        lessons: [
            { slug: "07-grow-a-spirit", dir: "world", title: "Grow a Spirit Yourself" },
        ],
        links: [
            { label: "imagine.univrs.io", href: "https://imagine.univrs.io/", what: "Summon your own Spirit." },
            { label: "Identity track", href: "/tutorials/identity", what: "Keys and identity for the Spirits you publish." },
        ],
    },
];

export const lessonPath = (stage: Stage, lesson: PathLesson) => `/path/${stage.slug}/${lesson.slug}`;

const READ_KEY = "learn-path-read";

/** Lessons this browser has opened, as "stage/lesson". */
export function readLessons(): Set<string> {
    try {
        return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? "[]"));
    } catch {
        return new Set();
    }
}

export function markRead(stage: Stage, lesson: PathLesson) {
    const read = readLessons();
    read.add(`${stage.slug}/${lesson.slug}`);
    try {
        localStorage.setItem(READ_KEY, JSON.stringify([...read]));
    } catch {
        // Private mode: progress just isn't kept.
    }
}
