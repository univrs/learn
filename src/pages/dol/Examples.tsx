import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Code2, ChevronRight, FileCode, Network, Sprout, Dna, ArrowRight } from 'lucide-react'
import { DOL_VERSION } from '../../lib/dol/version'
import Dol from '../../components/Dol'

const modules = [
  {
    file: 'types.dol',
    description: 'Foundation types: Vec3, Gradient, Nutrient, Energy, GeoTime',
    icon: FileCode,
    color: 'var(--glow-cyan)',
  },
  {
    file: 'hyphal.dol',
    description: 'Fungal growth modeling: tips, segments, branching, fusion',
    icon: Sprout,
    color: 'var(--glow-gold)',
  },
  {
    file: 'transport.dol',
    description: 'Source-sink resource flow dynamics in networks',
    icon: Network,
    color: 'var(--spore-purple)',
  },
  {
    file: 'ecosystem.dol',
    description: 'Lotka-Volterra population dynamics and trophic levels',
    icon: Sprout,
    color: 'var(--glow-cyan)',
  },
  {
    file: 'evolution.dol',
    description: 'Speciation via evo, genetic traits, lineage tracking',
    icon: Dna,
    color: 'var(--glow-gold)',
  },
  {
    file: 'mycelium.dol',
    description: 'Complete mycelium network simulation',
    icon: Network,
    color: 'var(--spore-purple)',
  },
]

export default function DOLExamples() {
  return (
    <>
      <Helmet>
        <title>DOL Examples | Univrs Learn</title>
        <meta name="description" content="Real-world DOL examples showcasing biological systems modeling with the biology module." />
      </Helmet>

      {/* Hero */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm mb-6" style={{ color: 'var(--soft-gray)' }}>
            <Link to="/dol" className="hover:text-univrs-primary-400 transition-colors">DOL</Link>
            <ChevronRight className="w-4 h-4" />
            <span style={{ color: 'var(--text-primary)' }}>Examples</span>
          </div>
          <div className="flex items-center gap-3 mb-6">
            <Code2 className="w-10 h-10" style={{ color: 'var(--glow-cyan)' }} />
            <h1 className="text-3xl sm:text-4xl font-light" style={{ color: 'var(--text-primary)' }}>
              DOL Examples
            </h1>
          </div>
          <p className="text-xl max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Examples showcasing DOL {DOL_VERSION} capabilities through a biological systems module.
          </p>
        </div>
      </section>

      {/* Biology Module Overview */}
      <section className="py-12" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Biology Module
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            A complete DOL {DOL_VERSION} showcase modeling biological systems from molecular to ecosystem scales.
            Located in the DOL repository at <code className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--glow-cyan)' }}>examples/stdlib/biology/</code>
          </p>
          <p className="mb-6 text-sm" style={{ color: 'var(--soft-gray)' }}>
            Status note (DOL 0.8.5): in the repository, only <code>types.dol</code> and <code>mod.dol</code> in <code>examples/stdlib/biology</code> parse as whole files;
            the others fail partway through. The snippets on this page have been adapted so that each one compiles, and most of them run: press Run.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((module) => (
              <div key={module.file} className="card">
                <div className="flex items-start gap-3">
                  <module.icon className="w-6 h-6 flex-shrink-0" style={{ color: module.color }} />
                  <div>
                    <code className="text-xs font-mono" style={{ color: module.color }}>
                      {module.file}
                    </code>
                    <p className="text-xs mt-1" style={{ color: 'var(--soft-gray)' }}>
                      {module.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Pattern: Typed Fields */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Pattern: Typed Fields with Defaults
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            DOL genes have strongly-typed fields; behavior goes in functions you can run.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>types.dol</span>
            </div>
            <Dol src="pages/examples/vec3" />
          </div>
        </div>
      </section>

      {/* Key Pattern: Scientific Constraints */}
      <section className="py-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Pattern: Scientific Constraints
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            Model real-world phenomena like ecological stoichiometry (Redfield ratio) as a DOL function that checks them.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>types.dol</span>
            </div>
            <Dol src="pages/examples/nutrient" />
          </div>
        </div>
      </section>

      {/* Key Pattern: Traits */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Pattern: Traits for Biological Behavior
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            Traits define behavioral contracts as typed function signatures; principles like mass conservation are stated in their docs.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>hyphal.dol</span>
            </div>
            <Dol src="pages/examples/hyphal" />
          </div>
        </div>
      </section>

      {/* Key Pattern: Ecosystem Dynamics */}
      <section className="py-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Pattern: Population Dynamics (Lotka-Volterra)
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            Model predator-prey dynamics with trophic levels and energy transfer efficiency.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>ecosystem.dol</span>
            </div>
            <Dol src="pages/examples/ecology" />
          </div>
        </div>
      </section>

      {/* Key Pattern: Evolution */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Pattern: Speciation with <code className="text-sm px-2 py-1 rounded" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--glow-gold)' }}>evo</code>
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            Model evolutionary transitions with versioned evo declarations (new version &gt; previous version) and a stated reason.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>evolution.dol</span>
            </div>
            <Dol src="pages/examples/eukaryote" />
          </div>
        </div>
      </section>

      {/* Complete System Example */}
      <section className="py-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Complete System: Mycelium Network
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            A full simulation combining spatial growth, resource transport, and network dynamics.
          </p>
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs font-mono" style={{ color: 'var(--soft-gray)' }}>mycelium.dol</span>
            </div>
            <Dol src="pages/examples/network" />
          </div>
        </div>
      </section>

      {/* Running Examples */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Running the Examples
          </h2>
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-normal mb-3" style={{ color: 'var(--glow-cyan)' }}>
                Clone and Explore
              </h3>
              <div className="rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <pre className="p-4 text-sm font-mono overflow-x-auto" style={{ color: 'var(--text-secondary)' }}>
{`# Clone the DOL repository
git clone https://github.com/univrs/dol
cd dol

# Explore the biology examples
cd examples/stdlib/biology/
ls -la`}
                </pre>
              </div>
            </div>

            <div className="card">
              <h3 className="font-normal mb-3" style={{ color: 'var(--glow-gold)' }}>
                Validate with dol-check
              </h3>
              <div className="rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <pre className="p-4 text-sm font-mono overflow-x-auto" style={{ color: 'var(--text-secondary)' }}>
{`# Check all biology examples
dol-check examples/stdlib/biology/

# Check specific file
dol-check examples/stdlib/biology/mycelium.dol`}
                </pre>
              </div>
            </div>

            <div className="card">
              <h3 className="font-normal mb-3" style={{ color: 'var(--spore-purple)' }}>
                Run Tests
              </h3>
              <div className="rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <pre className="p-4 text-sm font-mono overflow-x-auto" style={{ color: 'var(--text-secondary)' }}>
{`# Run biology module tests
cargo test --test biology_tests

# Run specific test
cargo test --test biology_tests test_parse_mycelium_network`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Applications */}
      <section className="py-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-6" style={{ color: 'var(--text-primary)' }}>
            Applications Beyond Biology
          </h2>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
            These biological patterns apply to many domains. The ontologies are universal.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-normal mb-2" style={{ color: 'var(--glow-cyan)' }}>
                Network Growth
              </h3>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                Hyphal growth models apply to:
              </p>
              <ul className="text-sm space-y-1" style={{ color: 'var(--soft-gray)' }}>
                <li>• Neural network formation</li>
                <li>• Vascular system development</li>
                <li>• Social network expansion</li>
                <li>• Supply chain optimization</li>
              </ul>
            </div>

            <div className="card">
              <h3 className="font-normal mb-2" style={{ color: 'var(--glow-gold)' }}>
                Resource Flow
              </h3>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                Transport models apply to:
              </p>
              <ul className="text-sm space-y-1" style={{ color: 'var(--soft-gray)' }}>
                <li>• Data packet routing</li>
                <li>• Economic supply chains</li>
                <li>• Energy grid balancing</li>
                <li>• Water distribution networks</li>
              </ul>
            </div>

            <div className="card">
              <h3 className="font-normal mb-2" style={{ color: 'var(--spore-purple)' }}>
                Population Dynamics
              </h3>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                Ecosystem models apply to:
              </p>
              <ul className="text-sm space-y-1" style={{ color: 'var(--soft-gray)' }}>
                <li>• Multi-agent simulations</li>
                <li>• Economic market dynamics</li>
                <li>• Epidemic modeling</li>
                <li>• Competitive strategy games</li>
              </ul>
            </div>

            <div className="card">
              <h3 className="font-normal mb-2" style={{ color: 'var(--glow-cyan)' }}>
                Evolution and Migration
              </h3>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                Speciation patterns apply to:
              </p>
              <ul className="text-sm space-y-1" style={{ color: 'var(--soft-gray)' }}>
                <li>• API version migrations</li>
                <li>• Database schema evolution</li>
                <li>• Software architecture transitions</li>
                <li>• Protocol upgrades</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Next Steps */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-light mb-8" style={{ color: 'var(--text-primary)' }}>
            Next Steps
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Link to="/dol/learn" className="card group">
              <h3 className="font-normal mb-2 group-hover:text-univrs-primary-400 transition-colors flex items-center gap-2" style={{ color: 'var(--glow-cyan)' }}>
                Learn DOL
                <ArrowRight className="w-4 h-4" />
              </h3>
              <p className="text-sm" style={{ color: 'var(--soft-gray)' }}>
                Start with tutorials to learn DOL syntax and concepts
              </p>
            </Link>

            <Link to="/dol/stdlib" className="card group">
              <h3 className="font-normal mb-2 group-hover:text-univrs-primary-400 transition-colors flex items-center gap-2" style={{ color: 'var(--glow-gold)' }}>
                Standard Library
                <ArrowRight className="w-4 h-4" />
              </h3>
              <p className="text-sm" style={{ color: 'var(--soft-gray)' }}>
                Explore the philosophical foundations and primitives
              </p>
            </Link>

            <a href="https://github.com/univrs/dol" target="_blank" rel="noopener noreferrer" className="card group">
              <h3 className="font-normal mb-2 group-hover:text-univrs-primary-400 transition-colors flex items-center gap-2" style={{ color: 'var(--spore-purple)' }}>
                View on GitHub
                <ArrowRight className="w-4 h-4" />
              </h3>
              <p className="text-sm" style={{ color: 'var(--soft-gray)' }}>
                Browse the source code and contribute
              </p>
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
