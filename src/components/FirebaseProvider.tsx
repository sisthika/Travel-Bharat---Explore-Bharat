import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';

export type FavoriteItemType = 'region' | 'landmark' | 'story';

export interface FavoriteRecord {
  id: string;
  itemType: FavoriteItemType;
  itemId: string;
  title: string;
  subtitle: string;
  regionSlug: string;
  image: string;
  createdAt?: Timestamp | null;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  notes: string;
}

export interface ItineraryRecord {
  id: string;
  title: string;
  regionSlug: string;
  regionName: string;
  days: ItineraryDay[];
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface RecentViewRecord {
  regionSlug: string;
  regionName: string;
  zone: string;
  image: string;
  viewedAt?: Timestamp | null;
}

export type CommunityTipType = 'logistics' | 'culture' | 'food' | 'season';

export interface CommunityNoteRecord {
  id: string;
  regionSlug: string;
  regionName: string;
  authorUid: string;
  authorLabel: string;
  tipType: CommunityTipType;
  title: string;
  body: string;
  createdAt?: Timestamp | null;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  favorites: FavoriteRecord[];
  itineraries: ItineraryRecord[];
  recentViews: RecentViewRecord[];
  isFavorited: (itemType: FavoriteItemType, itemId: string) => boolean;
  toggleFavorite: (item: {
    itemType: FavoriteItemType;
    itemId: string;
    title: string;
    subtitle: string;
    regionSlug: string;
    image: string;
  }) => Promise<boolean>;
  createItinerary: (input: {
    title: string;
    regionSlug: string;
    regionName: string;
    days: ItineraryDay[];
  }) => Promise<void>;
  updateItinerary: (id: string, title: string, days: ItineraryDay[]) => Promise<void>;
  deleteItinerary: (id: string) => Promise<void>;
  recordRecentView: (region: {
    regionSlug: string;
    regionName: string;
    zone: string;
    image: string;
  }) => Promise<void>;
  subscribeRegionNotes: (
    regionSlug: string,
    onNotes: (notes: CommunityNoteRecord[]) => void,
  ) => () => void;
  submitCommunityNote: (input: {
    regionSlug: string;
    regionName: string;
    tipType: CommunityTipType;
    title: string;
    body: string;
  }) => Promise<void>;
  deleteCommunityNote: (noteId: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function makeSafeDocId(prefix: string, raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  const id = `${prefix}_${cleaned || 'item'}`;
  return id.slice(0, 120);
}

function getSafeAuthorLabel(user: User): string {
  const name = (user.displayName || '').trim();
  if (!name) return 'Traveler';
  const parts = name.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 40);
  return `${parts[0]} ${parts[parts.length - 1][0]}.`.slice(0, 40);
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [itineraries, setItineraries] = useState<ItineraryRecord[]>([]);
  const [recentViews, setRecentViews] = useState<RecentViewRecord[]>([]);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      setItineraries([]);
      setRecentViews([]);
      return;
    }

    const favPath = `users/${user.uid}/favorites`;
    const favQ = query(collection(db, favPath), orderBy('createdAt', 'desc'), limit(100));
    const unsubFav = onSnapshot(
      favQ,
      (snap) => {
        setFavorites(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FavoriteRecord, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, favPath),
    );

    const itinPath = `users/${user.uid}/itineraries`;
    const itinQ = query(collection(db, itinPath), orderBy('updatedAt', 'desc'), limit(40));
    const unsubItin = onSnapshot(
      itinQ,
      (snap) => {
        setItineraries(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ItineraryRecord, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, itinPath),
    );

    const recentPath = `users/${user.uid}/recentViews`;
    const recentQ = query(collection(db, recentPath), orderBy('viewedAt', 'desc'), limit(10));
    const unsubRecent = onSnapshot(
      recentQ,
      (snap) => {
        setRecentViews(
          snap.docs.map((d) => ({
            ...(d.data() as RecentViewRecord),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, recentPath),
    );

    return () => {
      unsubFav();
      unsubItin();
      unsubRecent();
    };
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const favoriteIdSet = useMemo(() => {
    return new Set(favorites.map((f) => f.id));
  }, [favorites]);

  const isFavorited = useCallback(
    (itemType: FavoriteItemType, itemId: string) => {
      return favoriteIdSet.has(makeSafeDocId(itemType, itemId));
    },
    [favoriteIdSet],
  );

  const toggleFavorite = useCallback(
    async (item: {
      itemType: FavoriteItemType;
      itemId: string;
      title: string;
      subtitle: string;
      regionSlug: string;
      image: string;
    }) => {
      if (!user) {
        await signInWithGoogle();
        return false;
      }
      const docId = makeSafeDocId(item.itemType, item.itemId);
      const docPath = `users/${user.uid}/favorites/${docId}`;
      const docRef = doc(db, 'users', user.uid, 'favorites', docId);
      try {
        if (favoriteIdSet.has(docId)) {
          await deleteDoc(docRef);
          return false;
        }
        await setDoc(docRef, {
          itemType: item.itemType,
          itemId: item.itemId.slice(0, 120),
          title: item.title.slice(0, 160),
          subtitle: item.subtitle.slice(0, 200),
          regionSlug: item.regionSlug.slice(0, 80),
          image: item.image.startsWith('https://') || item.image.startsWith('/') ? item.image.slice(0, 500) : '',
          createdAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
        throw err;
      }
    },
    [user, favoriteIdSet, signInWithGoogle],
  );

  const createItinerary = useCallback(
    async (input: {
      title: string;
      regionSlug: string;
      regionName: string;
      days: ItineraryDay[];
    }) => {
      if (!user) {
        await signInWithGoogle();
        return;
      }
      const id = makeSafeDocId('trip', `${input.regionSlug}-${Date.now().toString(36)}`);
      const docPath = `users/${user.uid}/itineraries/${id}`;
      const safeDays = input.days.slice(0, 21).map((d, i) => ({
        dayNumber: i + 1,
        title: d.title.trim().slice(0, 120) || `Day ${i + 1}`,
        notes: d.notes.trim().slice(0, 1000),
      }));
      try {
        await setDoc(doc(db, 'users', user.uid, 'itineraries', id), {
          title: input.title.trim().slice(0, 120),
          regionSlug: input.regionSlug.slice(0, 80),
          regionName: input.regionName.slice(0, 80),
          days: safeDays,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
        throw err;
      }
    },
    [user, signInWithGoogle],
  );

  const updateItinerary = useCallback(
    async (id: string, title: string, days: ItineraryDay[]) => {
      if (!user) return;
      const docPath = `users/${user.uid}/itineraries/${id}`;
      const safeDays = days.slice(0, 21).map((d, i) => ({
        dayNumber: i + 1,
        title: d.title.trim().slice(0, 120) || `Day ${i + 1}`,
        notes: d.notes.trim().slice(0, 1000),
      }));
      try {
        await updateDoc(doc(db, 'users', user.uid, 'itineraries', id), {
          title: title.trim().slice(0, 120),
          days: safeDays,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
        throw err;
      }
    },
    [user],
  );

  const deleteItinerary = useCallback(
    async (id: string) => {
      if (!user) return;
      const docPath = `users/${user.uid}/itineraries/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'itineraries', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
        throw err;
      }
    },
    [user],
  );

  const recordRecentView = useCallback(
    async (region: {
      regionSlug: string;
      regionName: string;
      zone: string;
      image: string;
    }) => {
      if (!user) return;
      const safeId = region.regionSlug.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
      const docPath = `users/${user.uid}/recentViews/${safeId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'recentViews', safeId), {
          regionSlug: region.regionSlug.slice(0, 80),
          regionName: region.regionName.slice(0, 80),
          zone: region.zone.slice(0, 40),
          image: region.image.startsWith('https://') || region.image.startsWith('/') ? region.image.slice(0, 500) : '',
          viewedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [user],
  );

  const subscribeRegionNotes = useCallback(
    (regionSlug: string, onNotes: (notes: CommunityNoteRecord[]) => void) => {
      const notesQ = query(
        collection(db, 'communityNotes'),
        where('regionSlug', '==', regionSlug),
        limit(50),
      );
      return onSnapshot(
        notesQ,
        (snap) => {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CommunityNoteRecord, 'id'>),
          }));
          items.sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? Date.now();
            const tb = b.createdAt?.toMillis?.() ?? Date.now();
            return tb - ta;
          });
          onNotes(items);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'communityNotes');
        },
      );
    },
    [],
  );

  const submitCommunityNote = useCallback(
    async (input: {
      regionSlug: string;
      regionName: string;
      tipType: CommunityTipType;
      title: string;
      body: string;
    }) => {
      if (!user) {
        await signInWithGoogle();
        return;
      }
      const id = makeSafeDocId('note', `${input.regionSlug}-${Date.now().toString(36)}`);
      const docPath = `communityNotes/${id}`;
      try {
        await setDoc(doc(db, 'communityNotes', id), {
          regionSlug: input.regionSlug.slice(0, 80),
          regionName: input.regionName.slice(0, 80),
          authorUid: user.uid,
          authorLabel: getSafeAuthorLabel(user),
          tipType: input.tipType,
          title: input.title.trim().slice(0, 120),
          body: input.body.trim().slice(0, 1200),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
        throw err;
      }
    },
    [user, signInWithGoogle],
  );

  const deleteCommunityNote = useCallback(
    async (noteId: string) => {
      if (!user) return;
      const docPath = `communityNotes/${noteId}`;
      try {
        await deleteDoc(doc(db, 'communityNotes', noteId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
        throw err;
      }
    },
    [user],
  );

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      authError,
      signingIn,
      signInWithGoogle,
      signOutUser,
      favorites,
      itineraries,
      recentViews,
      isFavorited,
      toggleFavorite,
      createItinerary,
      updateItinerary,
      deleteItinerary,
      recordRecentView,
      subscribeRegionNotes,
      submitCommunityNote,
      deleteCommunityNote,
    }),
    [
      user,
      authReady,
      authError,
      signingIn,
      signInWithGoogle,
      signOutUser,
      favorites,
      itineraries,
      recentViews,
      isFavorited,
      toggleFavorite,
      createItinerary,
      updateItinerary,
      deleteItinerary,
      recordRecentView,
      subscribeRegionNotes,
      submitCommunityNote,
      deleteCommunityNote,
    ],
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
