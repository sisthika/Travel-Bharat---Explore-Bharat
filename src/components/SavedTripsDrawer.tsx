import { useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  Clock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useFirebase, type ItineraryDay, type ItineraryRecord } from './FirebaseProvider';
import { SafeImage } from './SafeImage';
import type { RouteState } from '../lib/router';

interface SavedTripsDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: RouteState) => void;
}

export function SavedTripsDrawer({ open, onClose, onNavigate }: SavedTripsDrawerProps) {
  const {
    user,
    signingIn,
    signInWithGoogle,
    signOutUser,
    favorites,
    itineraries,
    recentViews,
    toggleFavorite,
    updateItinerary,
    deleteItinerary,
  } = useFirebase();
  const [tab, setTab] = useState<'saved' | 'itineraries' | 'recent'>('saved');
  const [editingTrip, setEditingTrip] = useState<ItineraryRecord | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDays, setEditDays] = useState<ItineraryDay[]>([]);
  const [savingTrip, setSavingTrip] = useState(false);

  if (!open) return null;

  const openEditor = (trip: ItineraryRecord) => {
    setEditingTrip(trip);
    setEditTitle(trip.title);
    setEditDays(trip.days.map((d, i) => ({ ...d, dayNumber: i + 1 })));
  };

  const handleSaveTrip = async () => {
    if (!editingTrip || !editTitle.trim()) return;
    setSavingTrip(true);
    try {
      await updateItinerary(editingTrip.id, editTitle, editDays);
      setEditingTrip(null);
    } finally {
      setSavingTrip(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-on-surface/50"
      role="dialog"
      aria-modal="true"
      aria-label="Traveler Notebook"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-surface border-l border-outline-variant flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-3 bg-surface-container-low">
          <div className="min-w-0">
            <span className="font-label text-[11px] font-semibold text-primary">Traveler Notebook</span>
            <h2 className="font-headline text-[22px] leading-tight text-on-surface truncate">
              {user ? user.displayName || 'Saved Trips' : 'Sign In to Sync'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved trips panel"
            className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {!user ? (
          <div className="flex-1 p-6 flex flex-col items-start justify-center gap-4">
            <Bookmark className="w-7 h-7 text-primary" aria-hidden="true" />
            <h3 className="font-headline text-[24px] text-on-surface">
              Save regions, stories, and multi-day routes.
            </h3>
            <p className="font-body text-[14px] leading-relaxed text-on-surface-variant">
              Sign in with Google to bookmark favorite states and landmarks, draft personal day-by-day itineraries, share community field notes, and sync recently viewed regions across devices.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-on-primary-container cursor-pointer disabled:opacity-60"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 border-b border-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-1" role="tablist">
                {([
                  { id: 'saved', label: `Saved (${favorites.length})` },
                  { id: 'itineraries', label: `Trips (${itineraries.length})` },
                  { id: 'recent', label: `Recent (${recentViews.length})` },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    onClick={() => {
                      setEditingTrip(null);
                      setTab(item.id);
                    }}
                    className={`px-3 py-1.5 rounded-sm font-label text-[12px] font-semibold cursor-pointer ${
                      tab === item.id
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                title="Sign out"
                className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
              {tab === 'saved' && (
                favorites.length === 0 ? (
                  <p className="font-body text-[14px] text-on-surface-variant py-6">
                    No bookmarks yet. Tap Save on any state dossier, landmark, or travel story.
                  </p>
                ) : (
                  favorites.map((fav) => (
                    <div
                      key={fav.id}
                      className="flex items-center gap-3 p-3 rounded-sm border border-outline-variant bg-surface-container-lowest"
                    >
                      <div className="w-16 h-12 rounded-xs overflow-hidden shrink-0 bg-surface-container-high">
                        <SafeImage src={fav.image} alt={fav.title} fallbackLabel={fav.title} />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(
                            fav.itemType === 'story'
                              ? { page: 'stories' }
                              : { page: 'dossier', region: fav.regionSlug },
                          );
                          onClose();
                        }}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <span className="font-label text-[11px] font-semibold text-tertiary capitalize block">
                          {fav.itemType}
                        </span>
                        <span className="font-headline text-[16px] text-on-surface truncate block">
                          {fav.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${fav.title}`}
                        onClick={() =>
                          void toggleFavorite({
                            itemType: fav.itemType,
                            itemId: fav.itemId,
                            title: fav.title,
                            subtitle: fav.subtitle,
                            regionSlug: fav.regionSlug,
                            image: fav.image,
                          })
                        }
                        className="p-2 text-on-surface-variant hover:text-primary cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )
              )}

              {tab === 'itineraries' && (
                editingTrip ? (
                  <div className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[11px] font-semibold text-on-surface-variant">Trip Title</span>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="px-3 py-2 rounded-sm border border-outline bg-surface-container-lowest text-[14px]"
                      />
                    </label>
                    <div className="flex flex-col gap-3">
                      {editDays.map((day, idx) => (
                        <div key={idx} className="p-3 rounded-sm border border-outline-variant bg-surface-container-lowest flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-[11px] font-semibold text-primary">Day {idx + 1}</span>
                            {editDays.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditDays((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="text-[11px] text-on-surface-variant hover:text-primary cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={day.title}
                            placeholder={`Day ${idx + 1} focus`}
                            onChange={(e) => {
                              const next = [...editDays];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setEditDays(next);
                            }}
                            className="px-2.5 py-1.5 rounded-sm border border-outline-variant bg-surface text-[13px]"
                          />
                          <textarea
                            rows={2}
                            value={day.notes}
                            placeholder="Stops, timing, trains, or dining notes..."
                            onChange={(e) => {
                              const next = [...editDays];
                              next[idx] = { ...next[idx], notes: e.target.value };
                              setEditDays(next);
                            }}
                            className="px-2.5 py-1.5 rounded-sm border border-outline-variant bg-surface text-[13px] resize-none"
                          />
                        </div>
                      ))}
                    </div>
                    {editDays.length < 21 && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditDays((prev) => [
                            ...prev,
                            { dayNumber: prev.length + 1, title: `Day ${prev.length + 1}`, notes: '' },
                          ])
                        }
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-sm border border-outline-variant font-label text-[12px] font-semibold text-primary hover:border-primary cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Day</span>
                      </button>
                    )}
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        disabled={savingTrip}
                        onClick={() => void handleSaveTrip()}
                        className="flex-1 py-2 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {savingTrip ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTrip(null)}
                        className="px-4 py-2 rounded-sm border border-outline-variant font-label text-[13px] font-semibold text-on-surface cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : itineraries.length === 0 ? (
                  <p className="font-body text-[14px] text-on-surface-variant py-6">
                    No itineraries yet. Open any state dossier and click &ldquo;Plan Trip&rdquo; to create a multi-day itinerary with notes.
                  </p>
                ) : (
                  itineraries.map((trip) => (
                    <div
                      key={trip.id}
                      className="p-4 rounded-sm border border-outline-variant bg-surface-container-lowest flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-label text-[11px] font-semibold text-tertiary inline-flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" aria-hidden="true" />
                            {trip.regionName} · {trip.days.length} {trip.days.length === 1 ? 'Day' : 'Days'}
                          </span>
                          <h3 className="font-headline text-[18px] text-on-surface mt-0.5">{trip.title}</h3>
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete ${trip.title}`}
                          onClick={() => void deleteItinerary(trip.id)}
                          className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-outline-variant/60">
                        <button
                          type="button"
                          onClick={() => openEditor(trip)}
                          className="font-label text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Edit Days &amp; Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate({ page: 'dossier', region: trip.regionSlug });
                            onClose();
                          }}
                          className="font-label text-[12px] font-semibold text-secondary hover:underline cursor-pointer"
                        >
                          Open Dossier
                        </button>
                      </div>
                    </div>
                  ))
                )
              )}

              {tab === 'recent' && (
                recentViews.length === 0 ? (
                  <p className="font-body text-[14px] text-on-surface-variant py-6">
                    Regions you view while signed in will sync here automatically across devices.
                  </p>
                ) : (
                  recentViews.map((rv) => (
                    <button
                      key={rv.regionSlug}
                      type="button"
                      onClick={() => {
                        onNavigate({ page: 'dossier', region: rv.regionSlug });
                        onClose();
                      }}
                      className="flex items-center gap-3 p-3 rounded-sm border border-outline-variant bg-surface-container-lowest text-left hover:border-primary cursor-pointer"
                    >
                      <div className="w-16 h-12 rounded-xs overflow-hidden shrink-0 bg-surface-container-high">
                        <SafeImage src={rv.image} alt={rv.regionName} fallbackLabel={rv.regionName} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-label text-[11px] font-semibold text-tertiary inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {rv.zone} India
                        </span>
                        <span className="font-headline text-[16px] text-on-surface block truncate">
                          {rv.regionName}
                        </span>
                      </div>
                    </button>
                  ))
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
