'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Bookmark, Building2, CheckCircle2, FileText, ImageIcon, Lock, PlusCircle, Send, Sparkles } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Building2,
  classified: PlusCircle,
  image: ImageIcon,
  profile: Sparkles,
  pdf: FileText,
  sbm: Bookmark,
}

const fieldClass =
  'w-full rounded-xl border border-[var(--editable-border)] bg-white px-4 py-3 text-sm text-[var(--slot4-page-text)] outline-none transition placeholder:text-[var(--slot4-muted-text)] focus:border-[var(--slot4-accent)] focus:shadow-[0_0_0_3px_var(--slot4-accent-soft)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTask = enabledTasks.find((item) => item.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="flex min-h-screen items-center justify-center bg-[var(--slot4-panel-bg)] px-4 py-16">
          <div className="w-full max-w-md rounded-2xl border border-[var(--editable-border)] bg-white p-8 text-center shadow-[0_4px_32px_rgba(0,0,0,0.08)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)]">
              <Lock className="h-7 w-7 text-[var(--slot4-accent)]" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              {pagesContent.create.locked.badge}
            </p>
            <h1 className="editable-display mt-2 text-2xl font-extrabold tracking-[-0.02em] text-[var(--slot4-page-text)]">
              {pagesContent.create.locked.title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{pagesContent.create.locked.description}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Log in <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]"
              >
                Join Community
              </Link>
            </div>
          </div>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-panel-bg)] text-[var(--slot4-page-text)]">
        <div className="mx-auto max-w-[var(--editable-container)] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {/* Page header */}
          <div className="mb-8 border-b border-[var(--editable-border)] pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--slot4-accent)]">{pagesContent.create.hero.badge}</p>
            <h1 className="editable-display mt-2 text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">{pagesContent.create.hero.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--slot4-muted-text)]">{pagesContent.create.hero.description}</p>
          </div>

          {/* Form panel */}
          <div className="rounded-2xl border border-[var(--editable-border)] bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--editable-border)] px-6 py-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
                    Create {activeTask?.label || 'post'}
                  </p>
                  <h2 className="editable-display mt-1 text-xl font-extrabold tracking-[-0.02em]">{pagesContent.create.formTitle}</h2>
                </div>
                <span className="rounded-full bg-[var(--slot4-accent-soft)] px-4 py-1.5 text-sm font-semibold text-[var(--slot4-accent)]">
                  {session.name}
                </span>
              </div>

              <form onSubmit={submit} className="p-6 sm:p-8">
                <div className="grid gap-4">
                  <input
                    className={fieldClass}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Post title"
                    required
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      className={fieldClass}
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      placeholder="Category"
                    />
                    <input
                      className={fieldClass}
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                      placeholder="Website or source URL"
                    />
                  </div>
                  <input
                    className={fieldClass}
                    value={image}
                    onChange={(event) => setImage(event.target.value)}
                    placeholder="Featured image URL"
                  />
                  <textarea
                    className={`${fieldClass} min-h-24 resize-none`}
                    value={summary}
                    onChange={(event) => setSummary(event.target.value)}
                    placeholder="Short summary"
                    required
                  />
                  <textarea
                    className={`${fieldClass} min-h-48 resize-none`}
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    placeholder="Main content, details, notes, or description"
                    required
                  />
                </div>

                {created ? (
                  <div className="mt-5 rounded-xl border border-[var(--slot4-accent)] bg-[var(--slot4-accent-soft)] p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[var(--slot4-accent)]">
                      <CheckCircle2 className="h-5 w-5" /> {pagesContent.create.successTitle}
                    </p>
                    <p className="mt-1 text-sm text-[var(--slot4-muted-text)]">{created.title}</p>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
                </button>
              </form>
          </div>
        </div>
      </main>
    </EditableSiteShell>
  )
}
