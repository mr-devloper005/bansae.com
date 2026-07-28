'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, UserPlus, LogIn, X, PlusCircle, ChevronDown } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()
  const navItems = useMemo(
    () => SITE_CONFIG.tasks.filter((task) => task.enabled && task.key !== 'article').map((task) => ({ label: task.label, href: task.route })),
    []
  )

  return (
    <header className="sticky top-0 z-50 bg-[var(--editable-nav-bg)] shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
      <nav className="mx-auto flex h-[68px] w-full max-w-[var(--editable-container)] items-center gap-4 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 mr-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--slot4-accent)] shadow-sm transition group-hover:shadow-md">
            <span className="text-[15px] font-black leading-none text-white">
              {SITE_CONFIG.name.charAt(0).toUpperCase()}
            </span>
          </span>
          <span className="editable-display hidden text-lg font-bold leading-none tracking-[-0.01em] text-[var(--slot4-page-text)] md:block">
            {SITE_CONFIG.name}
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 lg:flex">
          {[{ label: 'Home', href: '/' }, ...navItems.slice(0, 4), { label: 'Contact', href: '/contact' }].map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? 'text-[var(--slot4-accent)]'
                    : 'text-[var(--slot4-page-text)] hover:text-[var(--slot4-accent)]'
                }`}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[var(--slot4-accent)]" />}
              </Link>
            )
          })}
        </div>

        {/* Search */}
        <form action="/search" className="mx-auto hidden min-w-0 max-w-sm flex-1 lg:flex">
          <label className="flex w-full items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-2.5 transition focus-within:border-[var(--slot4-accent)] focus-within:bg-white focus-within:shadow-sm">
            <Search className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
            <input
              name="q"
              type="search"
              placeholder="Search topics, articles, businesses…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]"
            />
          </label>
        </form>

        {/* Auth actions */}
        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          {session ? (
            <>
              <span className="hidden text-sm font-semibold text-[var(--slot4-page-text)] sm:block">
                {session.name || 'Member'}
              </span>
              <Link
                href="/create"
                className="hidden items-center gap-1.5 rounded-full bg-[var(--slot4-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 sm:inline-flex"
              >
                <PlusCircle className="h-4 w-4" /> Create
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden text-sm font-medium text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-page-text)] sm:block"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden items-center gap-1.5 rounded-full border border-[var(--editable-border)] px-4 py-2 text-sm font-medium text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)] sm:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="hidden items-center gap-1.5 rounded-full border-2 border-[var(--slot4-accent)] bg-white px-4 py-[7px] text-sm font-semibold text-[var(--slot4-accent)] transition hover:bg-[var(--slot4-accent-soft)] sm:inline-flex"
              >
                Join Community
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-[var(--editable-border)] p-2 text-[var(--slot4-muted-text)] lg:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-[var(--editable-border)] bg-white px-4 py-4 lg:hidden">
          <form action="/search" className="mb-4 flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-2.5">
            <Search className="h-4 w-4 text-[var(--slot4-muted-text)]" />
            <input name="q" type="search" placeholder="Search…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]" />
          </form>
          <div className="grid gap-0.5">
            {[{ label: 'Home', href: '/' }, ...navItems, { label: 'Contact', href: '/contact' }, ...(session ? [{ label: 'Create', href: '/create' }] : [{ label: 'Login', href: '/login' }, { label: 'Join Community', href: '/signup' }])].map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]'
                      : 'text-[var(--slot4-page-text)] hover:bg-[var(--slot4-panel-bg)]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            {session && (
              <button
                type="button"
                onClick={() => { logout(); setOpen(false) }}
                className="rounded-lg px-4 py-3 text-left text-sm font-medium text-[var(--slot4-muted-text)] hover:bg-[var(--slot4-panel-bg)]"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
