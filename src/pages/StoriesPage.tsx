import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ExternalLink, MapPin, X } from 'lucide-react';
import { LEAD_STORY, TRAVEL_STORIES, type TravelStory } from '../data/atlas';
import { buildHref, type RouteState } from '../lib/router';
import { useFirebase } from '../components/FirebaseProvider';
import { SafeImage } from '../components/SafeImage';

interface StoriesPageProps {
  onNavigate: (route: RouteState) => void;
}

type StoryCat = 'all' | 'heritage' | 'wilderness' | 'craft';

const STORY_TABS: Array<{ id: StoryCat; label: string }> = [
  { id: 'all', label: 'All (6)' },
  { id: 'heritage', label: 'Heritage (2)' },
  { id: 'wilderness', label: 'Wilderness (2)' },
  { id: 'craft', label: 'Living Craft (2)' },
];

export function StoriesPage({ onNavigate }: StoriesPageProps) {
  const { isFavorited, toggleFavorite } = useFirebase();
  const [cat, setCat] = useState<StoryCat>('all');
  const [activeStory, setActiveStory] = useState<TravelStory | null>(null);

  const visibleStories = TRAVEL_STORIES.filter((s) => cat === 'all' || s.category === cat);

  return (
    <>
      {/* Top Contextual Bar */}
      <div className="bg-surface-container-low border-b border-outline-variant py-3.5">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <a
            href={buildHref({ page: 'home' })}
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ page: 'home' });
            }}
            className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
          <span className="font-label text-[12px] font-medium text-on-surface-variant whitespace-nowrap">
            Editorial Monograph
          </span>
        </div>
      </div>

      {/* Lead Essay Hero */}
      <section className="bg-surface-container border-b border-outline-variant py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 font-label text-[12px]">
              <span className="font-semibold text-primary">Lead Essay</span>
              <span aria-hidden="true" className="text-outline-variant">·</span>
              <span className="font-medium text-tertiary">{LEAD_STORY.kicker}</span>
              <span aria-hidden="true" className="text-outline-variant">·</span>
              <span className="text-on-surface-variant">{LEAD_STORY.readTime}</span>
            </div>
            <h1 className="font-headline text-[32px] leading-[1.15] md:text-[48px] font-semibold tracking-[-0.02em] text-on-surface text-balance">
              {LEAD_STORY.title}
            </h1>
            <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant max-w-[58ch]">
              {LEAD_STORY.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveStory(LEAD_STORY)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Read Full Essay</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={buildHref({ page: 'dossier', region: LEAD_STORY.regionSlug })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'dossier', region: LEAD_STORY.regionSlug });
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm border border-outline bg-surface-container-lowest text-primary font-label text-[13px] font-semibold hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0"
              >
                <span>{LEAD_STORY.dossierLabel}</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  void toggleFavorite({
                    itemType: 'story',
                    itemId: LEAD_STORY.id,
                    title: LEAD_STORY.title,
                    subtitle: LEAD_STORY.kicker,
                    regionSlug: LEAD_STORY.regionSlug,
                    image: LEAD_STORY.image,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-primary font-label text-[13px] font-semibold hover:border-primary cursor-pointer"
              >
                <Bookmark
                  className={`w-4 h-4 ${isFavorited('story', LEAD_STORY.id) ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorited('story', LEAD_STORY.id) ? 'Saved' : 'Save Essay'}</span>
              </button>
              <a
                href={LEAD_STORY.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm text-tertiary font-label text-[13px] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-sm overflow-hidden border border-outline-variant bg-surface-container-high">
              <SafeImage
                src={LEAD_STORY.image}
                alt={LEAD_STORY.alt}
                fallbackLabel={LEAD_STORY.title}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stories Grid with Category Filter */}
      <section className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant pb-5">
            <div>
              <h2 className="font-headline text-[28px] font-medium text-on-surface">Dispatches Across Bharat</h2>
              <p className="font-body text-[14px] text-on-surface-variant font-tabular">
                Showing {visibleStories.length} editorial {visibleStories.length === 1 ? 'story' : 'stories'} across India
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter travel stories">
              {STORY_TABS.map((t) => {
                const active = cat === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCat(t.id)}
                    className={`px-4 py-1.5 rounded-sm font-label text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      active
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {visibleStories.map((story) => (
              <article
                key={story.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col h-full hover:border-primary/60 transition-colors duration-150"
              >
                <div
                  className="aspect-[16/10] bg-surface-container-high overflow-hidden cursor-pointer"
                  onClick={() => setActiveStory(story)}
                >
                  <SafeImage src={story.image} alt={story.alt} fallbackLabel={story.title} />
                </div>
                <div className="p-6 flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center justify-between gap-2 font-label text-[12px]">
                    <span
                      className={`font-semibold ${
                        story.category === 'heritage'
                          ? 'text-primary'
                          : story.category === 'wilderness'
                            ? 'text-secondary'
                            : 'text-tertiary'
                      }`}
                    >
                      {story.kicker}
                    </span>
                    <span className="text-on-surface-variant whitespace-nowrap">{story.readTime}</span>
                  </div>
                  <h3 className="font-headline text-[22px] leading-snug font-medium text-on-surface">
                    <button
                      type="button"
                      onClick={() => setActiveStory(story)}
                      className="text-left hover:text-primary transition-colors cursor-pointer"
                    >
                      {story.title}
                    </button>
                  </h3>
                  <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant flex-1">
                    {story.excerpt}
                  </p>
                  <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveStory(story)}
                      className="font-label text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      Read Essay →
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={isFavorited('story', story.id) ? `Unsave ${story.title}` : `Save ${story.title}`}
                        onClick={() =>
                          void toggleFavorite({
                            itemType: 'story',
                            itemId: story.id,
                            title: story.title,
                            subtitle: story.kicker,
                            regionSlug: story.regionSlug,
                            image: story.image,
                          })
                        }
                        className={`inline-flex items-center cursor-pointer ${
                          isFavorited('story', story.id)
                            ? 'text-primary'
                            : 'text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isFavorited('story', story.id) ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      <a
                        href={buildHref({ page: 'dossier', region: story.regionSlug })}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate({ page: 'dossier', region: story.regionSlug });
                        }}
                        className="font-label text-[12px] font-semibold text-secondary hover:underline whitespace-nowrap"
                      >
                        {story.dossierLabel}
                      </a>
                      <a
                        href={story.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${story.title} in Google Maps`}
                        className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-tertiary hover:underline whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Essay Reader Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/60 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-reader-title"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="bg-surface border border-outline-variant rounded-sm max-w-2xl w-full max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-surface border-b border-outline-variant">
              <span className="font-label text-[12px] font-semibold text-tertiary">
                {activeStory.kicker} · {activeStory.readTime}
              </span>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close essay reader"
                className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-[16/9] bg-surface-container-high overflow-hidden">
              <SafeImage src={activeStory.image} alt={activeStory.alt} fallbackLabel={activeStory.title} />
            </div>
            <div className="p-6 sm:p-8 flex flex-col gap-5">
              <div>
                <h2 id="story-reader-title" className="font-headline text-[28px] sm:text-[32px] leading-[1.2] font-medium text-on-surface text-balance">
                  {activeStory.title}
                </h2>
                <p className="font-label text-[12px] text-on-surface-variant mt-2">{activeStory.byline}</p>
              </div>
              <div className="flex flex-col gap-4 font-body text-[16px] leading-[1.78] text-on-surface/90 max-w-[65ch]">
                {activeStory.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-[42px] first-letter:font-headline first-letter:font-medium first-letter:text-primary first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.95] first-letter:mt-1'
                        : ''
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="pt-5 border-t border-outline-variant flex flex-wrap items-center justify-between gap-4">
                <a
                  href={buildHref({ page: 'dossier', region: activeStory.regionSlug })}
                  onClick={(e) => {
                    e.preventDefault();
                    const slug = activeStory.regionSlug;
                    setActiveStory(null);
                    onNavigate({ page: 'dossier', region: slug });
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container transition-colors"
                >
                  <span>Open Regional Dossier</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={activeStory.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-tertiary hover:underline"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
