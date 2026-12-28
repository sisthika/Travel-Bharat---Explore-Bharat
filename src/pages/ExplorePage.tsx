import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Map as MapIcon, Search, Sparkles } from 'lucide-react';
import {
  REGIONS,
  ZONES,
  type RegionType,
  type RegionZone,
  type TravelCategory,
} from '../data/atlas';
import { buildHref, type RouteState } from '../lib/router';
import { IndiaGoogleMap } from '../components/IndiaGoogleMap';
import { SafeImage } from '../components/SafeImage';

interface ExplorePageProps {
  initialZone?: string;
  initialQuery?: string;
  initialCat?: string;
  onNavigate: (route: RouteState) => void;
}

const VALID_ZONES = new Set(['all', 'North', 'West', 'Central', 'East', 'Northeast', 'South']);
const VALID_CATS = new Set(['all', 'Heritage', 'Nature', 'Adventure', 'Religious']);

export function ExplorePage({
  initialZone,
  initialQuery,
  initialCat,
  onNavigate,
}: ExplorePageProps) {
  const [zone, setZone] = useState<'all' | RegionZone>(
    initialZone && VALID_ZONES.has(initialZone) ? (initialZone as 'all' | RegionZone) : 'all',
  );
  const [typeFilter, setTypeFilter] = useState<'all' | RegionType>('all');
  const [category, setCategory] = useState<'all' | TravelCategory>(
    initialCat && VALID_CATS.has(initialCat) ? (initialCat as 'all' | TravelCategory) : 'all',
  );
  const [query, setQuery] = useState(initialQuery ?? '');
  const [mapMode, setMapMode] = useState<'svg' | 'google'>('svg');
  const [searchMode, setSearchMode] = useState<'keyword' | 'semantic'>('keyword');
  const [semanticRanks, setSemanticRanks] = useState<Array<{ slug: string; score: number }> | null>(null);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);

  useEffect(() => {
    if (initialZone && VALID_ZONES.has(initialZone)) {
      setZone(initialZone as 'all' | RegionZone);
    }
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
    if (initialCat && VALID_CATS.has(initialCat)) {
      setCategory(initialCat as 'all' | TravelCategory);
    }
  }, [initialZone, initialQuery, initialCat]);

  const trimmed = query.trim().toLowerCase();

  const scoreMap = useMemo(() => {
    const out: Record<string, number> = {};
    if (semanticRanks) {
      for (const item of semanticRanks) out[item.slug] = item.score;
    }
    return out;
  }, [semanticRanks]);

  const filteredRegions = useMemo(() => {
    const base = REGIONS.filter((r) => {
      const zoneMatch = zone === 'all' || r.zone === zone;
      const typeMatch = typeFilter === 'all' || r.type === typeFilter;
      const catMatch = category === 'all' || r.categories.includes(category);
      if (searchMode === 'semantic' && semanticRanks) {
        return zoneMatch && typeMatch && catMatch && scoreMap[r.slug] !== undefined;
      }
      const searchMatch =
        !trimmed ||
        r.name.toLowerCase().includes(trimmed) ||
        r.capital.toLowerCase().includes(trimmed) ||
        r.highlight.toLowerCase().includes(trimmed) ||
        r.cities.some((c) => c.toLowerCase().includes(trimmed)) ||
        r.search.toLowerCase().includes(trimmed);
      return zoneMatch && typeMatch && catMatch && searchMatch;
    });

    if (searchMode === 'semantic' && semanticRanks) {
      return [...base].sort((a, b) => (scoreMap[b.slug] ?? 0) - (scoreMap[a.slug] ?? 0));
    }
    return base;
  }, [zone, typeFilter, category, searchMode, semanticRanks, scoreMap, trimmed]);

  const runSemanticSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setSemanticRanks(null);
      setSemanticError('Enter at least 2 characters for semantic search.');
      return;
    }
    setSemanticLoading(true);
    setSemanticError(null);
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
      if (!res.ok) {
        throw new Error(data.error || 'Unable to run semantic search.');
      }
      setSemanticRanks(data.results ?? []);
    } catch (err) {
      setSemanticError(err instanceof Error ? err.message : 'Semantic search failed.');
      setSemanticRanks(null);
    } finally {
      setSemanticLoading(false);
    }
  };

  const handleZoneSelect = (z: 'all' | RegionZone) => {
    setZone((prev) => (prev === z && z !== 'all' ? 'all' : z));
  };

  const resetFilters = () => {
    setZone('all');
    setTypeFilter('all');
    setCategory('all');
    setQuery('');
    setSemanticRanks(null);
    setSemanticError(null);
  };

  const mapStatusLabel =
    zone === 'all'
      ? `Showing All ${REGIONS.length} Regions`
      : `${zone === 'South' ? 'South & Islands' : zone} Zone · ${REGIONS.filter((r) => r.zone === zone).length} Regions`;

  return (
    <>
      {/* Atlas Header + Interactive India Map (SVG Zone Map + Live Google Map Toggle) */}
      <section className="bg-surface-container border-b border-outline-variant py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
                Complete National Directory
              </span>
              <h1 className="font-headline text-[32px] leading-[1.15] md:text-[44px] font-medium tracking-[-0.01em] text-on-surface text-balance">
                Explore All 28 States &amp; 8 Union Territories
              </h1>
              <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant max-w-[54ch]">
                Switch between the editorial zone map and live Google Maps, or use smart semantic search to discover regions by mood, terrain, or craft.
              </p>

              <div className="flex flex-wrap gap-2 pt-2" role="group" aria-label="Filter by geographic zone">
                {ZONES.map((z) => {
                  const active = zone === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleZoneSelect(z.id)}
                      className={`px-4 py-2 rounded-sm font-label text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border ${
                        active
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary'
                      }`}
                    >
                      {z.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-sm p-5 sm:p-6 flex flex-col gap-4">
              <div className="w-full flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-on-surface-variant">
                    {mapMode === 'svg' ? 'Editorial Zone Map' : 'Live Google Map'}
                  </span>
                  <span className="font-label text-[12px] font-semibold text-primary font-tabular">
                    {mapStatusLabel}
                  </span>
                </div>

                <div
                  className="inline-flex rounded-sm border border-outline-variant bg-surface p-1 gap-1"
                  role="group"
                  aria-label="Map display mode"
                >
                  <button
                    type="button"
                    aria-pressed={mapMode === 'svg'}
                    onClick={() => setMapMode('svg')}
                    className={`px-3 py-1.5 rounded-xs font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                      mapMode === 'svg' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    Zone Map
                  </button>
                  <button
                    type="button"
                    aria-pressed={mapMode === 'google'}
                    onClick={() => setMapMode('google')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                      mapMode === 'google' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Google Map</span>
                  </button>
                </div>
              </div>

              {mapMode === 'svg' ? (
                <div className="flex justify-center py-2">
                  <svg
                    viewBox="0 0 440 460"
                    className="w-full max-w-[360px] h-auto"
                    role="img"
                    aria-label="Interactive regional map of India"
                  >
                    <path
                      d="M148,22 L195,18 L225,44 L218,86 L252,115 L238,155 L178,162 L145,138 L128,95 L138,52 Z"
                      data-active={zone === 'North'}
                      onClick={() => handleZoneSelect('North')}
                      className="map-zone"
                      fill="#8299AC"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M128,138 L175,162 L166,225 L155,275 L122,265 L92,225 L68,185 L95,152 Z"
                      data-active={zone === 'West'}
                      onClick={() => handleZoneSelect('West')}
                      className="map-zone"
                      fill="#D4AF37"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M175,162 L238,155 L268,188 L248,236 L195,244 L166,225 Z"
                      data-active={zone === 'Central'}
                      onClick={() => handleZoneSelect('Central')}
                      className="map-zone"
                      fill="#B65977"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M238,155 L302,150 L318,195 L286,252 L248,236 L268,188 Z"
                      data-active={zone === 'East'}
                      onClick={() => handleZoneSelect('East')}
                      className="map-zone"
                      fill="#7D94A6"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M312,135 L368,112 L408,138 L392,188 L352,202 L322,175 Z"
                      data-active={zone === 'Northeast'}
                      onClick={() => handleZoneSelect('Northeast')}
                      className="map-zone"
                      fill="#98415E"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M155,275 L195,244 L248,236 L286,252 L245,330 L205,405 L182,425 L152,365 L135,310 Z"
                      data-active={zone === 'South'}
                      onClick={() => handleZoneSelect('South')}
                      className="map-zone"
                      fill="#4B6172"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="104"
                      cy="382"
                      r="10"
                      data-active={zone === 'South'}
                      onClick={() => handleZoneSelect('South')}
                      className="map-zone"
                      fill="#4B6172"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="352"
                      y="345"
                      width="14"
                      height="46"
                      rx="4"
                      data-active={zone === 'South'}
                      onClick={() => handleZoneSelect('South')}
                      className="map-zone"
                      fill="#4B6172"
                      stroke="#FAF7F1"
                      strokeWidth="1.5"
                    />
                    <text x="172" y="98" fill="#FFFFFF" fontSize="11" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      North
                    </text>
                    <text x="108" y="205" fill={zone === 'West' ? '#FFFFFF' : '#1F1B13'} fontSize="11" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      West
                    </text>
                    <text x="195" y="204" fill="#FFFFFF" fontSize="11" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      Central
                    </text>
                    <text x="268" y="198" fill="#FFFFFF" fontSize="11" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      East
                    </text>
                    <text x="334" y="162" fill="#FFFFFF" fontSize="10" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      Northeast
                    </text>
                    <text x="192" y="325" fill="#FFFFFF" fontSize="11" fontFamily="Instrument Sans, sans-serif" fontWeight="600" pointerEvents="none">
                      South
                    </text>
                  </svg>
                </div>
              ) : (
                <IndiaGoogleMap
                  regions={filteredRegions.length > 0 ? filteredRegions : REGIONS}
                  heightClass="h-[380px]"
                  onSelectRegion={(regionSlug) => onNavigate({ page: 'dossier', region: regionSlug })}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters Bar */}
      <section className="bg-surface border-b border-outline-variant py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <form
              onSubmit={(e) => {
                if (searchMode === 'semantic') {
                  void runSemanticSearch(e);
                } else {
                  e.preventDefault();
                }
              }}
              className="flex-1 max-w-xl flex flex-wrap sm:flex-nowrap items-center gap-2"
            >
              <label className="relative flex items-center flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (e.target.value.trim() === '') setSemanticRanks(null);
                  }}
                  placeholder={
                    searchMode === 'semantic'
                      ? 'Try "quiet misty tea hills" or "desert forts & silk"...'
                      : 'Search state, city, or destination...'
                  }
                  className="w-full pl-10 pr-4 py-2.5 rounded-sm border border-outline bg-surface-container-lowest text-[15px] text-on-surface placeholder:text-on-surface-variant/80 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <div className="inline-flex rounded-sm border border-outline-variant bg-surface-container-lowest p-1 gap-1 shrink-0">
                <button
                  type="button"
                  aria-pressed={searchMode === 'keyword'}
                  onClick={() => {
                    setSearchMode('keyword');
                    setSemanticError(null);
                  }}
                  className={`px-2.5 py-1.5 rounded-xs font-label text-[12px] font-semibold cursor-pointer ${
                    searchMode === 'keyword' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  Keyword
                </button>
                <button
                  type="button"
                  aria-pressed={searchMode === 'semantic'}
                  onClick={() => setSearchMode('semantic')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xs font-label text-[12px] font-semibold cursor-pointer ${
                    searchMode === 'semantic' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Semantic</span>
                </button>
              </div>

              {searchMode === 'semantic' && (
                <button
                  type="submit"
                  disabled={semanticLoading}
                  className="px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[12px] font-semibold whitespace-nowrap shrink-0 hover:bg-on-primary-container cursor-pointer disabled:opacity-60"
                >
                  {semanticLoading ? 'Ranking...' : 'Rank'}
                </button>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-sm border border-outline-variant bg-surface-container-lowest p-1 gap-1" role="group" aria-label="Region type">
                {([
                  { id: 'all', label: 'All (36)' },
                  { id: 'State', label: 'States (28)' },
                  { id: 'Union Territory', label: 'UTs (8)' },
                ] as const).map((t) => {
                  const active = typeFilter === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTypeFilter(t.id)}
                      className={`px-3 py-1.5 rounded-xs font-label text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Destination category">
                {(['all', 'Heritage', 'Nature', 'Adventure', 'Religious'] as const).map((c) => {
                  const active = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(c)}
                      className={`px-3 py-1.5 rounded-sm border font-label text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary'
                      }`}
                    >
                      {c === 'all' ? 'All Categories' : c}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {semanticError && (
            <p className="text-[13px] font-label text-primary">{semanticError}</p>
          )}
        </div>
      </section>

      {/* 36 Regions Directory Grid */}
      <section className="py-14 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="font-label text-[13px] font-semibold text-on-surface-variant font-tabular">
              Showing {filteredRegions.length} of {REGIONS.length} regions
              {searchMode === 'semantic' && semanticRanks ? ' · ranked by semantic match' : ''}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="font-label text-[12px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset all filters
            </button>
          </div>

          {filteredRegions.length === 0 ? (
            <div className="border border-outline-variant bg-surface-container-lowest rounded-sm p-12 text-center">
              <p className="font-headline text-[22px] text-on-surface">No regions match your current filters.</p>
              <p className="font-body text-[15px] text-on-surface-variant mt-2">
                Try clearing a zone, category, or search term to view all 28 states and 8 union territories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container transition-colors cursor-pointer"
              >
                Show All 36 Regions
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredRegions.map((region) => (
                <a
                  key={region.slug}
                  href={buildHref({ page: 'dossier', region: region.slug })}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate({ page: 'dossier', region: region.slug });
                  }}
                  className="group bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col h-full transition-colors duration-150 hover:border-primary"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-surface-container-high">
                    <SafeImage
                      src={region.image}
                      alt={region.alt}
                      fallbackLabel={region.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 font-label text-[12px] font-medium text-tertiary">
                        <span>
                          {region.type} · {region.zone}
                        </span>
                        {searchMode === 'semantic' && scoreMap[region.slug] !== undefined && (
                          <span className="font-tabular text-primary font-semibold">
                            {Math.round(scoreMap[region.slug] * 100)}% match
                          </span>
                        )}
                      </div>
                      <h2 className="font-headline text-[22px] leading-snug font-medium text-on-surface group-hover:text-primary transition-colors">
                        {region.name}
                      </h2>
                      <p className="font-body text-[15px] text-on-surface-variant">{region.highlight}</p>
                      <p className="font-body text-[13px] text-on-surface-variant/90">
                        Cities: {region.cities.join(', ')}
                      </p>
                    </div>
                    <div className="pt-3.5 border-t border-outline-variant flex items-center justify-between gap-3">
                      <span className="font-label text-[12px] text-on-surface-variant truncate">
                        Capital: {region.capital}
                      </span>
                      <span className="font-label text-[13px] font-semibold text-primary inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                        Open
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
