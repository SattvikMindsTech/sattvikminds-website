import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Search,
  X,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  EDITORIAL_BLOGS_HERO_IMAGE,
  type BlogArticle,
  type BlogCategory,
} from '../data/pagesData';
import { fetchPublishedCustomInsights } from '../utils/adminClient';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import { EditorialImage } from './EditorialMedia';
import { EditorialClosingCtaCard } from './ProductPages';
import type { PageRoute } from './SiteChrome';
import { CopyActionButton } from './ui/ExperienceToolkit';

interface ResourcePageProps {
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
      insightId?: string | null;
    }
  ) => void;
  onSelectContactAction: (
    intent: InquiryIntent,
    topic?: string | null,
    role?: string | null
  ) => void;
  onBackHome: () => void;
}

interface InsightDetailPageProps extends ResourcePageProps {
  insightId: string;
}

const CARE_SETTING_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Healthcare Facilities', route: 'healthcare-facilities' },
  { label: 'Private Practices', route: 'private-practices' },
  { label: 'Rehab Centers', route: 'rehab-centers' },
  { label: 'Corporate Wellness', route: 'corporate-wellness' },
];

/* ============================================================================
   INSIGHTS PAGE (Evergreen Clinical B2B Library)
   ============================================================================ */
export function BlogsPage({
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: ResourcePageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customArticles, setCustomArticles] = useState<BlogArticle[]>([]);

  useEffect(() => {
    void fetchPublishedCustomInsights().then(setCustomArticles);
  }, []);

  const allArticles = useMemo(() => {
    const customIds = new Set(customArticles.map((a) => a.id));
    return [
      ...customArticles,
      ...BLOG_ARTICLES.filter((a) => !customIds.has(a.id)),
    ];
  }, [customArticles]);

  const featuredArticle = allArticles[0];

  const openArticle = (articleId: string) => {
    onNavigate('insight-detail', { insightId: articleId });
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allArticles.filter((article) => {
      if (selectedCategory !== 'All' && article.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.keyTakeaways.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allArticles, selectedCategory, searchQuery]);

  const showFeaturedSpotlight =
    selectedCategory === 'All' &&
    !searchQuery.trim() &&
    Boolean(featuredArticle);

  const gridArticles = useMemo(
    () =>
      showFeaturedSpotlight
        ? filteredArticles.filter((a) => a.id !== featuredArticle.id)
        : filteredArticles,
    [filteredArticles, showFeaturedSpotlight, featuredArticle]
  );

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen w-full flex-col gap-3 overflow-x-clip bg-[#EDF1F6] px-2.5 pt-3 pb-3 sm:px-3 sm:pt-3 sm:pb-3">
      {/* Top Utility Bar + Breadcrumb */}
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-3 py-1 sm:px-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink-2 transition-colors hover:text-site-primary cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[12.5px] font-medium text-site-ink-muted"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-site-ink">Insights</span>
        </nav>
      </div>

      {/* Band 1: Full-Bleed Cinema Hero */}
      <div className="w-full">
        <div className="relative flex min-h-[64svh] sm:min-h-[68svh] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-neutral-900 sm:rounded-[32px]">
          <EditorialImage
            src={EDITORIAL_BLOGS_HERO_IMAGE}
            alt="Sunlit clinician desk with clinical journals, tea cup, and a matte-white standalone VR headset"
            fallbackTitle="SattvikMinds Insights"
            priority
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/86 via-black/42 to-black/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[820px] bg-gradient-to-r from-black/74 via-black/32 to-transparent"
          />

          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/92 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-site-ink backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
              />
              <span className="text-site-primary">SattvikMinds Insights</span>
              <span aria-hidden="true" className="text-site-ink-subtle">
                ·
              </span>
              <span>Evergreen Clinical Library</span>
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="max-w-[760px]">
              <h1 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-white text-balance">
                Clinical notes &amp; VR research
                <br />
                <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-accent-spark">
                  for modern care teams.
                </em>
              </h1>

              <p className="mt-4 max-w-[54ch] text-[15.5px] leading-[1.6] text-white/86 sm:text-[17px]">
                Plain-language summaries of peer-reviewed VR trials, clinic setup guides, and practical perspectives shaped by the SattvikMinds Clinical Team.
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => openArticle(featuredArticle.id)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold leading-none text-site-ink shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
                >
                  <span>Read featured guide</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band 2: Category Filter Bar + Featured Spotlight (Warm Ivory) */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-12 sm:rounded-[32px] sm:py-16">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter insights by topic"
              className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {BLOG_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                const count =
                  category === 'All'
                    ? allArticles.length
                    : allArticles.filter((a) => a.category === category)
                        .length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-site-primary text-white'
                        : 'border border-site-border bg-white text-site-ink-2 hover:border-site-primary/40 hover:text-site-ink'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/75' : 'text-site-ink-subtle'
                      }`}
                    >
                      · {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[290px]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-site-ink-subtle" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guides & topics..."
                aria-label="Search insights"
                className="w-full rounded-full border border-site-border bg-white py-2.5 pr-9 pl-10 text-[13.5px] text-site-ink placeholder:text-site-ink-subtle focus:border-site-primary focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-site-ink-subtle hover:text-site-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {showFeaturedSpotlight && featuredArticle && (
            <article className="mt-8 overflow-hidden rounded-[26px] border border-site-border bg-white shadow-[0_18px_46px_-30px_rgba(17,24,74,0.16)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
                <button
                  type="button"
                  onClick={() => openArticle(featuredArticle.id)}
                  className="block aspect-[16/10] w-full overflow-hidden bg-site-surface text-left lg:col-span-5 lg:aspect-auto lg:min-h-[360px] cursor-pointer"
                >
                  <EditorialImage
                    src={featuredArticle.image}
                    alt={featuredArticle.imageAlt}
                    fallbackTitle={featuredArticle.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
                  />
                </button>

                <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
                  <div>
                    <p className="inline-flex flex-wrap items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
                      />
                      <span>Featured</span>
                      <span aria-hidden="true" className="text-site-ink-subtle">
                        ·
                      </span>
                      <span>{featuredArticle.category}</span>
                      <span aria-hidden="true" className="text-site-ink-subtle">
                        ·
                      </span>
                      <span className="text-site-ink-muted">
                        {featuredArticle.readTime}
                      </span>
                    </p>

                    <h2 className="mt-4 font-display text-[clamp(1.55rem,2.6vw,2.2rem)] font-semibold leading-[1.16] tracking-[-0.025em] text-site-ink text-balance">
                      <button
                        type="button"
                        onClick={() => openArticle(featuredArticle.id)}
                        className="text-left transition-colors hover:text-site-primary cursor-pointer"
                      >
                        {featuredArticle.title}
                      </button>
                    </h2>

                    <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.64] text-site-ink-2">
                      {featuredArticle.excerpt}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-site-border pt-4 text-[14px] leading-[1.55] text-site-ink-2">
                      {featuredArticle.keyTakeaways.slice(0, 2).map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-site-border pt-5">
                    <div>
                      <p className="text-[13.5px] font-semibold text-site-ink">
                        {featuredArticle.author}
                      </p>
                      <p className="text-[12px] text-site-ink-muted">
                        {featuredArticle.authorRole}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openArticle(featuredArticle.id)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-site-primary px-6 py-2.5 text-[13.5px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-site-primary-hover cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Read guide</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* Band 3: Insights Editorial Grid (Soft White Canvas) */}
      <section className="overflow-clip rounded-[24px] bg-white py-14 sm:rounded-[32px] sm:py-18 lg:py-22">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.55rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-site-ink text-balance">
              {showFeaturedSpotlight ? (
                <>
                  More clinical{' '}
                  <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                    guides.
                  </em>
                </>
              ) : (
                <>
                  Filtered{' '}
                  <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                    insights.
                  </em>
                </>
              )}
            </h2>

            {!showFeaturedSpotlight && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[13px] font-semibold text-site-primary underline underline-offset-4 hover:text-site-ink cursor-pointer"
              >
                Reset filters ({filteredArticles.length} found)
              </button>
            )}
          </div>

          {gridArticles.length === 0 ? (
            <div className="mt-8 rounded-[24px] border border-site-border bg-white p-10 text-center">
              <p className="font-display text-[19px] font-semibold text-site-ink">
                No guides match your current filter.
              </p>
              <p className="mt-2 text-[14px] text-site-ink-muted">
                Try clearing your search or switching back to all topics.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-site-primary px-6 py-2 text-[13px] font-semibold text-white cursor-pointer"
              >
                Show all guides
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {gridArticles.map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-site-border bg-white shadow-[0_14px_36px_-26px_rgba(17,24,74,0.14)] transition-colors duration-200 hover:border-site-primary/35"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openArticle(article.id)}
                      className="block aspect-[16/10] w-full overflow-hidden bg-site-surface text-left cursor-pointer"
                    >
                      <EditorialImage
                        src={article.image}
                        alt={article.imageAlt}
                        fallbackTitle={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                      />
                    </button>

                    <div className="p-6 sm:p-7">
                      <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                        <span>{article.category}</span>
                        <span aria-hidden="true" className="text-site-ink-subtle">
                          ·
                        </span>
                        <span className="text-site-ink-muted">
                          {article.readTime}
                        </span>
                      </p>

                      <h3 className="mt-3 font-display text-[21px] font-semibold leading-[1.24] tracking-[-0.02em] text-site-ink sm:text-[22px]">
                        <button
                          type="button"
                          onClick={() => openArticle(article.id)}
                          className="text-left transition-colors hover:text-site-primary cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p className="mt-2.5 line-clamp-2 text-[14.5px] leading-[1.6] text-site-ink-2">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-site-border px-6 py-4 sm:px-7">
                    <span className="truncate text-[13px] font-medium text-site-ink-muted">
                      {article.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => openArticle(article.id)}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-site-primary whitespace-nowrap shrink-0 transition-colors hover:text-site-ink cursor-pointer"
                    >
                      <span>Read</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Band 4: Locked Serenity-Style Woven Linen Cobalt Closing CTA Card */}
      <div className="w-full">
        <EditorialClosingCtaCard
          buttonLabel="Book a free VR demo"
          onAction={() =>
            onSelectContactAction('vr-demo', 'Insights Page: Free VR Demo')
          }
        />
      </div>

      {/* Bottom: Explore Care Settings Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
            Explore care settings
          </p>
          <div className="flex flex-wrap gap-2">
            {CARE_SETTING_LINKS.map((setting) => (
              <button
                key={setting.route}
                type="button"
                onClick={() => onNavigate(setting.route)}
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{setting.label}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   INSIGHT DETAIL PAGE (Dedicated Full Article Reading Route: #/insights/<id>)
   ============================================================================ */
export function InsightDetailPage({
  insightId,
  onNavigate,
  onSelectContactAction,
  onBackHome,
}: InsightDetailPageProps) {
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [customArticles, setCustomArticles] = useState<BlogArticle[]>([]);

  useEffect(() => {
    void fetchPublishedCustomInsights().then(setCustomArticles);
  }, []);

  const allArticles = useMemo(() => {
    const customIds = new Set(customArticles.map((a) => a.id));
    return [
      ...customArticles,
      ...BLOG_ARTICLES.filter((a) => !customIds.has(a.id)),
    ];
  }, [customArticles]);

  const article = useMemo(
    () => allArticles.find((entry) => entry.id === insightId) ?? allArticles[0],
    [allArticles, insightId]
  );

  const relatedArticles = useMemo(() => {
    const others = allArticles.filter((entry) => entry.id !== article.id);
    const sameCategory = others.filter(
      (entry) => entry.category === article.category
    );
    const differentCategory = others.filter(
      (entry) => entry.category !== article.category
    );
    const ordered = [...sameCategory, ...differentCategory];

    const selected: typeof BLOG_ARTICLES = [];
    const seenImages = new Set<string>([article.image]);

    for (const candidate of ordered) {
      if (selected.length >= 3) break;
      if (!seenImages.has(candidate.image)) {
        selected.push(candidate);
        seenImages.add(candidate.image);
      }
    }

    for (const candidate of ordered) {
      if (selected.length >= 3) break;
      if (!selected.some((item) => item.id === candidate.id)) {
        selected.push(candidate);
      }
    }

    return selected;
  }, [article]);

  const articleUrl = useMemo(() => {
    if (typeof window === 'undefined') {
      return `https://sattvikminds.com/insights/${article.id}`;
    }
    return `${window.location.origin}/insights/${article.id}`;
  }, [article.id]);

  const paragraphClass =
    fontScale === 'sm'
      ? 'text-[15px] leading-[1.72]'
      : fontScale === 'lg'
        ? 'text-[18px] leading-[1.82]'
        : 'text-[16.5px] leading-[1.78]';

  const openArticle = (targetId: string) => {
    onNavigate('insight-detail', { insightId: targetId });
  };

  return (
    <div className="flex min-h-screen w-full flex-col gap-3 overflow-x-clip bg-[#EDF1F6] px-2.5 pt-3 pb-3 sm:px-3 sm:pt-3 sm:pb-3">
      {/* Top Utility Bar + Breadcrumb */}
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-3 py-1 sm:px-5">
        <button
          type="button"
          onClick={() => onNavigate('blogs')}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-site-ink-2 transition-colors hover:text-site-primary cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Insights</span>
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-site-ink-muted"
        >
          <button
            type="button"
            onClick={onBackHome}
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('blogs')}
            className="transition-colors hover:text-site-ink cursor-pointer"
          >
            Insights
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-site-ink">{article.category}</span>
        </nav>
      </div>

      {/* Main 32px Floating White Reading Card */}
      <article className="overflow-clip rounded-[24px] bg-white px-5 py-10 sm:rounded-[32px] sm:px-10 sm:py-14 lg:py-18">
        <div className="mx-auto max-w-[820px]">
          <p className="inline-flex flex-wrap items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-site-primary">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
            />
            <span>{article.category}</span>
            <span aria-hidden="true" className="text-site-ink-subtle">
              ·
            </span>
            <span className="text-site-ink-muted">{article.readTime}</span>
          </p>

          <h1 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,2.95rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-site-ink text-balance">
            {article.title}
          </h1>

          <p className="mt-4 max-w-[66ch] text-[16px] leading-[1.65] text-site-ink-2 sm:text-[18px]">
            {article.excerpt}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-site-border pt-5">
            <div>
              <p className="text-[14px] font-semibold text-site-ink">
                {article.author}
              </p>
              <p className="text-[12.5px] text-site-ink-muted">
                {article.authorRole}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <CopyActionButton
                value={articleUrl}
                buttonLabel="Copy link"
                toastLabel="Article link copied"
                className="bg-[#FAF7F0]"
              />

              <div
                role="group"
                aria-label="Adjust article reading text size"
                className="inline-flex items-center rounded-full border border-site-border bg-[#FAF7F0] p-0.5 text-[11.5px] font-semibold"
              >
                {(['sm', 'md', 'lg'] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontScale(size)}
                    aria-pressed={fontScale === size}
                    className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                      fontScale === size
                        ? 'bg-site-primary text-white'
                        : 'text-site-ink-muted hover:text-site-ink'
                    }`}
                  >
                    {size === 'sm' ? 'A-' : size === 'md' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-[22px] border border-site-border bg-site-surface">
            <EditorialImage
              src={article.image}
              alt={article.imageAlt}
              fallbackTitle={article.title}
              priority
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Centered Editorial Reading Column */}
        <div className="mx-auto mt-9 max-w-[760px] sm:mt-11">
          {/* Warm Ivory Key Takeaways Box */}
          <div className="rounded-[22px] border border-site-border bg-[#FAF7F0] p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                Key takeaways
              </p>
              <CopyActionButton
                value={`${article.title}\n\nKey takeaways:\n${article.keyTakeaways
                  .map((item) => `- ${item}`)
                  .join('\n')}`}
                buttonLabel="Copy takeaways"
                toastLabel="Key takeaways copied"
                className="bg-white"
              />
            </div>
            <ul className="mt-3.5 space-y-2.5 text-[15px] leading-[1.6] text-site-ink">
              {article.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-site-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Structured Reading Sections */}
          <div className="mt-10 space-y-9 sm:mt-12 sm:space-y-11">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-[clamp(1.35rem,2.2vw,1.72rem)] font-semibold leading-[1.24] tracking-[-0.02em] text-site-ink">
                  {section.heading}
                </h2>
                <div className="mt-3.5 space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className={`${paragraphClass} text-site-ink-2`}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Bottom Article Action Strip */}
          <div className="mt-12 flex flex-col gap-4 rounded-[22px] border border-site-border bg-[#FAF7F0] p-6 sm:mt-14 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-site-border bg-white px-5 py-2.5 text-[13.5px] font-semibold text-site-ink whitespace-nowrap transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to all insights</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onSelectContactAction(
                  'vr-demo',
                  `Insights Inquiry: ${article.title}`
                )
              }
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-2.5 text-[14px] font-semibold text-site-ink whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFD35C] cursor-pointer"
            >
              <span>Book a free VR demo</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </article>

      {/* Related Insights Warm Ivory Card */}
      <section className="overflow-clip rounded-[24px] bg-[#FAF7F0] py-12 sm:rounded-[32px] sm:py-16">
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.7rem,2.8vw,2.35rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink">
              Continue{' '}
              <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
                reading.
              </em>
            </h2>

            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-site-primary hover:text-site-ink cursor-pointer"
            >
              <span>View all guides</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            {relatedArticles.map((related) => (
              <article
                key={related.id}
                className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-site-border bg-white shadow-[0_14px_36px_-26px_rgba(17,24,74,0.14)] transition-colors duration-200 hover:border-site-primary/35"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openArticle(related.id)}
                    className="block aspect-[16/10] w-full overflow-hidden bg-site-surface text-left cursor-pointer"
                  >
                    <EditorialImage
                      src={related.image}
                      alt={related.imageAlt}
                      fallbackTitle={related.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                    />
                  </button>

                  <div className="p-6">
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
                      <span>{related.category}</span>
                      <span aria-hidden="true" className="text-site-ink-subtle">
                        ·
                      </span>
                      <span className="text-site-ink-muted">
                        {related.readTime}
                      </span>
                    </p>

                    <h3 className="mt-3 font-display text-[19px] font-semibold leading-[1.28] tracking-[-0.02em] text-site-ink sm:text-[20px]">
                      <button
                        type="button"
                        onClick={() => openArticle(related.id)}
                        className="text-left transition-colors hover:text-site-primary cursor-pointer"
                      >
                        {related.title}
                      </button>
                    </h3>

                    <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-site-ink-2">
                      {related.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-site-border px-6 py-4">
                  <span className="truncate text-[12.5px] font-medium text-site-ink-muted">
                    {related.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => openArticle(related.id)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-site-primary whitespace-nowrap shrink-0 transition-colors hover:text-site-ink cursor-pointer"
                  >
                    <span>Read</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Locked Serenity-Style Woven Linen Cobalt Closing CTA Card */}
      <div className="w-full">
        <EditorialClosingCtaCard
          buttonLabel="Book a free VR demo"
          onAction={() =>
            onSelectContactAction(
              'vr-demo',
              `Insights Inquiry: ${article.title}`
            )
          }
        />
      </div>

      {/* Bottom: Explore Care Settings Bar */}
      <div className="overflow-clip rounded-[24px] bg-white py-8 sm:rounded-[32px] sm:py-10">
        <div className="mx-auto flex max-w-[1260px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-ink-muted">
            Explore care settings
          </p>
          <div className="flex flex-wrap gap-2">
            {CARE_SETTING_LINKS.map((setting) => (
              <button
                key={setting.route}
                type="button"
                onClick={() => onNavigate(setting.route)}
                className="inline-flex items-center gap-1.5 rounded-full border border-site-border bg-white px-4 py-2 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
              >
                <span>{setting.label}</span>
                <ArrowUpRight className="h-3 w-3 text-site-ink-subtle" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
