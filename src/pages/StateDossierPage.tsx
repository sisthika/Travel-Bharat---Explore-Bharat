import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Box,
  CalendarDays,
  Compass,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquarePlus,
  Trash2,
  X,
} from 'lucide-react';
import { getRegionBySlug, REGIONS } from '../data/atlas';
import { buildHref, type RouteState } from '../lib/router';
import {
  useFirebase,
  type CommunityNoteRecord,
  type CommunityTipType,
} from '../components/FirebaseProvider';
import { IndiaGoogleMap } from '../components/IndiaGoogleMap';
import { LiveAssistantWidget } from '../components/LiveAssistantWidget';
import type { MonumentId } from '../components/MonumentShowcase3D';
import { SafeImage } from '../components/SafeImage';

interface StateDossierPageProps {
  slug?: string;
  onNavigate: (route: RouteState) => void;
  onOpen3D: (monument: MonumentId) => void;
  onOpenNotebook: () => void;
}

const REGION_TO_MONUMENT: Record<string, MonumentId> = {
  'uttar-pradesh': 'taj-mahal',
  rajasthan: 'hawa-mahal',
  odisha: 'konark-wheel',
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const PACE_LABELS: Record<string, string> = {
  weekend_2_3_days: '2–3 Days (Compact)',
  classic_4_6_days: '4–6 Days (Classic Circuit)',
  deep_7_plus_days: '7+ Days (Deep Exploration)',
  other: 'Flexible Pace',
};

interface LiveTipsResponse {
  slug: string;
  regionName: string;
  focus: string;
  updatedAt: string;
  briefing: string;
  sources: Array<{ url: string; title: string }>;
}

interface TripScoreResponse {
  monthName: string;
  style: string;
  seasonFit: { score: number; max: number; confidence: number; label: string };
  styleMatch: { score: number; max: number; confidence: number; label: string };
  permitProbability: number;
  permitConfidence: number;
  recommendedPace: { choice: string; confidence: number };
}

function renderSafeBriefing(text: string) {
  const lines = text.split(/\r?\n/);
  return (
    <div className="flex flex-col gap-2 text-[14px] leading-relaxed text-on-surface/90">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return null;
        const cleanHeading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
        if (/^#{1,4}\s+/.test(line) || /^(Weather|Festivals\s*&?\s*Events|Permits\s*&?\s*Advisories):?$/i.test(cleanHeading)) {
          return (
            <h4 key={idx} className="font-headline text-[17px] font-medium text-primary pt-2 first:pt-0">
              {cleanHeading.replace(/:$/, '')}
            </h4>
          );
        }
        const strippedBullet = line.replace(/^[-*•]\s+/, '');
        const cleanText = strippedBullet.replace(/\*\*/g, '');
        if (/^[-*•]\s+/.test(line)) {
          return (
            <p key={idx} className="pl-4 relative text-on-surface-variant">
              <span aria-hidden="true" className="absolute left-0 text-antique-gold font-bold">
                ·
              </span>
              {cleanText}
            </p>
          );
        }
        return <p key={idx}>{cleanText}</p>;
      })}
    </div>
  );
}

export function StateDossierPage({
  slug,
  onNavigate,
  onOpen3D,
  onOpenNotebook,
}: StateDossierPageProps) {
  const region = getRegionBySlug(slug || 'rajasthan');
  const nearby = REGIONS.filter((r) => r.zone === region.zone && r.slug !== region.slug).slice(0, 3);
  const monument3D = REGION_TO_MONUMENT[region.slug] ?? null;

  const {
    user,
    signInWithGoogle,
    isFavorited,
    toggleFavorite,
    createItinerary,
    recordRecentView,
    subscribeRegionNotes,
    submitCommunityNote,
    deleteCommunityNote,
  } = useFirebase();

  const saved = isFavorited('region', region.slug);

  // Sync recently viewed region to Firestore for signed-in users
  useEffect(() => {
    if (!user) return;
    void recordRecentView({
      regionSlug: region.slug,
      regionName: region.name,
      zone: region.zone,
      image: region.image,
    });
  }, [user, region.slug, region.name, region.zone, region.image, recordRecentView]);

  // Live grounded tips (Search Grounding)
  const [tipsFocus, setTipsFocus] = useState<'all' | 'weather' | 'festivals' | 'permits'>('all');
  const [tipsData, setTipsData] = useState<LiveTipsResponse | null>(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [tipsError, setTipsError] = useState<string | null>(null);

  // Trip-Fit Score (Decisions API)
  const [plannedMonth, setPlannedMonth] = useState<number>(new Date().getMonth() + 1);
  const [travelerStyle, setTravelerStyle] = useState<'culture' | 'nature' | 'adventure' | 'family' | 'solo'>('culture');
  const [scoreData, setScoreData] = useState<TripScoreResponse | null>(null);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);

  // Community field notes (Firestore)
  const [notes, setNotes] = useState<CommunityNoteRecord[]>([]);
  const [noteType, setNoteType] = useState<CommunityTipType>('logistics');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteSubmitting, setNoteSubmitting] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  // Quick Plan Trip modal
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [tripTitle, setTripTitle] = useState(`${region.name} Explorer`);
  const [tripDays, setTripDays] = useState(3);
  const [tripCreating, setTripCreating] = useState(false);

  // Reset per-region live cards when navigating between dossiers
  useEffect(() => {
    setTipsData(null);
    setTipsError(null);
    setScoreData(null);
    setScoreError(null);
    setTripTitle(`${region.name} Explorer`);
  }, [region.slug, region.name]);

  useEffect(() => {
    const unsub = subscribeRegionNotes(region.slug, setNotes);
    return () => unsub();
  }, [region.slug, subscribeRegionNotes]);

  const fetchLiveTips = async (focus: 'all' | 'weather' | 'festivals' | 'permits') => {
    setTipsFocus(focus);
    setTipsLoading(true);
    setTipsError(null);
    try {
      const res = await fetch('/api/dossier/live-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: region.slug, focus }),
      });
      const data = (await res.json()) as LiveTipsResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to fetch live briefing.');
      setTipsData(data);
    } catch (err) {
      setTipsError(err instanceof Error ? err.message : 'Unable to fetch live briefing.');
    } finally {
      setTipsLoading(false);
    }
  };

  const fetchTripScore = async () => {
    setScoreLoading(true);
    setScoreError(null);
    try {
      const res = await fetch('/api/dossier/trip-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: region.slug,
          month: plannedMonth,
          style: travelerStyle,
        }),
      });
      const data = (await res.json()) as TripScoreResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to score trip fit.');
      setScoreData(data);
    } catch (err) {
      setScoreError(err instanceof Error ? err.message : 'Unable to compute trip score.');
    } finally {
      setScoreLoading(false);
    }
  };

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoteError(null);
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (noteTitle.trim().length < 3 || noteBody.trim().length < 10) {
      setNoteError('Please add a short title (3+ chars) and helpful note (10+ chars).');
      return;
    }
    setNoteSubmitting(true);
    try {
      await submitCommunityNote({
        regionSlug: region.slug,
        regionName: region.name,
        tipType: noteType,
        title: noteTitle,
        body: noteBody,
      });
      setNoteTitle('');
      setNoteBody('');
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not publish field note.');
    } finally {
      setNoteSubmitting(false);
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setTripCreating(true);
    try {
      const days = Array.from({ length: Math.max(1, Math.min(14, tripDays)) }, (_, idx) => {
        const suggested = region.attractions[idx];
        return {
          dayNumber: idx + 1,
          title: suggested ? suggested.name : `Day ${idx + 1} in ${region.name}`,
          notes: suggested ? suggested.description : '',
        };
      });
      await createItinerary({
        title: tripTitle.trim() || `${region.name} Explorer`,
        regionSlug: region.slug,
        regionName: region.name,
        days,
      });
      setTripModalOpen(false);
      onOpenNotebook();
    } finally {
      setTripCreating(false);
    }
  };

  return (
    <>
      {/* Top Contextual Bar with Quick Region Switcher */}
      <div className="bg-surface-container-low border-b border-outline-variant py-3.5">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <a
            href={buildHref({ page: 'explore', zone: region.zone })}
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ page: 'explore', zone: region.zone });
            }}
            className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to {region.zone} Zone</span>
          </a>

          <label className="inline-flex items-center gap-2 text-[13px] text-on-surface-variant">
            <span className="font-label text-[12px] font-semibold whitespace-nowrap hidden sm:inline">
              Switch Region:
            </span>
            <select
              value={region.slug}
              onChange={(e) => onNavigate({ page: 'dossier', region: e.target.value })}
              className="px-3 py-1.5 rounded-sm border border-outline-variant bg-surface-container-lowest font-label text-[13px] text-on-surface focus:outline-none focus:border-primary"
            >
              {REGIONS.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name} ({r.type === 'Union Territory' ? 'UT' : r.zone})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Dossier Hero */}
      <section className="bg-surface-container border-b border-outline-variant py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 font-label text-[12px]">
              <span className="font-semibold text-primary">{region.type}</span>
              <span aria-hidden="true" className="text-outline-variant">·</span>
              <span className="font-medium text-tertiary">{region.zone} India</span>
              <span aria-hidden="true" className="text-outline-variant">·</span>
              <span className="text-on-surface-variant font-tabular">{region.coordinates}</span>
            </div>
            <h1 className="font-headline text-[36px] leading-[1.12] md:text-[52px] font-semibold tracking-[-0.02em] text-on-surface text-balance">
              {region.name}
            </h1>
            <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant max-w-[58ch]">
              {region.highlight}. Key gateways include {region.cities.join(', ')}.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 font-label text-[12px] text-on-surface-variant">
              {region.categories.map((cat, idx) => (
                <span key={cat} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true" className="text-outline-variant">/</span>}
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'categories', theme: cat.toLowerCase() })}
                    className="font-semibold text-secondary hover:text-primary hover:underline cursor-pointer"
                  >
                    {cat}
                  </button>
                </span>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <a
                href={region.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container transition-colors whitespace-nowrap shrink-0"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() =>
                  void toggleFavorite({
                    itemType: 'region',
                    itemId: region.slug,
                    title: region.name,
                    subtitle: `${region.type} · ${region.zone} India`,
                    regionSlug: region.slug,
                    image: region.image,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-primary font-label text-[13px] font-semibold hover:border-primary cursor-pointer whitespace-nowrap shrink-0"
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{saved ? 'Saved' : 'Save Region'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTripModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-[13px] font-semibold hover:border-primary hover:text-primary cursor-pointer whitespace-nowrap shrink-0"
              >
                <CalendarDays className="w-4 h-4 text-tertiary" aria-hidden="true" />
                <span>Plan Trip</span>
              </button>
              {monument3D && (
                <button
                  type="button"
                  onClick={() => onOpen3D(monument3D)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-antique-gold bg-surface-container-lowest text-on-surface font-label text-[13px] font-semibold hover:border-primary cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Box className="w-4 h-4 text-tertiary" aria-hidden="true" />
                  <span>View 3D Monument</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden">
              <div className="aspect-[16/10] bg-surface-container-high overflow-hidden">
                <SafeImage
                  src={region.image}
                  alt={region.alt}
                  fallbackLabel={region.name}
                  priority
                />
              </div>
              <figcaption className="px-4 py-2.5 border-t border-outline-variant font-label text-[12px] text-on-surface-variant">
                {region.highlight} — {region.name}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Main Dossier Essay + Fact Sheet & Live Map */}
      <section className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Narrative, Attractions, Live Briefing, Community Notes */}
          <div className="lg:col-span-7 flex flex-col gap-12">
            <article className="flex flex-col gap-4 pb-10 border-b border-outline-variant">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-tertiary">
                Regional Monograph
              </span>
              <h2 className="font-headline text-[28px] font-medium text-on-surface">
                Overview &amp; Sense of Place
              </h2>
              <p className="font-body text-[17px] leading-[1.75] text-on-surface/90 max-w-[65ch] first-letter:text-[42px] first-letter:font-headline first-letter:font-medium first-letter:text-primary first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.95] first-letter:mt-1">
                {region.overview}
              </p>
            </article>

            {/* Notable Stops */}
            <div className="flex flex-col gap-6">
              <div>
                <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
                  Essential Stops
                </span>
                <h2 className="font-headline text-[28px] font-medium text-on-surface mt-1">
                  Notable Places to Visit
                </h2>
              </div>

              <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
                {region.attractions.map((place, index) => (
                  <div key={place.name} className="py-5 flex items-start justify-between gap-6">
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-headline text-[21px] font-medium text-on-surface">
                        <span className="text-tertiary font-tabular mr-2">0{index + 1}.</span>
                        {place.name}
                      </h3>
                      <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
                        {place.description}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${region.name} India`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-[12px] font-semibold text-primary hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
                    >
                      <span>Map</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Grounded Travel Tips (Weather, Festivals, Permits) */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-sm p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-outline-variant">
                <div>
                  <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-primary inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    Live Grounded Briefing
                  </span>
                  <h2 className="font-headline text-[22px] font-medium text-on-surface mt-0.5">
                    Weather, Festivals &amp; Permits
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { id: 'all', label: 'All Live Tips' },
                    { id: 'weather', label: 'Weather' },
                    { id: 'festivals', label: 'Festivals' },
                    { id: 'permits', label: 'Permits' },
                  ] as const).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={tipsLoading}
                      onClick={() => void fetchLiveTips(item.id)}
                      className={`px-3 py-1.5 rounded-sm border font-label text-[12px] font-semibold cursor-pointer disabled:opacity-60 ${
                        tipsData?.focus === item.id || (!tipsData && tipsFocus === item.id && tipsLoading)
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface text-on-surface hover:border-primary'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {tipsLoading && (
                <p className="font-body text-[14px] text-on-surface-variant py-2">
                  Checking current web sources for {region.name}...
                </p>
              )}

              {tipsError && (
                <p className="font-label text-[13px] text-primary">{tipsError}</p>
              )}

              {!tipsLoading && !tipsData && !tipsError && (
                <p className="font-body text-[14px] text-on-surface-variant">
                  Select a topic above to pull real-time grounded briefings on current weather, upcoming festivals, and permit advisories with linked sources.
                </p>
              )}

              {!tipsLoading && tipsData && (
                <div className="flex flex-col gap-4">
                  {renderSafeBriefing(tipsData.briefing)}
                  {tipsData.sources.length > 0 && (
                    <div className="pt-3 border-t border-outline-variant/70 flex flex-col gap-1.5">
                      <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                        Grounded Sources
                      </span>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                        {tipsData.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-label text-[12px] text-secondary hover:text-primary underline"
                          >
                            <span className="max-w-[240px] truncate">{src.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Community Field Notes */}
            <div className="flex flex-col gap-5 pt-2">
              <div className="flex items-baseline justify-between gap-4 border-b border-outline-variant pb-3">
                <div>
                  <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-tertiary">
                    Traveler Dispatches
                  </span>
                  <h2 className="font-headline text-[26px] font-medium text-on-surface mt-0.5">
                    Community Field Notes ({notes.length})
                  </h2>
                </div>
              </div>

              <form
                onSubmit={(e) => void handleSubmitNote(e)}
                className="bg-surface-container-lowest border border-outline-variant rounded-sm p-5 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-[12px] font-semibold text-on-surface inline-flex items-center gap-1.5">
                    <MessageSquarePlus className="w-4 h-4 text-primary" aria-hidden="true" />
                    Share a practical tip for {region.name}
                  </span>
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as CommunityTipType)}
                    className="px-2.5 py-1 rounded-sm border border-outline-variant bg-surface font-label text-[12px]"
                  >
                    <option value="logistics">Logistics</option>
                    <option value="culture">Culture</option>
                    <option value="food">Food</option>
                    <option value="season">Season</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Short headline (e.g., Best morning gate at Kaziranga)"
                  className="px-3 py-2 rounded-sm border border-outline-variant bg-surface text-[14px]"
                />
                <textarea
                  rows={2}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  maxLength={1200}
                  placeholder="Share concise timing, transport, food, or permit tips for fellow travelers..."
                  className="px-3 py-2 rounded-sm border border-outline-variant bg-surface text-[14px] resize-none"
                />
                {noteError && <p className="font-label text-[12px] text-primary">{noteError}</p>}
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-[12px] text-on-surface-variant">
                    {user ? 'Posted publicly with first name only (email stays private).' : 'Sign in with Google to publish a field note.'}
                  </span>
                  <button
                    type="submit"
                    disabled={noteSubmitting}
                    className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer hover:bg-on-primary-container disabled:opacity-60"
                  >
                    {user ? (noteSubmitting ? 'Posting...' : 'Post Field Note') : 'Sign In & Post'}
                  </button>
                </div>
              </form>

              {notes.length === 0 ? (
                <p className="font-body text-[14px] text-on-surface-variant py-2">
                  No community field notes for {region.name} yet. Be the first to share a tip.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
                  {notes.map((note) => (
                    <article key={note.id} className="py-4 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-label text-[12px]">
                          <span className="font-semibold text-primary capitalize">{note.tipType}</span>
                          <span aria-hidden="true" className="text-outline-variant">·</span>
                          <span className="text-on-surface-variant">{note.authorLabel}</span>
                        </div>
                        {user?.uid === note.authorUid && (
                          <button
                            type="button"
                            onClick={() => void deleteCommunityNote(note.id)}
                            aria-label="Delete field note"
                            className="text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <h3 className="font-headline text-[18px] text-on-surface">{note.title}</h3>
                      <p className="font-body text-[14px] leading-relaxed text-on-surface-variant">
                        {note.body}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Fact Sheet, Trip-Fit Scorer & Live Google Map */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-sm p-6 lg:p-8 flex flex-col gap-5">
              <div className="pb-4 border-b border-outline-variant">
                <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
                  At a Glance
                </span>
                <h2 className="font-headline text-[22px] font-medium text-on-surface mt-1">
                  {region.name} Fact Sheet
                </h2>
              </div>

              <dl className="divide-y divide-outline-variant text-[14px]">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant shrink-0">Capital</dt>
                  <dd className="text-right text-on-surface font-medium">{region.capital}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant shrink-0">Geographic Zone</dt>
                  <dd className="text-right text-on-surface font-medium">{region.zone} India</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant shrink-0">Best Season</dt>
                  <dd className="text-right text-on-surface font-medium">{region.bestTime}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant shrink-0">Languages</dt>
                  <dd className="text-right text-on-surface">{region.languages}</dd>
                </div>
                <div className="py-3 flex flex-col gap-1">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Living Craft</dt>
                  <dd className="text-on-surface">{region.craft}</dd>
                </div>
                <div className="py-3 flex flex-col gap-1">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Regional Kitchen</dt>
                  <dd className="text-on-surface">{region.cuisine}</dd>
                </div>
                <div className="py-3 flex flex-col gap-1">
                  <dt className="font-label text-[12px] font-semibold text-on-surface-variant">Climate Note</dt>
                  <dd className="text-on-surface-variant">{region.climateNote}</dd>
                </div>
              </dl>
            </div>

            {/* Calibrated Trip-Fit Score (Decisions API) */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-sm p-6 flex flex-col gap-4">
              <div className="pb-3 border-b border-outline-variant">
                <span className="font-label text-[12px] font-semibold text-tertiary inline-flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  Season &amp; Readiness Check
                </span>
                <h2 className="font-headline text-[20px] font-medium text-on-surface mt-0.5">
                  Trip-Fit Score
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-on-surface-variant">Month</span>
                  <select
                    value={plannedMonth}
                    onChange={(e) => setPlannedMonth(Number(e.target.value))}
                    className="px-2.5 py-2 rounded-sm border border-outline-variant bg-surface text-[13px]"
                  >
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] font-semibold text-on-surface-variant">Style</span>
                  <select
                    value={travelerStyle}
                    onChange={(e) =>
                      setTravelerStyle(e.target.value as 'culture' | 'nature' | 'adventure' | 'family' | 'solo')
                    }
                    className="px-2.5 py-2 rounded-sm border border-outline-variant bg-surface text-[13px]"
                  >
                    <option value="culture">Culture &amp; Heritage</option>
                    <option value="nature">Nature &amp; Wildlife</option>
                    <option value="adventure">Adventure</option>
                    <option value="family">Family Pace</option>
                    <option value="solo">Solo Travel</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                disabled={scoreLoading}
                onClick={() => void fetchTripScore()}
                className="w-full py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container cursor-pointer disabled:opacity-60"
              >
                {scoreLoading ? 'Evaluating...' : 'Score This Trip'}
              </button>

              {scoreError && <p className="font-label text-[12px] text-primary">{scoreError}</p>}

              {scoreData && (
                <div className="pt-2 border-t border-outline-variant flex flex-col gap-3 text-[13px]">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-sm bg-surface border border-outline-variant">
                      <span className="font-label text-[11px] font-semibold text-on-surface-variant block">
                        Season Fit ({scoreData.monthName.slice(0, 3)})
                      </span>
                      <span className="font-headline text-[24px] text-primary font-tabular">
                        {scoreData.seasonFit.score.toFixed(1)}/{scoreData.seasonFit.max}
                      </span>
                    </div>
                    <div className="p-3 rounded-sm bg-surface border border-outline-variant">
                      <span className="font-label text-[11px] font-semibold text-on-surface-variant block">
                        Style Match
                      </span>
                      <span className="font-headline text-[24px] text-secondary font-tabular">
                        {scoreData.styleMatch.score.toFixed(1)}/{scoreData.styleMatch.max}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between gap-2 text-[12px]">
                    <span className="text-on-surface-variant font-label font-semibold">Suggested Duration</span>
                    <span className="text-on-surface font-medium">
                      {PACE_LABELS[scoreData.recommendedPace.choice] || scoreData.recommendedPace.choice}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-[12px]">
                    <span className="text-on-surface-variant font-label font-semibold">Permit Likelihood</span>
                    <span className="text-on-surface font-medium font-tabular">
                      {Math.round(scoreData.permitProbability * 100)}%
                    </span>
                  </div>
                  <p className="font-body text-[12px] text-on-surface-variant leading-relaxed">
                    {scoreData.seasonFit.label}
                  </p>
                </div>
              )}
            </div>

            {/* Interactive Google Map Inset */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Interactive Regional Map
                </span>
                <span className="font-label text-[11px] text-tertiary font-tabular">
                  {region.coordinates}
                </span>
              </div>
              <IndiaGoogleMap
                regions={[region, ...nearby]}
                focusRegion={region}
                heightClass="h-[280px]"
                onSelectRegion={(nextSlug) => onNavigate({ page: 'dossier', region: nextSlug })}
              />
            </div>
          </aside>
        </div>
      </section>

      {/* Nearby Regions in Same Zone */}
      {nearby.length > 0 && (
        <section className="py-14 bg-surface-container border-t border-outline-variant">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between gap-4 mb-6">
              <h2 className="font-headline text-[26px] font-medium text-on-surface">
                More in {region.zone} India
              </h2>
              <a
                href={buildHref({ page: 'explore', zone: region.zone })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: 'explore', zone: region.zone });
                }}
                className="font-label text-[13px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Explore full zone →
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {nearby.map((r) => (
                <a
                  key={r.slug}
                  href={buildHref({ page: 'dossier', region: r.slug })}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate({ page: 'dossier', region: r.slug });
                  }}
                  className="group bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col h-full hover:border-primary transition-colors"
                >
                  <div className="aspect-[16/10] bg-surface-container-high overflow-hidden">
                    <SafeImage
                      src={r.image}
                      alt={r.alt}
                      fallbackLabel={r.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col justify-between gap-3 flex-1">
                    <div>
                      <span className="font-label text-[12px] text-tertiary font-semibold">{r.type}</span>
                      <h3 className="font-headline text-[21px] font-medium text-on-surface group-hover:text-primary transition-colors mt-0.5">
                        {r.name}
                      </h3>
                      <p className="font-body text-[14px] text-on-surface-variant mt-1">{r.highlight}</p>
                    </div>
                    <span className="font-label text-[13px] font-semibold text-primary inline-flex items-center gap-1">
                      Open Dossier <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Create Itinerary Modal */}
      {tripModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create Multi-Day Itinerary"
          onClick={() => setTripModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleCreateTrip(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border border-outline-variant bg-surface p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-[22px] text-on-surface">Plan {region.name} Trip</h2>
              <button
                type="button"
                onClick={() => setTripModalOpen(false)}
                aria-label="Close trip planner"
                className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-outline-variant hover:border-primary cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-on-surface-variant">Itinerary Title</span>
              <input
                type="text"
                value={tripTitle}
                onChange={(e) => setTripTitle(e.target.value)}
                required
                maxLength={120}
                className="px-3 py-2 rounded-sm border border-outline bg-surface-container-lowest text-[14px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-on-surface-variant">Duration (Days)</span>
              <input
                type="number"
                min={1}
                max={14}
                value={tripDays}
                onChange={(e) => setTripDays(Number(e.target.value))}
                className="px-3 py-2 rounded-sm border border-outline bg-surface-container-lowest text-[14px]"
              />
            </label>
            <p className="font-body text-[12px] text-on-surface-variant">
              Pre-populates starter day stops from {region.name}&apos;s essential attractions. You can edit notes anytime in your Saved Trips drawer.
            </p>
            <button
              type="submit"
              disabled={tripCreating}
              className="py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container cursor-pointer disabled:opacity-60"
            >
              {user ? (tripCreating ? 'Creating...' : 'Create Itinerary') : 'Sign In & Create'}
            </button>
          </form>
        </div>
      )}

      {/* Compact Floating Voice Guide & Live Translation Button */}
      <LiveAssistantWidget regionSlug={region.slug} regionName={region.name} />
    </>
  );
}
