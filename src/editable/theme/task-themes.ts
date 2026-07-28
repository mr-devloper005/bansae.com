import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Yelp-style task surfaces.

  Every task (archive + detail) now shares one cohesive premium identity:
  clean white surfaces, the signature Yelp red accent, hairline gray borders
  and a single crisp sans-serif — exactly like Yelp. Per-task copy (kicker /
  note) still varies so each section keeps a little voice, but the visual
  language is unified. Tokens are delivered via CSS variables (`--tk-*`).
*/

export type TaskTheme = {
  /** short flavour word shown as an eyebrow kicker */
  kicker: string
  /** one-line mood note for the page intro */
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const SITE_FONT = "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
const BODY_FONT = "'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

// Unified community-green palette — every task inherits this; only kicker/note differ.
const base = {
  dark: false,
  fontDisplay: SITE_FONT,
  fontBody: BODY_FONT,
  bg: '#ffffff',
  surface: '#ffffff',
  raised: '#f7f9f8',
  text: '#1a1a1a',
  muted: '#666666',
  line: '#e0e6e3',
  accent: '#2d7a4e',
  accentSoft: '#e8f5ee',
  onAccent: '#ffffff',
  glow: 'rgba(45,122,78,0.06)',
  radius: '0.75rem',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Knowledge Hub', note: 'Expert guides, how-to articles, news and community insights.' },
  listing: { ...base, kicker: 'Business Directory', note: 'Find, compare and connect with trusted local businesses.' },
  classified: { ...base, kicker: 'Classifieds', note: 'Deals, offers and time-sensitive listings.' },
  image: { ...base, kicker: 'Visual Gallery', note: 'A visual feed of standout images and community photography.' },
  sbm: { ...base, kicker: 'Saved Resources', note: 'Curated bookmarks and community-shared resources.' },
  pdf: { ...base, kicker: 'Document Library', note: 'Downloadable guides, reports and references.' },
  profile: { ...base, kicker: 'Community Members', note: 'Discover writers, businesses and experts.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

/** All `--tk-*` tokens + font overrides for a task surface, ready for `style`. */
export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    // Re-point the shared article-body accent vars so post HTML (headings,
    // links) inherits this task's accent instead of the global site accent.
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
