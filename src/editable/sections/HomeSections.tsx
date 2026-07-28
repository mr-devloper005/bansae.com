import Link from 'next/link'
import {
  ArrowRight, Bookmark, Building2, Camera, ChevronRight, FileText, Image as ImageIcon,
  Lightbulb, MapPin, MessageSquare, Search, Share2, Star, ThumbsUp, TrendingUp,
  UserRound, Megaphone, Eye, PenLine, Briefcase,
} from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getEditablePostImage, postHref, toPlainText } from '@/editable/cards/PostCards'
import { EditableHeroCollage } from '@/editable/sections/EditableHeroCollage'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const taskIcon: Record<TaskKey, typeof FileText> = {
  article: FileText,
  listing: Building2,
  classified: Megaphone,
  image: ImageIcon,
  sbm: Bookmark,
  pdf: FileText,
  profile: UserRound,
}

function taskLabel(task: TaskKey) {
  return SITE_CONFIG.tasks.find((item) => item.key === task)?.label || task
}

function getExcerpt(post?: SitePost | null, limit = 130) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || ''
}

function hashStr(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0
  return h
}

function authorInitials(name?: string | null) {
  if (!name) return 'G'
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}

function avatarColor(seed: string) {
  const colors = [
    'bg-[#e8f5ee] text-[#2d7a4e]',
    'bg-[#e8f0fe] text-[#4a6cf7]',
    'bg-[#fce8e6] text-[#c5221f]',
    'bg-[#fff8e1] text-[#f9ab00]',
    'bg-[#f3e8fd] text-[#9334e6]',
    'bg-[#e6f4f1] text-[#0f9d76]',
  ]
  return colors[hashStr(seed) % colors.length]
}

function formatDate(post: SitePost) {
  const dateStr = post.updatedAt || post.publishedAt || post.createdAt
  if (!dateStr) return ''
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return ''
  }
}

function derivedViews(post: SitePost) {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'views')
  return Math.floor(400 + (h % 9600))
}

function derivedLikes(post: SitePost) {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'likes')
  return Math.floor(2 + (h % 88))
}

function derivedComments(post: SitePost) {
  const h = hashStr((post.slug || post.id || post.title || 'x') + 'comments')
  return Math.floor(1 + (h % 48))
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

// Latest posts images
function latestPostImages(posts: SitePost[], max = 8) {
  const seen = new Set<string>()
  const out: string[] = []
  for (const post of posts) {
    const img = getEditablePostImage(post)
    if (!img || img.includes('placeholder') || seen.has(img)) continue
    seen.add(img)
    out.push(img)
    if (out.length >= max) break
  }
  return out
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-4 sm:px-6 lg:px-8'

/* ----------------------------- Category config ----------------------------- */
const categoryCards = [
  { label: 'Business & Services', slug: 'business', gradient: 'linear-gradient(135deg, #1a2a6c 0%, #4a5568 100%)', count: '1.2K articles' },
  { label: 'Health & Wellness', slug: 'health', gradient: 'linear-gradient(135deg, #0f9d76 0%, #1a6b3c 100%)', count: '944 articles' },
  { label: 'Technology', slug: 'technology', gradient: 'linear-gradient(135deg, #4a6cf7 0%, #2d3a8c 100%)', count: '854 articles' },
  { label: 'Travel & Tourism', slug: 'travel', gradient: 'linear-gradient(135deg, #f7971e 0%, #c5221f 100%)', count: '720 articles' },
  { label: 'Food & Dining', slug: 'food', gradient: 'linear-gradient(135deg, #e44d26 0%, #f16529 100%)', count: '512 articles' },
  { label: 'Education', slug: 'education', gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', count: '680 articles' },
  { label: 'Entertainment', slug: 'entertainment', gradient: 'linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)', count: '412 articles' },
  { label: 'Finance', slug: 'finance', gradient: 'linear-gradient(135deg, #1d6348 0%, #0a3d22 100%)', count: '388 articles' },
]

/* ============================= HERO SECTION ============================= */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const heroImages = latestPostImages(pool)
  const heroTitle = pagesContent.home.hero.title || ['Turn Curiosity into', 'Discovery.']
  const [line1, line2] = Array.isArray(heroTitle)
    ? [heroTitle[0], heroTitle[1]]
    : ['Turn Curiosity into', 'Discovery.']

  return (
    <section className="bg-white">
      <div className={`${container} py-10 sm:py-14 lg:py-16`}>
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">

          {/* Left: text + search */}
          <div>
            <h1 className="editable-display text-4xl font-extrabold leading-[1.1] tracking-[-0.025em] text-[var(--slot4-page-text)] sm:text-5xl lg:text-[3.2rem]">
              {line1}
              <br />
              <span className="text-[var(--slot4-accent)]">{line2}</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-[var(--slot4-muted-text)] sm:text-lg">
              {pagesContent.home.hero.description}
            </p>

            {/* Search bar */}
            <form action="/search" className="mt-7 flex w-full max-w-xl overflow-hidden rounded-full border border-[var(--editable-border)] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
              <div className="flex flex-1 items-center gap-2.5 px-5">
                <Search className="h-5 w-5 shrink-0 text-[var(--slot4-muted-text)]" />
                <input
                  name="q"
                  placeholder="Search for topics, articles, businesses…"
                  className="w-full bg-transparent py-3.5 text-sm text-[var(--slot4-page-text)] outline-none placeholder:text-[var(--slot4-muted-text)]"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-r-full bg-[var(--slot4-accent)] px-6 text-sm font-bold text-white transition hover:opacity-90 sm:px-8"
              >
                Search
              </button>
            </form>

            {/* Community proof */}
            <div className="mt-6 flex items-center gap-4">
              <div className="flex -space-x-2">
                {['S', 'R', 'P', 'M', 'K', 'A'].map((letter, i) => (
                  <span
                    key={i}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[12px] font-bold ${avatarColor(letter + i)}`}
                  >
                    {letter}
                  </span>
                ))}
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[var(--slot4-accent)] text-[11px] font-bold text-white">
                  +10K
                </span>
              </div>
              <div className="text-sm">
                <p className="font-semibold text-[var(--slot4-page-text)]">curious minds</p>
                <p className="text-[var(--slot4-muted-text)]">discovering every day</p>
              </div>
            </div>

            {/* Carousel dots decoration */}
            <div className="mt-6 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--editable-border)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--editable-border)]" />
              <span className="h-2.5 w-8 rounded-full bg-[var(--slot4-accent)]" />
            </div>
          </div>

          {/* Right: hero image collage */}
          {heroImages.length > 0 && (
            <div className="relative hidden h-[380px] overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] lg:block">
              <EditableHeroCollage images={heroImages} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,rgba(0,0,0,0.2)_100%)]" />
              <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[var(--slot4-page-text)] backdrop-blur-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--slot4-accent)]" />
                Latest on {SITE_CONFIG.name}
              </div>
            </div>
          )}
          {!heroImages.length && (
            <div className="hidden h-[380px] items-center justify-center rounded-2xl bg-[var(--slot4-panel-bg)] text-[var(--slot4-muted-text)] lg:flex">
              <Lightbulb className="h-20 w-20 opacity-20" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ============================= STATS STRIP ============================= */
const siteStats = [
  { value: '50k+', label: 'Articles Published', icon: FileText },
  { value: '10k+', label: 'Businesses Listed', icon: Building2 },
  { value: '5K+', label: 'Reviews Shared', icon: Star },
  { value: '1K+', label: 'Topics Covered', icon: Bookmark },
  { value: '2M+', label: 'Monthly Views', icon: TrendingUp },
]

function StatsStrip() {
  return (
    <div className="border-y border-[var(--editable-border)] bg-white">
      <div className={`${container} py-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {siteStats.map(({ value, label, icon: Icon }) => (
            <div
              key={label}
              className="flex flex-1 min-w-[120px] items-center gap-3 rounded-xl border border-[var(--editable-border)] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            >
              <div>
                <p className="editable-display text-2xl font-extrabold text-[var(--slot4-page-text)]">{value}</p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slot4-muted-text)]">{label}</p>
              </div>
              <Icon className="ml-auto h-8 w-8 shrink-0 text-[var(--slot4-accent)] opacity-60" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ============================= EXPLORE CATEGORIES ============================= */
export function EditableStoryRail({ primaryRoute }: HomeSectionProps) {
  return (
    <section className="bg-white">
      <div className={`${container} py-12 sm:py-14`}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="editable-display text-2xl font-extrabold tracking-[-0.015em] sm:text-3xl">Explore Categories</h2>
          <Link href="/article" className="hidden items-center gap-1 text-sm font-semibold text-[var(--slot4-accent)] hover:underline sm:inline-flex">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoryCards.map((cat) => (
            <Link
              key={cat.slug}
              href={`/article?category=${cat.slug}`}
              className="group relative flex h-[130px] w-[200px] shrink-0 cursor-pointer items-end overflow-hidden rounded-xl p-4 transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
              style={{ backgroundImage: cat.gradient }}
            >
              <div className="absolute inset-0 bg-black/30 transition group-hover:bg-black/20" />
              <div className="relative">
                <h3 className="text-sm font-bold leading-snug text-white">{cat.label}</h3>
                <p className="mt-0.5 text-[11px] font-medium text-white/75">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================= LETSDISKUSS-STYLE POST CARD ============================= */
function PostFeedCard({ post, href, task }: { post: SitePost; href: string; task: TaskKey }) {
  const category = categoryOf(post)
  const image = getEditablePostImage(post)
  const authorName = post.authorName || 'Community Member'
  const date = formatDate(post)
  const initials = authorInitials(authorName)
  const colorClass = avatarColor(authorName)
  const views = derivedViews(post)
  const likes = derivedLikes(post)
  const comments = derivedComments(post)

  return (
    <article className="overflow-hidden rounded-xl border border-[var(--editable-border)] bg-white transition duration-300 hover:shadow-[0_4px_24px_rgba(0,0,0,0.10)]">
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
        <Link href={href} className="group mt-3 block overflow-hidden">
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
      {getExcerpt(post, 160) && (
        <p className="mt-3 line-clamp-3 px-5 text-sm leading-6 text-[var(--slot4-muted-text)]">
          {getExcerpt(post, 160)}
        </p>
      )}

      {/* Footer: category + date + stats */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--editable-border)] px-5 py-3">
        {category && (
          <span className="rounded-full bg-[var(--slot4-accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--slot4-accent)]">
            {category}
          </span>
        )}
        {date && (
          <span className="ml-auto text-xs text-[var(--slot4-muted-text)]">updated {date}</span>
        )}
      </div>
      <div className="flex items-center gap-5 border-t border-[var(--editable-border)] px-5 py-3 text-[var(--slot4-muted-text)]">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <ThumbsUp className="h-4 w-4" /> {likes}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <MessageSquare className="h-4 w-4" /> {comments}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <Eye className="h-4 w-4" /> {formatCount(views)}
        </span>
        <span className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium hover:text-[var(--slot4-accent)]">
          <Share2 className="h-4 w-4" />
        </span>
      </div>
    </article>
  )
}

/* ============================= SIDEBAR ============================= */
function SidebarCta({ icon: Icon, title, description, href, label }: {
  icon: typeof PenLine; title: string; description: string; href: string; label: string
}) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-xl border border-[var(--editable-border)] bg-white p-4 transition hover:border-[var(--slot4-accent)] hover:shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--slot4-accent-soft)]">
        <Icon className="h-5 w-5 text-[var(--slot4-accent)]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--slot4-page-text)] group-hover:text-[var(--slot4-accent)]">{title}</p>
        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--slot4-muted-text)]">{description}</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
    </Link>
  )
}

function TrendingCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getEditablePostImage(post)
  return (
    <Link href={href} className="group flex gap-3 py-3">
      <span className="editable-display mt-0.5 min-w-[1.5rem] text-lg font-extrabold text-[var(--slot4-accent)] opacity-50">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--slot4-page-text)] transition group-hover:text-[var(--slot4-accent)]">
          {post.title}
        </p>
        {post.authorName && (
          <p className="mt-1 text-xs text-[var(--slot4-muted-text)]">{post.authorName}</p>
        )}
      </div>
      {image && !image.includes('placeholder') && (
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[var(--slot4-panel-bg)]">
          <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
      )}
    </Link>
  )
}

/* ============================= MAIN FEED + SIDEBAR ============================= */
export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const allPosts = dedupePosts([...posts, ...timeSections.flatMap((s) => s.posts)])
  const feedPosts = allPosts.slice(0, 12)
  const trendingPosts = allPosts.slice(0, 5)
  const enabledTasks = SITE_CONFIG.tasks.filter((t) => t.enabled)
  const primaryLabel = taskLabel(primaryTask)
  if (!feedPosts.length) return null

  return (
    <section className="bg-[var(--slot4-warm)]">
      <div className={`${container} py-10 sm:py-12`}>
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px]">

          {/* Main feed column */}
          <div>
            {/* Tab bar */}
            <div className="mb-6 flex items-center gap-1 overflow-x-auto rounded-full border border-[var(--editable-border)] bg-white p-1.5 [scrollbar-width:none]">
              {enabledTasks.map((task, i) => (
                <Link
                  key={task.key}
                  href={task.route}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    i === 0
                      ? 'bg-[var(--slot4-accent-soft)] text-[var(--slot4-accent)]'
                      : 'text-[var(--slot4-muted-text)] hover:text-[var(--slot4-page-text)]'
                  }`}
                >
                  {task.label}
                </Link>
              ))}
            </div>

            {/* Search within feed */}
            <form action="/search" className="mb-6 flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-white px-4 py-2.5 shadow-sm">
              <Search className="h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
              <input name="q" placeholder="Search topics and posts…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--slot4-muted-text)]" />
              <button type="submit" className="rounded-full bg-[var(--slot4-accent)] px-4 py-1.5 text-xs font-bold text-white transition hover:opacity-90">
                Search
              </button>
            </form>

            {/* Post cards */}
            <div className="grid gap-5">
              {feedPosts.map((post) => (
                <PostFeedCard
                  key={post.id || post.slug}
                  post={post}
                  href={postHref(primaryTask, post, primaryRoute)}
                  task={primaryTask}
                />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                href={primaryRoute}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-white px-6 py-3 text-sm font-semibold text-[var(--slot4-page-text)] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)] hover:shadow-sm"
              >
                View more posts <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Sidebar column */}
          <aside className="space-y-6">
            {/* CTA cards */}
            <SidebarCta
              icon={PenLine}
              title="Submit an Article"
              description="Share your knowledge and reach thousands of readers."
              href="/create"
              label="Write now"
            />
            <SidebarCta
              icon={Briefcase}
              title="List Your Business"
              description="Get discovered by local customers looking for services."
              href="/create"
              label="Add listing"
            />
            <SidebarCta
              icon={MessageSquare}
              title="Contact Us"
              description="Have questions or feedback? We'd love to hear from you."
              href="/contact"
              label="Get in touch"
            />

            {/* Trending posts */}
            {trendingPosts.length > 0 && (
              <div className="rounded-xl border border-[var(--editable-border)] bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[var(--slot4-accent)]" />
                  <h3 className="text-sm font-bold text-[var(--slot4-page-text)]">Trending Now</h3>
                  <Link href={primaryRoute} className="ml-auto text-xs font-semibold text-[var(--slot4-accent)] hover:underline">
                    View All
                  </Link>
                </div>
                <div className="divide-y divide-[var(--editable-border)]">
                  {trendingPosts.map((post, i) => (
                    <TrendingCard
                      key={post.id || post.slug}
                      post={post}
                      href={postHref(primaryTask, post, primaryRoute)}
                      index={i}
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ============================= TIME COLLECTIONS ============================= */
const sectionCopy: Record<string, { eyebrow: string; title: string }> = {
  spotlight: { eyebrow: 'Fresh this week', title: 'New in the last 7 days' },
  browse: { eyebrow: 'Trending now', title: 'Popular this month' },
  index: { eyebrow: 'Evergreen', title: 'From the archive' },
}

function CompactCard({ post, href }: { post: SitePost; href: string }) {
  const category = categoryOf(post)
  const image = getEditablePostImage(post)
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-xl border border-[var(--editable-border)] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_28px_rgba(0,0,0,0.10)]"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-[var(--slot4-panel-bg)]">
        <img src={image} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" loading="lazy" />
        {category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[var(--slot4-page-text)] shadow-sm">
            {category}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-[-0.01em] text-[var(--slot4-page-text)] transition group-hover:text-[var(--slot4-accent)]">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[var(--slot4-muted-text)]">
          {getExcerpt(post, 100)}
        </p>
        {formatDate(post) && (
          <p className="mt-2 text-xs text-[var(--slot4-muted-text)]">updated {formatDate(post)}</p>
        )}
      </div>
    </Link>
  )
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((s) => s.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, index) => {
        const copy = sectionCopy[section.key] || { eyebrow: 'Discover', title: 'More to explore' }
        return (
          <section key={section.key} className={index % 2 === 0 ? 'bg-white' : 'bg-[var(--slot4-warm)]'}>
            <div className={`${container} py-12 sm:py-14`}>
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--slot4-accent)]">{copy.eyebrow}</p>
                  <h2 className="editable-display mt-1.5 text-2xl font-extrabold tracking-[-0.015em] sm:text-3xl">{copy.title}</h2>
                </div>
                <Link href={section.href || primaryRoute} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--slot4-accent)] hover:underline">
                  See all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {section.posts.slice(0, 8).map((post) => (
                  <CompactCard key={post.id || post.slug} post={post} href={postHref(primaryTask, post, primaryRoute)} />
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* ============================= CTA BAND ============================= */
export function EditableHomeCta() {
  return (
    <section id="get-app" className="bg-[var(--slot4-accent)]">
      <div className={`${container} flex flex-col items-center gap-6 py-16 text-center sm:py-20`}>
        <h2 className="editable-display max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl">
          Got something worth sharing?
        </h2>
        <p className="max-w-xl text-base leading-7 text-white/90 sm:text-lg">
          Submit an article, list your business, or share a story — and reach the {SITE_CONFIG.name} community.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[var(--slot4-accent)] transition hover:bg-[var(--slot4-accent-soft)]">
            Create a post
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border-2 border-white/60 px-7 py-3 text-sm font-bold text-white transition hover:border-white hover:bg-white/10">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ============================= COMBINED SECTIONS (stats + categories injected into hero) ============================= */
// These are re-exported so HomePage.tsx can include them after EditableHomeHero
export { StatsStrip as EditableStatsStrip }
