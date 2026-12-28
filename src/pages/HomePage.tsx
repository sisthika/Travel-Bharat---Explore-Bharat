import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Box, Compass, Search, Sparkles } from 'lucide-react';
import {
  HOME_FEATURED_LANDMARKS,
  HOME_SPOTLIGHT_REGIONS,
  HOME_THEMATIC_PILLARS,
  REGIONS,
  STITCH_IMAGES,
  type TravelCategory,
} from '../data/atlas';
import { buildHref, type RouteState } from '../lib/router';
import { SafeImage } from '../components/SafeImage';
import type { MonumentId } from '../components/MonumentShowcase3D';

interface HomePageProps {
  onNavigate: (route: RouteState, scrollToId?: string) => void;
  onOpen3D: (monument: MonumentId) => void;
}

export function HomePage({ onNavigate, onOpen3D }: HomePageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | TravelCategory>('all');
  const [hasSearched, setHasSearched] = useState(false);
  const [semanticMode, setSemanticMode] = useState(false);
  const [semanticResults, setSemanticResults] = useState<Array<{ slug: string; score: number }> | null>(null);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);

  const trimmedQuery = query.trim().toLowerCase();
  const scoreMap: Record<string, number> = {};
  if (semanticResults) {
    for (const item of semanticResults) scoreMap[item.slug] = item.score;
  }

  const matches = semanticMode && semanticResults
    ? REGIONS.filter(
        (r) => scoreMap[r.slug] !== undefined && (category === 'all' || r.categories.includes(category)),
      ).sort((a, b) => (scoreMap[b.slug] ?? 0) - (scoreMap[a.slug] ?? 0))
    : REGIONS.filter((r) => {
        const textMatch =
          !trimmedQuery ||
          r.name.toLowerCase().includes(trimmedQuery) ||
          r.highlight.toLowerCase().includes(trimmedQuery) ||
          r.capital.toLowerCase().includes(trimmedQuery) ||
          r.cities.some((c) => c.toLowerCase().includes(trimmedQuery)) ||
          r.search.toLowerCase().includes(trimmedQuery);
        const catMatch = category === 'all' || r.categories.includes(category);
        return textMatch && catMatch;
      });

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setHasSearched(true);
    setSemanticError(null);
    if (semanticMode) {
      const q = query.trim();
      if (q.length < 2) {
        setSemanticError('Enter at least 2 characters for smart semantic search.');
        return;
      }
      setSemanticLoading(true);
      try {
        const res = await fetch('/api/search/semantic', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q }),
        });
        const data = (await res.json()) as {
          results?: Array<{ slug: string; score: number }>;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || 'Semantic search failed.');
        setSemanticResults(data.results ?? []);
      } catch (err) {
        setSemanticError(err instanceof Error ? err.message : 'Unable to run semantic search.');
        setSemanticResults(null);
      } finally {
        setSemanticLoading(false);
      }
    }
  };

  const handleClear = () => {
    setQuery('');
    setCategory('all');
    setHasSearched(false);
    setSemanticResults(null);
    setSemanticError(null);
  };

  return (
    <>
      {/* 1. Cinematic Taj Mahal Hero Section */}
      <section className="relative bg-primary text-on-primary overflow-hidden">
        <div className="relative min-h-[540px] lg:min-h-[640px] flex items-end">
          <SafeImage
            src={STITCH_IMAGES['taj_mahal_hero.jpg']}
            alt="Taj Mahal in Agra bathed in golden sunrise light"
            fallbackLabel="Taj Mahal, Agra"
            priority
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/80 to-primary/45"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="max-w-3xl flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-antique-gold inline-block" aria-hidden="true" />
                <span className="font-label text-[12px] font-semibold tracking-[0.6px] text-on-primary">
                  28 States &amp; 8 Union Territories
                </span>
              </div>
              <h1 className="font-headline text-[36px] leading-[1.12] sm:text-[48px] lg:text-[56px] font-semibold tracking-[-0.02em] text-on-primary text-balance">
                Discover the Soul of Incredible India.
              </h1>
              <p className="font-body text-[17px] leading-[1.6] text-warm-cream max-w-[62ch]">
                An editorial atlas across snow-bound Himalayan passes, sandstone desert citadels, emerald backwaters, and living temple towns.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={buildHref({ page: 'explore' })}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate({ page: 'explore' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-antique-gold text-on-surface font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-warm-cream"
                >
                  <span>Explore All 36 Regions</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#featured-destinations"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('featured-destinations')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm border border-warm-cream text-on-primary font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-on-primary/10"
                >
                  <span>Featured Landmarks</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpen3D('taj-mahal')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm border border-antique-gold/70 bg-primary/40 text-antique-gold font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-on-primary/10 cursor-pointer"
                >
                  <Box className="w-4 h-4" aria-hidden="true" />
                  <span>Explore in 3D</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search Destinations Section */}
      <section aria-labelledby="search-heading" className="bg-surface-container border-b border-outline-variant py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-sm p-6 lg:p-8">
            <form onSubmit={(e) => void handleSearch(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div className="lg:col-span-6">
                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center justify-between gap-2">
                    <span id="search-heading" className="font-label text-[12px] font-semibold tracking-[0.4px] text-on-surface-variant">
                      Search Destinations, States, or Cities
                    </span>
                    <button
                      type="button"
                      aria-pressed={semanticMode}
                      onClick={() => {
                        setSemanticMode((prev) => !prev);
                        setSemanticError(null);
                      }}
                      className={`inline-flex items-center gap-1 font-label text-[11px] font-semibold cursor-pointer ${
                        semanticMode ? 'text-primary underline' : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>{semanticMode ? 'Smart Semantic: On' : 'Try Smart Semantic'}</span>
                    </button>
                  </span>
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={
                        semanticMode
                          ? 'Try "snowy monasteries and high mountain passes" or "calm coastal spice towns"...'
                          : 'Try Jaipur, Kerala backwaters, Konark, or Ladakh...'
                      }
                      className="w-full pl-10 pr-4 py-3 rounded-sm border border-outline bg-surface text-[15px] text-on-surface placeholder:text-on-surface-variant/80 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </label>
              </div>
              <div className="lg:col-span-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-on-surface-variant">
                    Category
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as 'all' | TravelCategory)}
                    className="w-full px-3.5 py-3 rounded-sm border border-outline bg-surface text-[15px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">All Categories</option>
                    <option value="Heritage">Heritage</option>
                    <option value="Nature">Nature</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Religious">Religious</option>
                  </select>
                </label>
              </div>
              <div className="lg:col-span-3">
                <button
                  type="submit"
                  disabled={semanticLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-on-primary-container cursor-pointer disabled:opacity-60"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>{semanticLoading ? 'Ranking...' : 'Search Atlas'}</span>
                </button>
              </div>
            </form>

            {semanticError && (
              <p className="mt-3 text-[13px] font-label text-primary">{semanticError}</p>
            )}

            {hasSearched && (
              <div className="mt-6 pt-6 border-t border-outline-variant">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-primary font-tabular">
                    Matching Regions ({matches.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="font-label text-[12px] font-semibold text-on-surface-variant hover:text-primary underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>

                {matches.length === 0 ? (
                  <p className="py-3 text-[15px] text-on-surface-variant">
                    No matching regions found.{' '}
                    <a
                      href={buildHref({ page: 'explore' })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({ page: 'explore' });
                      }}
                      className="text-primary underline font-semibold"
                    >
                      Browse all 36 regions on Explore India
                    </a>
                    .
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {matches.slice(0, 4).map((r) => (
                      <a
                        key={r.slug}
                        href={buildHref({ page: 'dossier', region: r.slug })}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate({ page: 'dossier', region: r.slug });
                        }}
                        className="block p-4 rounded-sm border border-outline-variant bg-surface hover:border-primary transition-colors duration-150"
                      >
                        <div className="font-label text-[12px] font-medium text-tertiary">
                          {r.type} · {r.zone}
                        </div>
                        <div className="font-headline text-[20px] font-medium text-on-surface mt-1 leading-snug">
                          {r.name}
                        </div>
                        <div className="font-body text-[13px] text-on-surface-variant mt-1">
                          {r.highlight}
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {matches.length > 4 && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'explore', q: query.trim() || undefined, cat: category })}
                      className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <span>View all {matches.length} results in Explore India</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Explore India by State (Regional Index Strip) */}
      <section aria-labelledby="states-strip-heading" className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-outline-variant">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-tertiary">
                Geographic Compendium
              </span>
              <h2 id="states-strip-heading" className="font-headline text-[28px] md:text-[36px] leading-[1.2] font-medium text-on-surface text-balance">
                Explore India by State &amp; Union Territory
              </h2>
            </div>
            <a
              href={buildHref({ page: 'explore' })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate({ page: 'explore' });
              }}
              className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View Interactive Map &amp; All 36 Regions</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOME_SPOTLIGHT_REGIONS.map((item) => (
              <a
                key={item.slug}
                href={buildHref({ page: 'dossier', region: item.slug })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'dossier', region: item.slug });
                }}
                className="group bg-surface-container-lowest border border-outline-variant rounded-sm p-6 flex flex-col justify-between gap-5 transition-colors duration-150 hover:border-primary"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-headline text-[22px] font-medium text-on-surface group-hover:text-primary transition-colors">
                      {item.name}
                    </h3>
                    <span className={`font-label text-[12px] font-semibold ${item.tone === 'tertiary' ? 'text-tertiary' : 'text-secondary'}`}>
                      {item.label}
                    </span>
                  </div>
                  <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant">
                    {item.summary}
                  </p>
                </div>
                <span className="font-label text-[13px] font-semibold text-primary inline-flex items-center gap-1">
                  Open Dossier
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Destinations */}
      <section id="featured-destinations" aria-labelledby="featured-heading" className="py-16 bg-surface-container border-y border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5 mb-8">
            <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
              Curated Landmarks
            </span>
            <h2 id="featured-heading" className="font-headline text-[28px] md:text-[36px] leading-[1.2] font-medium text-on-surface text-balance">
              Iconic Destinations Across the Subcontinent
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {HOME_FEATURED_LANDMARKS.map((landmark) => (
              <a
                key={landmark.title}
                href={buildHref({ page: 'dossier', region: landmark.slug })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'dossier', region: landmark.slug });
                }}
                className="group bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col h-full transition-colors duration-150 hover:border-primary"
              >
                <div className="aspect-[4/3] overflow-hidden bg-surface-container-high">
                  <SafeImage
                    src={landmark.image}
                    alt={landmark.alt}
                    fallbackLabel={landmark.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2 flex-1">
                  <span className={`font-label text-[12px] font-semibold ${landmark.tone === 'tertiary' ? 'text-tertiary' : 'text-secondary'}`}>
                    {landmark.location}
                  </span>
                  <h3 className="font-headline text-[22px] leading-snug font-medium text-on-surface group-hover:text-primary transition-colors">
                    {landmark.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant">
                    {landmark.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Heritage, Nature, Adventure & Religious Categories */}
      <section aria-labelledby="categories-heading" className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-tertiary">
                Thematic Journeys
              </span>
              <h2 id="categories-heading" className="font-headline text-[28px] md:text-[36px] leading-[1.2] font-medium text-on-surface text-balance">
                Four Ways to Experience Bharat
              </h2>
            </div>
            <a
              href={buildHref({ page: 'categories' })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate({ page: 'categories' });
              }}
              className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>All 16 Curated Sites</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {HOME_THEMATIC_PILLARS.map((pillar) => (
              <a
                key={pillar.theme}
                href={buildHref({ page: 'categories', theme: pillar.theme })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'categories', theme: pillar.theme });
                }}
                className="group border border-outline-variant bg-surface-container-lowest rounded-sm overflow-hidden flex flex-col h-full hover:border-primary transition-colors duration-150"
              >
                <div className="aspect-[4/3] overflow-hidden bg-surface-container-high">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.alt}
                    fallbackLabel={pillar.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col gap-1.5 flex-1">
                  <span
                    className={`font-label text-[12px] font-semibold ${
                      pillar.tone === 'primary'
                        ? 'text-primary'
                        : pillar.tone === 'secondary'
                          ? 'text-secondary'
                          : 'text-tertiary'
                    }`}
                  >
                    {pillar.kicker}
                  </span>
                  <h3 className="font-headline text-[21px] leading-snug font-medium text-on-surface group-hover:text-primary transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[1.55] text-on-surface-variant">
                    {pillar.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Cultural Highlights & Featured Travel Stories */}
      <section aria-labelledby="culture-heading" className="py-16 bg-surface-container border-t border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-16">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-outline-variant bg-surface-container-high">
                <SafeImage
                  src={STITCH_IMAGES['indian_craft_textile.jpg']}
                  alt="Traditional Indian handloom silk weaving in deep burgundy and antique gold"
                  fallbackLabel="Indian Handloom Craft"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
                Cultural Highlights
              </span>
              <h2 id="culture-heading" className="font-headline text-[28px] md:text-[36px] leading-[1.2] font-medium text-on-surface text-balance">
                Living Craft, Classical Music &amp; Regional Kitchens
              </h2>
              <p className="font-body text-[17px] leading-[1.65] text-on-surface-variant max-w-[60ch]">
                Every Indian state carries its own loom, culinary grammar, and festival calendar—from Banarasi brocades and Chettinad spice courtyards to Manipuri Raas Leela and Bastar bell-metal casting.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-5 border-t border-outline-variant">
                <div>
                  <p className="font-headline text-[30px] leading-none font-medium text-primary font-tabular">22+</p>
                  <p className="font-body text-[13px] text-on-surface-variant mt-1.5">
                    Scheduled classical &amp; regional languages
                  </p>
                </div>
                <div>
                  <p className="font-headline text-[30px] leading-none font-medium text-primary font-tabular">42</p>
                  <p className="font-body text-[13px] text-on-surface-variant mt-1.5">
                    UNESCO World Heritage Sites
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Featured Travel Stories */}
          <div className="pt-10 border-t border-outline-variant">
            <div className="flex items-baseline justify-between gap-4 mb-6">
              <h3 className="font-headline text-[28px] font-medium text-on-surface">Featured Travel Stories</h3>
              <a
                href={buildHref({ page: 'stories' })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'stories' });
                }}
                className="font-label text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                All Travel Stories →
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  meta: 'Uttar Pradesh · Essay',
                  tone: 'text-tertiary',
                  title: 'Dawn Along the Dashashwamedh Steps',
                  excerpt: "Before the river mist lifts in Varanasi, brass bells, conch shells, and wooden oars set the city's oldest rhythm.",
                  slug: 'uttar-pradesh',
                  dossier: 'UP Dossier',
                  dossierTone: 'text-secondary',
                },
                {
                  meta: 'Karnataka · Essay',
                  tone: 'text-secondary',
                  title: 'Granite & Silence in Vijayanagara',
                  excerpt: 'Walking the Tungabhadra boulders of Hampi where musical pillars and ruined bazaars still catch the monsoon wind.',
                  slug: 'karnataka',
                  dossier: 'Karnataka Dossier',
                  dossierTone: 'text-secondary',
                },
                {
                  meta: 'Assam · Field Note',
                  tone: 'text-tertiary',
                  title: 'Mist Over the Brahmaputra Floodplains',
                  excerpt: "Tracking greater one-horned rhinos at daybreak across Kaziranga's tall elephant grass and riverine beels.",
                  slug: 'assam',
                  dossier: 'Assam Dossier',
                  dossierTone: 'text-secondary',
                },
              ].map((story) => (
                <article
                  key={story.title}
                  className="bg-surface-container-lowest border border-outline-variant rounded-sm p-6 flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-col gap-2">
                    <span className={`font-label text-[12px] font-semibold ${story.tone}`}>{story.meta}</span>
                    <h4 className="font-headline text-[21px] leading-snug font-medium text-on-surface">
                      <a
                        href={buildHref({ page: 'stories' })}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate({ page: 'stories' });
                        }}
                        className="hover:text-primary transition-colors"
                      >
                        {story.title}
                      </a>
                    </h4>
                    <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant">{story.excerpt}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-outline-variant/60">
                    <a
                      href={buildHref({ page: 'stories' })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({ page: 'stories' });
                      }}
                      className="font-label text-[13px] font-semibold text-primary hover:underline"
                    >
                      Read Dispatch →
                    </a>
                    <a
                      href={buildHref({ page: 'dossier', region: story.slug })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({ page: 'dossier', region: story.slug });
                      }}
                      className={`font-label text-[12px] font-semibold ${story.dossierTone} hover:underline`}
                    >
                      {story.dossier}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
