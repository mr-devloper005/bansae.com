import Link from 'next/link'
import {
  ArrowUpRight, BriefcaseBusiness, ChevronDown, Download, Eye, FileText, Globe,
  MapPin, MessageSquare, Phone, Search, Share2, Star, ThumbsUp, TrendingUp, UserRound,
} from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return dedupeUrls([...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])]).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const getSummary = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-5',
  listing: 'grid gap-5 xl:grid-cols-2',
  classified: 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3',
  image: 'columns-1 gap-5 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

const cardBase = 'group block rounded-xl border border-[var(--editable-border)] bg-white transition duration-300 hover:shadow-[0_4px_24px_rgba(0,0,0,0.10)]'

// ─── Shared helpers ────────────────────────────────────────────────────────
const hashStr = (value: string) => {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0
  return h
}
const ratingOf = (post: SitePost) => {
  const real = Number(getContent(post).rating)
  if (real >= 1 && real <= 5) return Math.round(real * 10) / 10
  return Math.round((3.7 + (hashStr(post.slug || post.id || post.title || 'x') % 13) / 10) * 10) / 10
}
const reviewsOf = (post: SitePost) => {
  const real = Number(getContent(post).reviewCount ?? getContent(post).reviews)
  if (real > 0) return Math.floor(real)
  return 6 + (hashStr((post.slug || post.title || 'x') + 'r') % 480)
}
const derivedViews = (post: SitePost) => {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'views')
  return Math.floor(400 + (h % 9600))
}
const derivedLikes = (post: SitePost) => {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'likes')
  return Math.floor(2 + (h % 88))
}
const derivedComments = (post: SitePost) => {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'comments')
  return Math.floor(1 + (h % 48))
}
function formatCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n)
}
function formatDate(post: SitePost) {
  const ds = post.updatedAt || post.publishedAt || post.createdAt
  if (!ds) return ''
  try {
    return new Date(ds).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch { return '' }
}
function authorInitials(name?: string | null) {
  if (!name) return 'G'
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}
const avatarColors = [
  'bg-[#e8f5ee] text-[#2d7a4e]',
  'bg-[#e8f0fe] text-[#4a6cf7]',
  'bg-[#fce8e6] text-[#c5221f]',
  'bg-[#fff8e1] text-[#f9ab00]',
  'bg-[#f3e8fd] text-[#9334e6]',
  'bg-[#e6f4f1] text-[#0f9d76]',
]
function avatarColor(seed: string) {
  return avatarColors[hashStr(seed) % avatarColors.length]
}

function RatingLine({ post, center = false }: { post: SitePost; center?: boolean }) {
  const rating = ratingOf(post)
  const filled = Math.round(rating)
  return (
    <div className={`mt-2.5 flex items-center gap-2 ${center ? 'justify-center' : ''}`}>
      <span className="inline-flex items-center gap-[3px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={`h-4 w-4 ${i < filled ? 'fill-[var(--slot4-accent)] text-[var(--slot4-accent)]' : 'fill-[var(--editable-border)] text-[var(--editable-border)]'}`} />
        ))}
      </span>
      <span className="text-sm font-semibold text-[var(--slot4-page-text)]">{rating.toFixed(1)}</span>
      <span className="text-sm text-[var(--slot4-muted-text)]">({reviewsOf(post)})</span>
    </div>
  )
}

// ─── Page scaffolding ──────────────────────────────────────────────────────
export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const page = pagination.page || 1
  const label = taskConfig?.label || task
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main className="min-h-screen bg-[var(--slot4-warm)] text-[var(--slot4-page-text)]">

        {/* Page header */}
        <header className="border-b border-[var(--editable-border)] bg-white">
          <div className="mx-auto max-w-[var(--editable-container)] px-6 py-12 sm:py-16 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--slot4-accent)]">{voice?.eyebrow || label}</p>
            <h1 className="editable-display mt-3 max-w-3xl text-balance text-[2.2rem] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-5xl">
              {voice?.headline || `Browse ${label}`}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--slot4-muted-text)]">{voice?.description}</p>

            {voice?.chips?.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {voice.chips.map((chip) => (
                  <span key={chip} className="rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--slot4-muted-text)]">{chip}</span>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-4 border-t border-[var(--editable-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[var(--slot4-muted-text)]">
                <span className="font-semibold text-[var(--slot4-page-text)]">{posts.length}</span> {posts.length === 1 ? 'post' : 'posts'} · {categoryLabel}
              </p>
              <form action={basePath} className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    name="category"
                    defaultValue={category}
                    className="h-10 appearance-none rounded-full border border-[var(--editable-border)] bg-white pl-4 pr-10 text-sm font-medium text-[var(--slot4-page-text)] outline-none transition focus:border-[var(--slot4-accent)]"
                    aria-label={voice?.filterLabel || 'Filter category'}
                  >
                    <option value="all">All categories</option>
                    {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
                </div>
                <button className="inline-flex h-10 items-center rounded-full bg-[var(--slot4-accent)] px-5 text-sm font-semibold text-white transition hover:opacity-90">Apply</button>
              </form>
            </div>
          </div>
        </header>

        <section className="mx-auto max-w-[var(--editable-container)] px-6 py-10 sm:py-12 lg:px-8">
          <div className={(task === 'article' || task === 'listing') ? 'grid gap-8 lg:grid-cols-[1fr_300px]' : ''}>
            <div className="min-w-0">
              {posts.length ? (
                <div className={taskGrid[task]}>
                  {posts.map((post, index) => <ArchivePostCard key={post.id || post.slug} post={post} task={task} basePath={basePath} index={index} />)}
                </div>
              ) : (
                <div className="mx-auto max-w-xl rounded-xl border border-dashed border-[var(--editable-border)] bg-white px-8 py-16 text-center">
                  <Search className="mx-auto h-7 w-7 text-[var(--slot4-muted-text)]" />
                  <h2 className="editable-display mt-5 text-2xl font-bold tracking-[-0.02em]">Nothing here yet</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--slot4-muted-text)]">Try another category, or check back after new {label.toLowerCase()} are published.</p>
                </div>
              )}
              {posts.length ? (
                <nav className="mt-12 flex items-center justify-center gap-3 text-sm">
                  {pagination.hasPrevPage ? (
                    <Link href={pageHref(basePath, category, page - 1)} className="rounded-full border border-[var(--editable-border)] bg-white px-5 py-2.5 font-medium transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                      Previous
                    </Link>
                  ) : null}
                  <span className="rounded-full border border-[var(--editable-border)] bg-white px-5 py-2.5 font-medium text-[var(--slot4-muted-text)]">
                    Page {page} of {pagination.totalPages || 1}
                  </span>
                  {pagination.hasNextPage ? (
                    <Link href={pageHref(basePath, category, page + 1)} className="rounded-full border border-[var(--editable-border)] bg-white px-5 py-2.5 font-medium transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                      Next
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </div>
            {(task === 'article' || task === 'listing') && <ArchiveSidebar task={task} posts={posts} basePath={basePath} />}
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

// ─── Article card — letsdiskuss style ──────────────────────────────────────
function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Article')
  const authorName = post.authorName || 'Community Member'
  const date = formatDate(post)
  const initials = authorInitials(authorName)
  const colorClass = avatarColor(authorName)
  const views = derivedViews(post)
  const likes = derivedLikes(post)
  const comments = derivedComments(post)
  const summary = getSummary(post)

  return (
    <article className={`${cardBase}`}>
      {/* Author header */}
      <div className="flex items-center gap-3 px-5 pt-5">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${colorClass}`}>
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--slot4-page-text)]">{authorName}</p>
          <p className="truncate text-xs text-[var(--slot4-muted-text)]">Sharing knowledge and insights</p>
        </div>
        <Link
          href="/signup"
          className="shrink-0 rounded-full border border-[var(--editable-border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]"
        >
          Follow
        </Link>
      </div>

      {/* Title */}
      <div className="px-5 pt-3">
        <Link href={href} className="group">
          <h2 className="editable-display text-lg font-bold leading-snug tracking-[-0.01em] text-[var(--slot4-page-text)] transition group-hover:text-[var(--slot4-accent)]">
            {post.title}
          </h2>
        </Link>
      </div>

      {/* Optional image */}
      {image && !image.includes('placeholder') && (
        <Link href={href} className="mt-3 block overflow-hidden">
          <div className="relative h-[200px] w-full overflow-hidden bg-[var(--slot4-panel-bg)]">
            <img
              src={image}
              alt={post.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>
        </Link>
      )}

      {/* Excerpt */}
      {summary && (
        <p className="mt-3 line-clamp-3 px-5 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p>
      )}

      {/* Category + date */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--editable-border)] px-5 py-3">
        {category && (
          <span className="rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
            {category}
          </span>
        )}
        {date && <span className="ml-auto text-xs text-[var(--slot4-muted-text)]">updated {date}</span>}
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-5 border-t border-[var(--editable-border)] px-5 py-3 text-[var(--slot4-muted-text)]">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium"><ThumbsUp className="h-4 w-4" /> {likes}</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium"><MessageSquare className="h-4 w-4" /> {comments}</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium"><Eye className="h-4 w-4" /> {formatCount(views)}</span>
        <span className="ml-auto inline-flex items-center text-xs font-medium hover:text-[var(--slot4-accent)]"><Share2 className="h-4 w-4" /></span>
      </div>
    </article>
  )
}

// ─── Listing card ──────────────────────────────────────────────────────────
function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  const category = getCategory(post, 'Business')
  const summary = getSummary(post)
  const date = formatDate(post)

  return (
    <article className={`${cardBase}`}>
      {/* Header with logo + info */}
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
          {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <BriefcaseBusiness className="h-7 w-7 text-[var(--slot4-muted-text)]" />}
        </div>
        <div className="min-w-0 flex-1">
          <Link href={href}>
            <h2 className="editable-display text-lg font-bold leading-snug tracking-[-0.01em] text-[var(--slot4-page-text)] transition hover:text-[var(--slot4-accent)]">{post.title}</h2>
          </Link>
          <RatingLine post={post} />
          {category && (
            <span className="mt-2 inline-block rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
              {category}
            </span>
          )}
        </div>
      </div>
      {summary && <p className="line-clamp-2 px-5 pb-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p>}
      <div className="flex flex-wrap gap-4 border-t border-[var(--editable-border)] px-5 py-3 text-xs font-medium text-[var(--slot4-muted-text)]">
        {location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--slot4-accent)]" />{location}</span>}
        {phone && <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[var(--slot4-accent)]" />{phone}</span>}
        {website && <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--slot4-accent)]" />Website</span>}
        {date && <span className="ml-auto">{date}</span>}
        <Link href={href} className="ml-auto inline-flex items-center gap-1 font-semibold text-[var(--slot4-accent)] hover:underline">
          View details <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}

// ─── Classified card ───────────────────────────────────────────────────────
function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-4">
        <span className="editable-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--slot4-accent)]">{price || 'Open offer'}</span>
        {condition && <span className="rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--slot4-accent)]">{condition}</span>}
      </div>
      <h2 className="editable-display mt-4 text-xl font-bold leading-snug tracking-[-0.01em]">{post.title}</h2>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
      <div className="mt-4 flex items-center justify-between border-t border-[var(--editable-border)] pt-3 text-xs font-medium text-[var(--slot4-muted-text)]">
        <span className="inline-flex items-center gap-1.5">{location ? <><MapPin className="h-3.5 w-3.5" />{location}</> : 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--slot4-accent)]" />
      </div>
    </Link>
  )
}

// ─── Image card ────────────────────────────────────────────────────────────
function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group mb-5 block break-inside-avoid overflow-hidden rounded-xl border border-[var(--editable-border)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_28px_rgba(0,0,0,0.12)]">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.75))] opacity-80 transition group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h2 className="editable-display line-clamp-2 text-lg font-bold leading-snug text-white">{post.title}</h2>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-white/70">View image <ArrowUpRight className="h-3.5 w-3.5" /></span>
        </div>
      </div>
    </Link>
  )
}

// ─── Bookmark card ─────────────────────────────────────────────────────────
function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className={`${cardBase} flex gap-4 p-5`}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--slot4-muted-text)]">Saved · {String(index + 1).padStart(2, '0')}</span>
        <h2 className="editable-display mt-1.5 text-lg font-bold leading-snug tracking-[-0.01em]">{post.title}</h2>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
        {website && <p className="mt-2 truncate text-xs font-semibold text-[var(--slot4-accent)]">{cleanDomain(website)}</p>}
      </div>
    </Link>
  )
}

// ─── PDF card ──────────────────────────────────────────────────────────────
function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const category = getCategory(post, 'Document')
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]">
          <FileText className="h-6 w-6" />
        </div>
        <span className="rounded-full border border-[var(--editable-border)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--slot4-muted-text)]">{category}</span>
      </div>
      <h2 className="editable-display mt-5 text-xl font-bold leading-snug tracking-[-0.01em]">{post.title}</h2>
      <RatingLine post={post} />
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--slot4-accent)]">
        Open document <Download className="h-4 w-4" />
      </span>
    </Link>
  )
}

// ─── Archive sidebar ───────────────────────────────────────────────────────
function ArchiveSidebar({ task, posts, basePath }: { task: TaskKey; posts: SitePost[]; basePath: string }) {
  const trending = posts.slice(0, 5)
  const sidebarCategories = CATEGORY_OPTIONS.slice(0, 10)
  const searchPlaceholder = task === 'listing' ? 'Search businesses…' : 'Search articles…'
  const ctaText = task === 'listing' ? 'List your business' : 'Share your knowledge'
  const ctaSub = task === 'listing' ? 'Add your business to reach thousands of potential customers.' : 'Join our community and contribute your expertise.'

  return (
    <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
      {/* Search */}
      <div className="rounded-xl border border-[var(--editable-border)] bg-white p-5">
        <h3 className="text-sm font-bold tracking-[-0.01em] text-[var(--slot4-page-text)]">Quick search</h3>
        <form action="/search" className="mt-3 flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-2.5 transition focus-within:border-[var(--slot4-accent)]">
          <Search className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
          <input
            name="q"
            type="search"
            placeholder={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]"
          />
        </form>
      </div>

      {/* Trending */}
      {trending.length > 0 && (
        <div className="rounded-xl border border-[var(--editable-border)] bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold tracking-[-0.01em] text-[var(--slot4-page-text)]">
            <TrendingUp className="h-4 w-4 text-[var(--slot4-accent)]" /> Trending Now
          </h3>
          <div className="mt-4 grid gap-3">
            {trending.map((post, index) => (
              <Link key={post.id || post.slug} href={`${basePath}/${post.slug}`} className="group flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)] text-[10px] font-bold text-[var(--slot4-accent)]">
                  {index + 1}
                </span>
                <p className="line-clamp-2 text-sm font-medium leading-snug text-[var(--slot4-page-text)] transition group-hover:text-[var(--slot4-accent)]">
                  {post.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Browse Topics */}
      <div className="rounded-xl border border-[var(--editable-border)] bg-white p-5">
        <h3 className="text-sm font-bold tracking-[-0.01em] text-[var(--slot4-page-text)]">Browse Topics</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {sidebarCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`${basePath}?category=${cat.slug}`}
              className="rounded-full border border-[var(--editable-border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--slot4-muted-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-xl bg-[var(--slot4-accent)] p-5 text-white">
        <h3 className="text-base font-bold">{ctaText}</h3>
        <p className="mt-1.5 text-sm text-white/80">{ctaSub}</p>
        <Link
          href="/create"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--slot4-accent)] transition hover:opacity-90"
        >
          Get started <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </aside>
  )
}

// ─── Profile card ──────────────────────────────────────────────────────────
function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const initials = authorInitials(post.title)
  const colorClass = avatarColor(post.title || post.slug || '')
  return (
    <Link href={href} className={`${cardBase} flex flex-col items-center p-6 text-center`}>
      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--editable-border)]">
        {avatar ? (
          <img src={avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className={`flex h-full w-full items-center justify-center text-xl font-bold ${colorClass}`}>{initials}</span>
        )}
      </div>
      <h2 className="editable-display mt-4 text-lg font-bold tracking-[-0.01em]">{post.title}</h2>
      {role && <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--slot4-accent)]">{role}</p>}
      <RatingLine post={post} center />
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{getSummary(post)}</p>
    </Link>
  )
}
