import { useMemo, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { RegionDossier } from '../data/atlas';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

export function parseCoordinates(coordStr: string): { lat: number; lng: number } {
  const match = coordStr.match(/([\d.]+)\s*°\s*([NS]),\s*([\d.]+)\s*°\s*([EW])/i);
  if (!match) return { lat: 22.5937, lng: 78.9629 };
  const lat = Number(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1);
  const lng = Number(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return { lat: 22.5937, lng: 78.9629 };
  return { lat, lng };
}

const ZONE_PIN_COLORS: Record<string, { bg: string; border: string; glyph: string }> = {
  North: { bg: '#4B6172', border: '#2D3D4A', glyph: '#FAF7F1' },
  West: { bg: '#D4AF37', border: '#8F7119', glyph: '#1F1B13' },
  Central: { bg: '#5A0F2E', border: '#38091C', glyph: '#FAF7F1' },
  East: { bg: '#6F879B', border: '#415564', glyph: '#FAF7F1' },
  Northeast: { bg: '#8D3150', border: '#5A0F2E', glyph: '#FAF7F1' },
  South: { bg: '#384D5C', border: '#1F2C36', glyph: '#FAF7F1' },
};

interface IndiaGoogleMapProps {
  regions: RegionDossier[];
  focusRegion?: RegionDossier;
  heightClass?: string;
  onSelectRegion?: (slug: string) => void;
}

export function IndiaGoogleMap({
  regions,
  focusRegion,
  heightClass = 'h-[420px]',
  onSelectRegion,
}: IndiaGoogleMapProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(focusRegion?.slug ?? null);

  const markers = useMemo(
    () =>
      regions.map((region) => ({
        region,
        position: parseCoordinates(region.coordinates),
        colors: ZONE_PIN_COLORS[region.zone] ?? ZONE_PIN_COLORS.Central,
      })),
    [regions],
  );

  const center = useMemo(() => {
    if (focusRegion) return parseCoordinates(focusRegion.coordinates);
    if (markers.length === 1) return markers[0].position;
    if (markers.length > 1 && markers.length < 36) {
      const avgLat = markers.reduce((sum, m) => sum + m.position.lat, 0) / markers.length;
      const avgLng = markers.reduce((sum, m) => sum + m.position.lng, 0) / markers.length;
      return { lat: avgLat, lng: avgLng };
    }
    return { lat: 22.4, lng: 79.4 };
  }, [focusRegion, markers]);

  const defaultZoom = focusRegion ? 6 : markers.length < 10 ? 5 : 4;
  const activeEntry = markers.find((m) => m.region.slug === activeSlug) ?? null;

  if (!API_KEY) {
    return (
      <div
        className={`${heightClass} w-full rounded-sm border border-outline-variant bg-surface-container flex flex-col items-center justify-center p-6 text-center gap-2`}
      >
        <MapPin className="w-6 h-6 text-primary" aria-hidden="true" />
        <p className="font-headline text-[18px] text-on-surface">Live Google Map unavailable</p>
        <p className="font-body text-[13px] text-on-surface-variant max-w-sm">
          The Google Maps API key is not configured in this environment. Use the editorial zone map or open locations directly in Google Maps.
        </p>
      </div>
    );
  }

  return (
    <div className={`${heightClass} w-full rounded-sm overflow-hidden border border-outline-variant bg-surface-container-high relative`}>
      <APIProvider apiKey={API_KEY} language="en" region="IN">
        <GoogleMap
          key={focusRegion?.slug || `multi-${markers.length}`}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          defaultZoom={defaultZoom}
          gestureHandling="cooperative"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl
          style={{ width: '100%', height: '100%' }}
        >
          {markers.map(({ region, position, colors }) => (
            <AdvancedMarker
              key={region.slug}
              position={position}
              title={region.name}
              onClick={() => setActiveSlug(region.slug)}
            >
              <Pin
                background={focusRegion?.slug === region.slug ? '#5A0F2E' : colors.bg}
                borderColor={colors.border}
                glyphColor={colors.glyph}
                scale={focusRegion?.slug === region.slug ? 1.15 : 0.88}
              />
            </AdvancedMarker>
          ))}

          {activeEntry && (
            <InfoWindow
              position={activeEntry.position}
              onCloseClick={() => setActiveSlug(null)}
              maxWidth={260}
            >
              <div className="p-1 flex flex-col gap-1.5 text-[#1F1B13]">
                <span className="text-[11px] font-semibold text-[#5A0F2E]">
                  {activeEntry.region.type} · {activeEntry.region.zone} India
                </span>
                <strong className="text-[15px] font-semibold leading-snug">
                  {activeEntry.region.name}
                </strong>
                <p className="text-[12px] text-[#4C443B] leading-snug">
                  Capital: {activeEntry.region.capital} — {activeEntry.region.highlight}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  {onSelectRegion && (
                    <button
                      type="button"
                      onClick={() => onSelectRegion(activeEntry.region.slug)}
                      className="text-[12px] font-semibold text-[#5A0F2E] underline cursor-pointer"
                    >
                      Open Dossier
                    </button>
                  )}
                  <a
                    href={activeEntry.region.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#4B6172] underline"
                  >
                    <span>Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
