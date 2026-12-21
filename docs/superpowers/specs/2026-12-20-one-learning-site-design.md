# One learning site: design

Status: draft, awaiting Ardeshir's approval. Date: 2026-12-20.

## Why

Lessons are split between learn.univrs.io (the DOL language) and vudo.univrs.io/learn (Spirits and the vudo CLI), with the publishing tutorials on GitHub. Learners should follow one path from the language to the platform: arrive from nexus, play, learn, build a world, and make their own on imagine.

DOL is moving from 0.8.3 to 0.9.0 at the same time. The lessons must stay correct through each release without someone re-reading them all.

**Direction (directive review, 2026-12-20):** DOL is becoming a language for describing a system with rules that are enforced, whose models run as deterministic simulations that can be recorded, replayed on another node and forked to explore variations. See `docs/dol-vudo-network-directive-review-2026-12-20.md` in univrs/dol, univrs/vudo and univrs/network. The path leads there, not to general-purpose programming.

**End goal (Ardeshir):** DOL and VUDO compile and host everything that is designed. This site measures part of that: the number of samples still labelled "not yet" should reach zero.

## Starting point (measured 2026-12-20)

- learn's playground and REPL are a pattern-matching imitation (`src/components/DOLRepl.tsx`). vudo's editor runs the real 0.8.3 compiler.
- Of 103 DOL samples in the 8 live tutorials, 51 compile, 22 are fragments and 30 fail. Some of the 30 use helpers they never define.
- 57 `.mdx` files in this repo are not loaded by any page: 49 under `content/` and the 8 capstone files under `src/content/`.
- This repo has no pull request checks. Its only workflow deploys `main`.
- Publishing to nexus, and running a Spirit there, needs a write account. Self-serve accounts are not in the DOL 0.9.0 plan.

## Goals

1. One path, one menu, one home for every lesson.
2. Every DOL sample on the path is compiled by tests, with the same compiler the reader uses.
3. A DOL release shows which lessons need updating.
4. Old links keep working.
5. Small pull requests, each useful by itself.

## Not goals

- Changing the DOL compiler, the vudo CLI or nexus accounts.
- Reworking the LLVM, Skills or Tools sections. They stay where they are.
- A new look. The current palette, fonts and light/dark modes stay.

**It has failed if** a lesson says something works when it doesn't, or if the two sites each grow their own lessons again.

## Approaches considered

1. **Lessons on learn, tools on vudo. Chosen by Ardeshir, 2026-12-20.** One home for lessons, with little rebuilding. The cost is moving three vudo lessons and five GitHub tutorials.
2. Two sites sharing lesson files. Less moving, but two menus and two journeys remain.
3. One codebase for both sites. The cleanest end state, but a large rebuild while DOL is changing.

## Who owns what

| Place | Owns |
|---|---|
| learn.univrs.io | All lessons, the path, progress, sample labels |
| vudo.univrs.io | Editor, `/play`, demos, the browser compiler build |
| univrs/dol | The language, RFCs and grammar |
| univrs/vudo | The CLI and the demo sources |
| nexus.univrs.io | Live packages and runs |
| imagine.univrs.io | Sign-in, your lasting Spirit, Sprouts |

## The path

Decided 2026-12-20: eight stages.

| Stage | The learner ends with | Built from | Works today |
|---|---|---|---|
| 1. Play | A live world played in the browser, and an idea of what a state hash proves | `/play`, God's Eye, Nexus Polis Commons | Yes |
| 2. Speak DOL | Genes, traits and rules written first, then small programs they ran themselves | Tutorials 1, 2, 6, 3, 4 and 8, in that order | Yes. Rules are checked for form only |
| 3. Build a world | A world built and tested on their machine | Spirit Architecture parts 1-3; GitHub tutorials 1-2 | Yes |
| 4. Publish and run on the mesh | A signed package, run by a node | Spirit Architecture parts 4-5; GitHub tutorials 3-5 | Yes, with a nexus write account |
| 5. Record and replay | A run replayed elsewhere, with state hashes that match their own | God's Eye; the CRDT lesson | Partly: hashes are compared, but there is no run record yet |
| 6. Rules that hold | A world whose rules are checked every tick, with each break recorded | New | Needs roadmap phase 1, rules that run |
| 7. Norms and possible worlds | Must, may and must-not rules for roles, and a run forked to compare variations | New; worked example: a commons with grazing quotas | Planned: directive items 2 and 3 |
| 8. Make it yours | A lasting Spirit on imagine | Spirit Architecture part 6; the Identity track | Yes |

- The public path is complete at the end of stage 3: play your world locally and check its state hash. Stage 4 says at the top that it needs a nexus write account, and offers an existing published world to inspect instead. Stage 5 replays that published run, so it needs no account.
- Tutorials 5 (Collections) and 7 (Error Handling) teach general programming. They become reference lessons next to the path, not stages.
- Stages 6 and 7 start as short lessons that say what is coming and why. Their samples come from the DOL session once the syntax exists, never invented here, and are labelled with their release.
- vudo's Thermodynamic Economics lesson joins the existing Foundations section, not the path.
- Spirit Architecture part 7 (the gap list) becomes a "What DOL can't do yet" page, built from the sample labels and feature list below.
- Lessons live at `/path/<stage>/<lesson>`. One file, `src/content/path.ts`, lists the stages and lessons. The menu, next/previous links and progress all read it.

## DOL samples

Each sample is a whole `.dol` file in `src/content/samples/<lesson>/`. A lesson shows it with `<Dol src="control-flow/max" />`. To show only part of a file, mark that part with `// show` and `// end`. This replaces the 22 fragments.

The first line is a label, which readers see as a badge:

| Label | Meaning | The test fails when |
|---|---|---|
| `// lesson: runs` | Works in the current release | It doesn't compile, its module is invalid, or `main()` traps |
| `// lesson: needs 0.8.5` | Planned for that release | It already works, or that release is in use and it still fails |
| `// lesson: planned` | Not in any release plan | It already works |
| `// lesson: error "text"` | Shows a mistake on purpose | It compiles, or the error doesn't contain the text |

`runs` may add `= 42`; the test then checks what `main()` returns. "Works" means the same thing in every row: it compiles, the module is valid, and `main()` runs if there is one.

A compiler update therefore can't merge until the lessons it affects are updated in the same pull request.

Another test fails if a path lesson contains a raw `dol` code block or names an undefined sample.

## Running DOL on learn

- A script copies vudo's browser compiler, its worker and its host code from a pinned vudo.univrs.io commit, and records checksums. vudo already copies its demos from univrs/vudo this way.
- It is copied, not loaded live from vudo, so the compiler can't change underneath tested lessons.
- `<Dol>` gets Run, Reset and "Open in editor". The playground and the REPL pages switch to the same compiler, and the imitation is deleted.
- The compiler loads on the first Run, not with the page.
- If it fails to load, the sample stays readable and Run explains the problem. A run is stopped after 5 seconds.
- "Open in editor" passes the code to vudo after the `#` in the link, so it never reaches a server. The editor fills in the code and waits for the reader to press Compile. This needs a small change on vudo.
- The DOL version shown on the site comes from the copied compiler, replacing the hand-typed numbers.

## Keeping up with the DOL session

- The DOL session adds a line to `orchestration/BOARD.md` for each merged feature: name, pull request, release, and a small program that now works.
- This session adds it to `src/content/dol-features.json` (name, release, pull request, lessons).
- On each release: copy the new compiler, run the tests, update the flagged lessons, ship.

## Moving and redirecting

- A lesson is live on learn before its old page redirects.
- `vudo.univrs.io/learn` and its three lessons redirect permanently. Existing `/dol/tutorials/*` and `/tutorials/identity/*` links on learn redirect to the new addresses.
- The tutorials in univrs/vudo become short pointers to learn.
- The commands in the moved CLI lessons are re-run before publishing, with the date and vudo version shown. They are not automated in this design.
- The 57 unused files are checked for anything worth keeping, then deleted in one pull request that lists them. Git keeps the history. **Done 2026-12-21**, approved by Ardeshir. Worth rewriting later, against the real compiler: systems, version evolution and docs blocks from the old DOL syntax track (`content/tutorials/dol-syntax/003`, `005` and `006` in git history).
- vudo pull request #23 (a card linking to the Identity track) is no longer needed once `/learn` redirects.
- imagine's "Plant your own seed" link, and a Learn link on nexus, each go in their own pull request under those repos' merge rules.

## Delivery

| Step | Pull requests | Needs |
|---|---|---|
| 1 | Real compiler on learn; the playground uses it | nothing |
| 2 | Sample files, labels and tests for the 8 tutorials; pull request checks | approval of the new workflow |
| 3 | The path, its menu, stages 1 and 2 | 1, 2 |
| 4 | Stage 3, with DOL-only worlds from `vudo new --template dol-world` | vudo work after DOL 0.8.4 |
| 5 | Stages 4, 5 and 8, plus outlines of 6 and 7; redirects; links from nexus and imagine | 3 |
| 6 | Delete the unused files | 3, 5 |
| 7 | Stage 6, Rules that hold | Roadmap phase 1 |
| 8 | Lessons for number types, casts and imports | DOL 0.9.0 for casts between i64, u64, f64 and bool; sized integers and imports not scheduled |
| 9 | Stage 7, Norms and possible worlds | The deontic RFC and the experiment declaration |
| 10 | 0.9.0 lessons: arrays, records, the cube in DOL | DOL 0.9.0 |

If 0.8.4 is late, stage 3 ships with today's `--template world` and says that its behaviour is written in Rust.

## Testing

- Sample tests run in Node with the copied compiler, as vudo's do.
- Browser tests: run a sample, see its result; block the compiler file, see the message; follow the path by keyboard and at phone width.
- Every old address is checked to land on its new one.

## Decisions for Ardeshir

1. Adding a pull request workflow to this repo. CI files are ask-first.
2. Deleting the 57 unused files in step 6, after review.
3. **Decided 2026-12-20:** matching on `Some`/`None` and `Ok`/`Err`, and the `?` operator, ship sooner than 0.9.0 if possible. They go into 0.8.7: 0.8.5 only fixed the API docs, and Ardeshir put executable rules in 0.8.6 after the directive review (`docs/dol-vudo-network-directive-review-2026-12-20.md` in univrs/dol). The Error Handling lesson now starts with what works today. Still open: `Map`, or-patterns and string patterns. **Update 2026-12-21:** there will be no 0.8.6 or 0.8.7. A breaking API change on dol main (#109) makes the next release 0.9.0, and its contents are Ardeshir's call. Learn now says "planned" for matching, `?`, running rules and imports, and labels those samples `planned`. Casts between i64, u64, f64 and bool are on dol main and labelled `needs 0.9.0`.
4. **Decided 2026-12-20:** the eight-stage path above, after the directive review. Lesson 6 now says that rules don't run until DOL 0.8.6.

## Left to the builder

Component structure, the sync script's details, page layout within the current style, and the wording of badges.
