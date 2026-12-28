import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, ExternalLink } from 'lucide-react';
import { CATEGORY_LANDMARKS } from '../data/atlas';
import { buildHref, type RouteState } from '../lib/router';
import { useFirebase } from '../components/FirebaseProvider';
import { SafeImage } from '../components/SafeImage';

interface CategoriesPageProps {
  initialTheme?: string;
  onNavigate: (route: RouteState) => void;
}

type ThemeKey = 'all' | 'heritage' | 'nature' | 'adventure' | 'religious';
const VALID_THEMES = new Set<ThemeKey>(['all', 'heritage', 'nature', 'adventure', 'religious']);

const THEME_TABS: Array<{ id: ThemeKey; label: string }> = [
  { id: 'all', label: 'All Themes (16)' },
  { id: 'heritage', label: 'Heritage (4)' },
  { id: 'nature', label: 'Nature (4)' },
  { id: 'adventure', label: 'Adventure (4)' },
  { id: 'religious', label: 'Religious (4)' },
];

export function CategoriesPage({ initialTheme, onNavigate }: CategoriesPageProps) {
  const { isFavorited, toggleFavorite } = useFirebase();
  const [theme, setTheme] = useState<ThemeKey>(
    initialTheme && VALID_THEMES.has(initialTheme.toLowerCase() as ThemeKey)
      ? (initialTheme.toLowerCase() as ThemeKey)
      : 'all',
  );

  useEffect(() => {
    if (initialTheme && VALID_THEMES.has(initialTheme.toLowerCase() as ThemeKey)) {
      setTheme(initialTheme.toLowerCase() as ThemeKey);
    }
  }, [initialTheme]);

  const visible = CATEGORY_LANDMARKS.filter((c) => theme === 'all' || c.theme === theme);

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
            Curated Thematic Atlas
          </span>
        </div>
      </div>

      {/* Editorial Hero & Theme Tabs */}
      <section className="bg-surface-container border-b border-outline-variant py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="max-w-3xl flex flex-col gap-3">
            <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
              Thematic Journeys
            </span>
            <h1 className="font-headline text-[32px] leading-[1.15] md:text-[48px] font-semibold tracking-[-0.02em] text-on-surface text-balance">
              Heritage, Nature, Adventure &amp; Sacred India
            </h1>
            <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant max-w-[65ch]">
              Browse India&apos;s defining travel pillars across states and Union Territories. Open any state dossier for full regional context or launch Google Maps directly for each landmark.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter destinations by category">
            {THEME_TABS.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTheme(t.id)}
                  className={`px-4 py-2 rounded-sm font-label text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border ${
                    active
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Destinations Grid */}
      <section className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <p className="font-body text-[15px] text-on-surface-variant font-tabular">
              {theme === 'all'
                ? `Showing ${visible.length} curated landmarks across 4 themes`
                : `Showing ${visible.length} landmarks in ${theme.charAt(0).toUpperCase() + theme.slice(1)}`}
            </p>
            <a
              href={buildHref({ page: 'explore' })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate({ page: 'explore' });
              }}
              className="font-label text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
            >
              Browse all 36 regions →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {visible.map((card) => (
              <article
                key={card.title}
                className="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col h-full hover:border-primary/60 transition-colors duration-150"
              >
                <div className="aspect-[16/10] bg-surface-container-high overflow-hidden">
                  <SafeImage
                    src={card.image}
                    alt={card.alt}
                    fallbackLabel={card.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center gap-2 font-label text-[12px]">
                    <span
                      className={`font-semibold ${
                        card.accent === 'primary'
                          ? 'text-primary'
                          : card.accent === 'secondary'
                            ? 'text-secondary'
                            : 'text-tertiary'
                      }`}
                    >
                      {card.themeLabel}
                    </span>
                    <span aria-hidden="true" className="text-outline-variant">·</span>
                    <span className="text-on-surface-variant">{card.state}</span>
                  </div>
                  <h2 className="font-headline text-[21px] leading-snug font-medium text-on-surface">
                    {card.title}
                  </h2>
                  <p className="font-body text-[14px] leading-[1.55] text-on-surface-variant flex-1">
                    {card.description}
                  </p>
                  <div className="pt-3.5 border-t border-outline-variant flex items-center justify-between gap-2">
                    <a
                      href={buildHref({ page: 'dossier', region: card.regionSlug })}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate({ page: 'dossier', region: card.regionSlug });
                      }}
                      className="font-label text-[12px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      State Dossier
                    </a>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={
                          isFavorited('landmark', card.title)
                            ? `Remove ${card.title} from saved`
                            : `Save ${card.title}`
                        }
                        onClick={() =>
                          void toggleFavorite({
                            itemType: 'landmark',
                            itemId: card.title,
                            title: card.title,
                            subtitle: `${card.themeLabel} · ${card.state}`,
                            regionSlug: card.regionSlug,
                            image: card.image,
                          })
                        }
                        className={`inline-flex items-center gap-1 font-label text-[12px] font-semibold cursor-pointer ${
                          isFavorited('landmark', card.title)
                            ? 'text-primary'
                            : 'text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isFavorited('landmark', card.title) ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      <a
                        href={card.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-tertiary hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Maps</span>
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
    </>
  );
}
