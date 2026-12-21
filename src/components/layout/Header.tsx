import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Github, ExternalLink } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const navigation = [
  { name: 'Learn', href: '/path' },
  { name: 'DOL', href: '/dol' },
  { name: 'LLVM', href: '/llvm' },
  { name: 'Skills', href: '/skills' },
  { name: 'Roadmap', href: '/roadmap' },
  { name: 'About', href: '/about.html' },
]

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        backgroundColor: 'var(--nx-ground)',
        borderBottom: '1px solid var(--nx-rule)',
      }}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex h-[70px] items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/sunlion-navy.webp"
              alt="Univrs"
              className="w-8 h-8"
            />
            <span
              className="text-xl font-normal font-display"
              style={{ color: 'var(--nx-ink)' }}
            >
              Univrs
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-10">
            {navigation.map((item) => {
              const isActive = location.pathname.startsWith(item.href)
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  reloadDocument={item.href.endsWith('.html')}
                  className="relative text-sm font-medium transition-colors"
                  style={{
                    color: isActive
                      ? 'var(--nx-ink)'
                      : 'var(--nx-slate)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--nx-ink)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--nx-slate)'
                    }
                  }}
                >
                  {item.name}
                  {isActive && (
                    <span
                      className="absolute -bottom-1 left-0 right-0 h-0.5"
                      style={{ backgroundColor: 'var(--nx-champagne)' }}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-4">
            <a
              href="https://univrs.io"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1 text-sm transition-colors"
              style={{ color: 'var(--nx-slate)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--nx-ink)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--nx-slate)'}
            >
              univrs.io
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href="https://github.com/univrs"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg transition-colors"
              style={{ color: 'var(--nx-slate)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--nx-ink)'
                e.currentTarget.style.backgroundColor = 'var(--nx-ground)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--nx-slate)'
                e.currentTarget.style.backgroundColor = 'transparent'
              }}
            >
              <Github className="w-5 h-5" />
            </a>

            <ThemeToggle />

            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-2 rounded-lg transition-colors"
              style={{ color: 'var(--nx-slate)' }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div
            className="md:hidden py-4"
            style={{ borderTop: '1px solid var(--nx-rule)' }}
          >
            <div className="flex flex-col gap-2">
              {navigation.map((item) => {
                const isActive = location.pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    reloadDocument={item.href.endsWith('.html')}
                    className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
                    style={{
                      color: isActive
                        ? 'var(--nx-accent)'
                        : 'var(--nx-slate)',
                      backgroundColor: isActive
                        ? 'var(--nx-hover)'
                        : 'transparent',
                    }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
