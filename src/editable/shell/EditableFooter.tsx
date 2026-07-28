'use client'

import Link from 'next/link'
import { Globe } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

export function EditableFooter() {
  const taskLinks = SITE_CONFIG.tasks.filter((task) => task.enabled && task.key !== 'article')
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="border-t border-[var(--editable-border)] bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      <div className="mx-auto grid max-w-[var(--editable-container)] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr] lg:px-8">

        {/* Brand column */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--slot4-accent)] shadow-sm">
              <span className="text-[15px] font-black leading-none text-white">
                {SITE_CONFIG.name.charAt(0).toUpperCase()}
              </span>
            </span>
            <span className="editable-display text-xl font-bold tracking-[-0.01em] text-[var(--slot4-page-text)]">
              {SITE_CONFIG.name}
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-[var(--slot4-muted-text)]">
            {globalContent.footer?.description}
          </p>
          <div className="mt-5 flex items-center gap-4 text-xs text-[var(--slot4-muted-text)]">
            <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--slot4-accent)]" /> {SITE_CONFIG.domain}</span>
          </div>
        </div>

        {/* Explore column */}
        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-[var(--slot4-page-text)]">Explore</h3>
          <div className="grid gap-2.5">
            {taskLinks.map((task) => (
              <Link
                key={task.key}
                href={task.route}
                className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]"
              >
                {task.label}
              </Link>
            ))}
            <Link href="/search" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">
              Search
            </Link>
          </div>
        </div>

        {/* Company column */}
        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-[var(--slot4-page-text)]">Company</h3>
          <div className="grid gap-2.5">
            <Link href="/about" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">About Us</Link>
            <Link href="/contact" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">Contact</Link>
            {!session && (
              <>
                <Link href="/login" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">Login</Link>
                <Link href="/signup" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">Join Community</Link>
              </>
            )}
            {session && (
              <>
                <Link href="/create" className="text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">Create Post</Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-left text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[var(--editable-border)] px-4 py-4 text-center">
        <p className="text-xs text-[var(--slot4-muted-text)]">
          © {year} {SITE_CONFIG.name}. All rights reserved. · Built for knowledge sharing and business discovery.
        </p>
      </div>
    </footer>
  )
}
